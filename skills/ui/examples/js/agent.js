/* agent.js — a simulated agent run for examples/agent.html.
   It plays a scripted run so every state of an agentic UI can be seen:
   running steps, tool calls with inputs and outputs, streamed messages with
   citations, approval gates (approve, try a few first, send a test, reject),
   steering while it works, pause, stop, limits and a finished summary.
   No real data is touched. Replace `script()` with your agent's events and
   keep the rendering and the rules (references/agents.md). */
(function () {
  "use strict";
  const run = document.querySelector("[data-agent-run]");
  if (!run) return;
  const $ = (s) => document.querySelector(s);
  const SPRITE = "../assets/icons/sprite.svg#";
  const reduced = () => (window.ui && window.ui.motionReduced ? window.ui.motionReduced() : matchMedia("(prefers-reduced-motion: reduce)").matches);

  const els = {
    plan: $("[data-agent-plan]"), stream: $("[data-agent-stream]"), scroll: run.querySelector(".c-run__scroll"),
    state: $("[data-agent-state]"), listState: $("[data-agent-list-state]"), needs: $("[data-agent-needs-count]"),
    elapsed: $("[data-agent-elapsed]"), progress: $("[data-agent-progress]"), cost: $("[data-agent-cost]"),
    pause: $("[data-agent-pause]"), pauseLabel: $("[data-agent-pause-label]"), stop: $("[data-agent-stop]"),
    group: $("[data-agent-list-group]"), start: $("[data-agent-start]"), startLabel: $("[data-agent-start-label]"),
    steer: $("[data-agent-steer]"), announce: $("[data-agent-announce]"),
    timeText: $("[data-agent-time-text]"), timeBar: $("[data-agent-time-bar]"),
    costText: $("[data-agent-cost-text]"), costBar: $("[data-agent-cost-bar]"),
    moneyText: $("[data-agent-money-text]"), moneyBar: $("[data-agent-money-bar]"),
  };
  const initialPlan = els.plan.innerHTML;   // markup we wrote ourselves, restored on "Run again"
  const intro = els.stream.querySelector("[data-agent-intro]");
  const baseTitle = document.title;

  /* ---------------- state ---------------- */
  const STATES = {
    ready: ["Ready", ""], running: ["Running", "c-status--info c-status--live"], waiting: ["Needs you", "c-status--warn"],
    paused: ["Paused", ""], stopped: ["Stopped", "c-status--bad"], done: ["Done", "c-status--ok"],
  };
  let sticky = true, lastTop = 0, gateToast = null;
  let state = "ready", before = "running", seconds = 0, cost = 0, money = 0, doneSteps = 0, token = 0, pendingGate = null;

  function setState(next, say) {
    state = next;
    for (const node of [els.state, els.listState]) {
      node.className = node === els.state ? "c-status" : "c-runlist__state c-status";
      STATES[next][1].split(" ").filter(Boolean).forEach((c) => node.classList.add(c));
      node.textContent = STATES[next][0];
    }
    els.needs.hidden = next !== "waiting";
    els.group.textContent = next === "waiting" ? "Needs you" : "This run";   // needs-you is always the top group
    document.title = (next === "waiting" ? "(Needs you) " : "") + baseTitle;
    const live = next === "running" || next === "waiting" || next === "paused";
    els.pause.hidden = !live;
    els.pause.disabled = next === "waiting";   // a decision is pending: pausing would mean nothing
    els.stop.hidden = !live;
    els.stop.disabled = false;
    els.pause.setAttribute("aria-pressed", next === "paused" ? "true" : "false");
    els.pauseLabel.textContent = next === "paused" ? "Resume" : "Pause";
    els.pause.querySelector("use").setAttribute("href", SPRITE + (next === "paused" ? "i-play" : "i-pause"));
    els.start.hidden = live;
    els.startLabel.textContent = next === "ready" ? "Start run" : "Run again";
    if (say) announce(say);
    if (sticky) requestAnimationFrame(() => follow(true));   // the head may have changed height
  }
  function announce(text) { els.announce.textContent = ""; requestAnimationFrame(() => { els.announce.textContent = text; }); }

  const fmtTime = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  const fmtUSD = (n) => "USD " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function bar(node, pct) { node.style.setProperty("--progress", Math.min(100, pct).toFixed(1) + "%"); node.setAttribute("aria-valuenow", Math.round(Math.min(100, pct))); }
  function meters() {
    els.elapsed.textContent = fmtTime(seconds);
    els.timeText.textContent = fmtTime(seconds) + " of 15:00"; bar(els.timeBar, seconds / 900 * 100);
    els.cost.textContent = fmtUSD(cost);
    els.costText.textContent = fmtUSD(cost) + " of 2.00"; bar(els.costBar, cost / 2 * 100);
    els.moneyText.textContent = fmtUSD(money) + " of 10,000.00"; bar(els.moneyBar, money / 10000 * 100);
    els.progress.textContent = doneSteps + " of " + els.plan.children.length + " steps";
  }
  // Time only counts while the agent works: waiting for a person is not its time.
  setInterval(() => { if (state === "running") { seconds++; meters(); } }, 1000);

  /* ---------------- pacing: pause and stop always answer at once ---------------- */
  class Stopped extends Error {}
  async function sleep(ms) {
    const my = token;
    let left = reduced() ? Math.min(ms, 120) : ms;
    while (left > 0) {
      await new Promise((r) => setTimeout(r, 50));
      if (my !== token) throw new Stopped();
      if (state !== "paused") left -= 50;
    }
  }

  /* ---------------- building blocks (text only, never HTML strings) ---------------- */
  function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function icon(name) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("aria-hidden", "true");
    const u = document.createElementNS("http://www.w3.org/2000/svg", "use"); u.setAttribute("href", SPRITE + name); s.append(u); return s;
  }
  function rich(node, parts) {
    // parts: strings, {code}, {cite: n}, {strong}
    for (const p of [].concat(parts)) {
      if (typeof p === "string") node.append(p);
      else if (p.code) node.append(el("code", null, p.code));
      else if (p.strong) node.append(el("strong", null, p.strong));
      else if (p.cite) { const a = el("a", "c-cite", String(p.cite)); a.href = "#src-" + p.cite; a.setAttribute("aria-label", "source " + p.cite); node.append(a); }
    }
    return node;
  }
  const time = () => { const d = new Date(); return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }); };

  // Follow new activity unless the person has scrolled up to read; scrolling
  // back to the end resumes following. (On small screens the page scrolls.)
  els.scroll.addEventListener("scroll", () => {
    const s = els.scroll, nearEnd = s.scrollHeight - s.scrollTop - s.clientHeight < 40;
    if (s.scrollTop < lastTop - 4 && !nearEnd) sticky = false; else if (nearEnd) sticky = true;
    lastTop = s.scrollTop;
  }, { passive: true });
  const atBottom = () => sticky;
  function follow(stick) { if (stick) { els.scroll.scrollTop = els.scroll.scrollHeight; lastTop = els.scroll.scrollTop; } }

  function step(kind, mark, build) {
    const stick = atBottom();
    const li = el("li", "c-step c-step--" + kind);
    const m = el("span", "c-step__mark"); m.append(icon(mark)); li.append(m);
    const body = el("div", "c-step__body"); li.append(body);
    build(body);
    els.stream.append(li);
    follow(stick);
    return li;
  }
  function detail(body, summary, content) {
    const d = el("details", "c-step__detail");
    d.append(el("summary", "c-step__summary", summary));
    if (typeof content === "string") d.append(el("pre", "c-step__out", content)); else d.append(content);
    body.append(d);
  }
  function meta(body, text) { body.append(el("p", "c-step__meta", time() + " · " + text)); }

  async function thought(text) {
    step("thought", "i-sparkle", (b) => { b.append(el("p", "c-step__title", text)); });
    await sleep(900);
  }
  async function tool(title, metaText, summary, out, ms) {
    let li;
    const t0 = performance.now();
    li = step("tool", "i-terminal", (b) => { rich(b.appendChild(el("p", "c-step__title")), title); b.append(el("p", "c-step__meta", "Working…")); });
    const prog = el("div", "c-progress c-progress--indeterminate"); prog.setAttribute("role", "progressbar"); prog.setAttribute("aria-label", "Tool running");
    li.querySelector(".c-step__body").append(prog);
    await sleep(ms || 1200);
    prog.remove();
    const body = li.querySelector(".c-step__body");
    body.querySelector(".c-step__meta").remove();
    meta(body, metaText.replace("{ms}", Math.round(performance.now() - t0) + " ms"));
    if (out) detail(body, summary, out);
    cost += 0.03;
    meters();
  }
  async function say(parts) {
    // Streams word by word; a screen reader gets the finished message once.
    const li = step("message", "i-sparkle", () => {});
    const body = li.querySelector(".c-step__body");
    const p = el("p", "c-step__text"); body.append(p);
    if (reduced()) { rich(p, parts); }
    else {
      const cursor = el("span", "c-step__cursor"); p.append(cursor);
      for (const part of [].concat(parts)) {
        if (typeof part !== "string") { p.insertBefore(rich(document.createDocumentFragment(), part), cursor); continue; }
        for (const w of part.split(/(\s+)/)) {
          if (!w) continue;
          const stick = atBottom();
          cursor.before(w);
          follow(stick);
          if (/\S/.test(w)) await sleep(38);
        }
      }
      cursor.remove();
    }
    cost += 0.02;
    meters();
    await sleep(500);
    return p;
  }
  async function edit(title, metaText, lines) {
    const pre = el("pre", "c-diff");
    for (const [kind, text] of lines) pre.append(el("span", "c-diff__line c-diff__line--" + kind, text));
    step("edit", "i-edit", (b) => { rich(b.appendChild(el("p", "c-step__title")), title); meta(b, metaText); detail(b, "Show the change", pre); });
    cost += 0.04;
    meters();
    await sleep(900);
  }

  /* ---------------- plan ---------------- */
  function plan(i, kind, label) {
    const li = els.plan.children[i];
    li.className = "c-plan__step" + (kind ? " c-plan__step--" + kind : "");
    if (kind === "active") li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    li.querySelector(".c-plan__time").textContent = label;
    if (kind === "done") { doneSteps++; meters(); }
  }
  function rename(i, text) { els.plan.children[i].querySelector(".c-plan__text").textContent = text; }
  let stepStart = 0;
  function begin(i) { stepStart = seconds; plan(i, "active", "Working"); }
  function finish(i) { plan(i, "done", fmtTime(Math.max(1, seconds - stepStart))); }

  /* ---------------- approval gate ---------------- */
  function gate(opts) {
    return new Promise((resolve) => {
      const li = step("gate", "i-shield", (b) => {
        const card = el("section", "c-approval");
        card.tabIndex = -1;
        const id = "gate-" + Math.random().toString(36).slice(2, 8);
        card.setAttribute("aria-labelledby", id);
        const head = el("div", "c-approval__head");
        const h = el("h3", "c-approval__title", opts.title); h.id = id;
        const pill = el("span", "c-status c-status--warn", "Needs your approval");
        head.append(h, pill);
        card.append(head, el("p", "c-approval__what", opts.what));
        const facts = el("dl", "c-approval__facts");
        for (const [k, v] of opts.facts) { const f = el("div", "c-approval__fact"); f.append(el("dt", "c-approval__key", k), el("dd", "c-approval__value", v)); facts.append(f); }
        card.append(facts);
        const prev = el("div", "c-approval__preview"); prev.tabIndex = 0; prev.setAttribute("aria-label", opts.previewLabel);
        prev.append(opts.preview); card.append(prev);
        const actions = el("div", "c-approval__actions");
        for (const [key, label, cls] of opts.actions) {
          const btn = el("button", "c-button c-button--sm" + (cls ? " " + cls : ""), label);
          btn.type = "button";
          btn.addEventListener("click", () => settle(key, label));
          actions.append(btn);
        }
        actions.append(el("p", "c-approval__note", opts.note));
        card.append(actions);
        b.append(card);
        function settle(key, label) {
          pendingGate = null;
          if (gateToast) { gateToast.remove(); gateToast = null; }
          const ok = key !== "reject";
          card.classList.add(ok ? "c-approval--approved" : "c-approval--rejected");
          pill.className = "c-status " + (ok ? "c-status--ok" : "c-status--bad");
          pill.textContent = (ok ? "Approved: " : "Rejected: ") + label.toLowerCase() + " · Amara Mensah · " + time();
          setState("running", pill.textContent);
          sticky = true;
          card.focus({ preventScroll: true });
          resolve(key);
        }
        pendingGate = () => {
          if (gateToast) { gateToast.remove(); gateToast = null; } pill.className = "c-status"; pill.textContent = "Run stopped before a decision"; card.classList.add("c-approval--rejected"); };
      });
      // One toast (it is announced, so the status region stays quiet), gone once decided.
      const msg = "Needs your approval: " + opts.title;
      gateToast = window.ui ? window.ui.toast(msg, { tone: "info", timeout: 8000 }) : null;
      setState("waiting", gateToast ? "" : msg);
      const paneScrolls = els.scroll.scrollHeight > els.scroll.clientHeight + 1;
      if (sticky) { if (paneScrolls) follow(true); else li.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" }); }
    });
  }
  function rows(n, from) {
    const pre = el("pre", "c-diff");
    const names = ["Ada Okafor", "Bruno Costa", "Chen Wei", "Divya Rao", "Elif Kaya", "Femi Adeyemi", "Greta Lind", "Hiro Tanaka"];
    const amounts = [49, 12, 29, 49, 8.5, 29, 12, 49];
    for (let i = 0; i < n; i++) {
      const k = (i + from) % names.length;
      pre.append(el("span", "c-diff__line c-diff__line--ctx", ("inv_" + (4810 + i + from)).padEnd(10) + names[k].padEnd(15) + fmtUSD(amounts[k]).padStart(11) + "  → card •••• " + (4242 + k * 7)));
    }
    pre.append(el("span", "c-diff__line c-diff__line--ctx", "… and the rest, all listed in source 1"));
    return pre;
  }
  const EMAIL = "Subject: We charged you twice on 31 October, and have refunded it\n\nHi {first name},\n\nA fault in our billing system charged your card twice for invoice {invoice} on 31 October. We have refunded the second charge of {amount} to the same card. It should appear within 5 to 10 days.\n\nYou don't need to do anything. We're sorry for the trouble.\n\nThe Billing team";

  /* ---------------- the scripted run ---------------- */
  async function script() {
    begin(0);
    await thought("Looking for invoices with two successful charges on 31 October, during incident INC-2291.");
    await tool(["Ran ", { code: "query_db" }, " on ", { code: "billing.charges" }], "{ms} · 214 rows", "Query and first rows",
      "SELECT invoice_id, customer, amount, count(*) AS charges\n  FROM billing.charges\n WHERE status = 'succeeded'\n   AND created BETWEEN '2026-10-31 09:12' AND '2026-10-31 11:40'\n GROUP BY invoice_id, customer, amount\nHAVING count(*) > 1;\n\ninvoice_id  customer       amount   charges\ninv_4810    Ada Okafor     49.00    2\ninv_4811    Bruno Costa    12.00    2\ninv_4812    Chen Wei       29.00    2\n… 211 more", 1500);
    await say(["Found ", { strong: "214 customers" }, " charged twice for the same invoice between 09:12 and 11:40 UTC, USD 9,846.00 in total", { cite: 1 }, { cite: 3 }, "."]);
    finish(0);

    begin(1);
    await tool(["Read ", { code: "policies/refunds.md" }], "{ms} · 1 file", "Section 3",
      "3. Duplicate charges\n3.1 Refund the duplicate in full to the original payment method.\n3.2 No approval from finance is needed below USD 50 per customer.\n3.3 Tell the customer what happened and when to expect the money.", 900);
    await say(["Duplicates are refunded in full to the original method", { cite: 2 }, ". Finance only needs to sign off above USD 50 per customer; the largest here is USD 49.00, so none need it."]);
    finish(1);

    begin(2);
    await edit(["Drafted ", { code: "templates/refund-duplicate.md" }], "+9 lines", [
      ["ctx", "---"], ["add", "Subject: We charged you twice on 31 October, and have refunded it"], ["ctx", "---"],
      ["add", "Hi {first name},"], ["add", "A fault in our billing system charged your card twice for invoice {invoice}"],
      ["add", "on 31 October. We have refunded the second charge of {amount} to the same card."], ["add", "It should appear within 5 to 10 days."],
      ["add", "You don't need to do anything. We're sorry for the trouble."], ["add", "The Billing team"]]);
    finish(2);

    // ---- gate 1: money moves ----
    plan(3, "waiting", "Needs you");
    let choice = await gate({
      title: "Refund 214 duplicate charges",
      what: "Refund the second charge on each affected invoice to the card it came from. Refunds can't be undone; customers see them in 5 to 10 days.",
      facts: [["Customers", "214"], ["Total", "USD 9,846.00"], ["Largest", "USD 49.00"], ["Goes to", "Original card"]],
      previewLabel: "Refunds to be issued", preview: rows(6, 0),
      actions: [["approve", "Approve 214 refunds", "c-button--primary"], ["trial", "Try 5 first"], ["reject", "Don't refund", "c-button--quiet"]],
      note: "Approving allows exactly these refunds, once. Anything else asks again.",
    });
    if (choice === "reject") return rejected();
    begin(3);
    const trial = choice === "trial";
    if (trial) {
      await tool(["Ran ", { code: "refunds.create" }, " for 5 invoices"], "{ms} · 5 succeeded", "Refund ids",
        "re_3QfA21  inv_4810  USD 49.00  succeeded\nre_3QfA22  inv_4811  USD 12.00  succeeded\nre_3QfA23  inv_4812  USD 29.00  succeeded\nre_3QfA24  inv_4813  USD 49.00  succeeded\nre_3QfA25  inv_4814  USD  8.50  succeeded", 1100);
      money += 147.5; meters();
      await say("All 5 went through and show on the customers' cards as pending refunds. Ready for the other 209.");
      plan(3, "waiting", "Needs you");
      choice = await gate({
        title: "Refund the other 209 charges",
        what: "Same refund as the 5 that just succeeded, for the remaining invoices.",
        facts: [["Customers", "209"], ["Total", "USD 9,698.50"], ["Largest", "USD 49.00"], ["Goes to", "Original card"]],
        previewLabel: "Refunds to be issued", preview: rows(6, 5),
        actions: [["approve", "Approve 209 refunds", "c-button--primary"], ["reject", "Stop here", "c-button--quiet"]],
        note: "The 5 refunds already issued stay issued.",
      });
      if (choice === "reject") return rejected(true);
      begin(3);
    }
    await tool(["Ran ", { code: "refunds.create" }, trial ? " for 209 invoices" : " for 214 invoices"], "{ms} · all succeeded, 0 failed", "Summary",
      "succeeded  " + (trial ? 209 : 214) + "\nfailed     0\ntotal      " + (trial ? "USD 9,698.50" : "USD 9,846.00"), 2200);
    money = 9846; meters();
    finish(3);

    // ---- gate 2: something leaves the company ----
    plan(4, "waiting", "Needs you");
    const preview = el("pre", "c-step__out", EMAIL);
    choice = await gate({
      title: "Email 214 customers",
      what: "Send the drafted email to each customer who was refunded, with their own invoice and amount filled in.",
      facts: [["Recipients", "214"], ["From", "billing@"], ["Sends", "Now"], ["Replies go to", "Support queue"]],
      previewLabel: "Email to be sent", preview,
      actions: [["approve", "Send 214 emails", "c-button--primary"], ["test", "Send me a test first"], ["reject", "Don't send", "c-button--quiet"]],
      note: "Each email is sent once. Nobody else is contacted.",
    });
    if (choice === "test") {
      begin(4);
      await tool(["Sent a test to ", { code: "amara@" }], "{ms} · delivered", null, null, 900);
      await say("The test is in your inbox, with Ada Okafor's details filled in. Send it to everyone when it looks right.");
      plan(4, "waiting", "Needs you");
      choice = await gate({
        title: "Email 214 customers",
        what: "The same email as the test you received, one per refunded customer.",
        facts: [["Recipients", "214"], ["From", "billing@"], ["Sends", "Now"], ["Replies go to", "Support queue"]],
        previewLabel: "Email to be sent", preview: el("pre", "c-step__out", EMAIL),
        actions: [["approve", "Send 214 emails", "c-button--primary"], ["reject", "Don't send", "c-button--quiet"]],
        note: "Each email is sent once. Nobody else is contacted.",
      });
    }
    if (choice === "reject") { plan(4, "skipped", "Not sent"); await say("Understood: no emails. The refunds still stand; customers will see them on their statements."); }
    else {
      begin(4);
      await tool(["Sent ", { code: "templates/refund-duplicate.md" }, " to 214 customers"], "{ms} · 214 delivered, 0 bounced", null, null, 1800);
      finish(4);
    }

    begin(5);
    await tool(["Wrote ", { code: "refunds-2026-10-31.csv" }], "{ms} · 214 rows", "First lines",
      "refund_id,invoice_id,customer,amount,currency\nre_3QfA21,inv_4810,Ada Okafor,49.00,USD\nre_3QfA22,inv_4811,Bruno Costa,12.00,USD\n…", 800);
    await say([{ strong: "Done." }, " 214 duplicate charges refunded, USD 9,846.00 in total", { cite: 1 }, ", all within policy", { cite: 2 }, ". " +
      (choice === "reject" ? "No emails were sent. " : "Every customer has been emailed. ") + "The refund ids are in refunds-2026-10-31.csv, as finance asked."]);
    finish(5);
    setState("done", "Run finished: 214 refunds issued.");
  }
  async function rejected(partial) {
    plan(3, "skipped", partial ? "5 of 214" : "Not done");
    plan(4, "skipped", "Not needed");
    rename(5, "Write up the findings for finance");
    await say(partial
      ? "Stopping here. 5 refunds were issued and stay issued; the other 209 are untouched. I'll write that up for finance."
      : "Understood: no refunds. I'll write up what I found for finance instead, with the full invoice list.");
    begin(5);
    await edit(["Wrote ", { code: "notes/duplicate-charges-31-oct.md" }], "+6 lines", [
      ["add", "# Duplicate charges, 31 Oct (INC-2291)"], ["add", "214 customers, USD 9,846.00, all under USD 50 each."],
      ["add", partial ? "5 refunded (ids attached), 209 waiting for a decision." : "Nothing refunded yet: waiting for a decision."],
      ["add", "Policy section 3 allows refunds without finance sign-off."], ["add", "Customer email drafted: templates/refund-duplicate.md"], ["add", "Invoice list: source 1"]]);
    finish(5);
    setState("done", "Run finished without refunds.");
  }

  /* ---------------- controls ---------------- */
  function reset() {
    token++;
    els.plan.innerHTML = initialPlan;   // our own static markup
    els.stream.replaceChildren(intro);
    seconds = 0; cost = 0; money = 0; doneSteps = 0;
    meters();
  }
  async function start() {
    if (state !== "ready") reset();
    intro.remove();
    setState("running", "Run started.");
    const my = token;
    try { await script(); }
    catch (e) { if (!(e instanceof Stopped)) throw e; }
    if (my === token && state === "running") setState("done");
  }
  els.start.addEventListener("click", start);
  els.pause.addEventListener("click", () => {
    if (state === "paused") setState(before, "Resumed.");
    else if (state === "running") { before = state; setState("paused", "Paused. Nothing new will start until you resume."); }
  });
  els.stop.addEventListener("click", () => {
    token++;                                   // every pending sleep throws on its next tick
    if (pendingGate) pendingGate();
    pendingGate = null;
    const active = els.plan.querySelector(".c-plan__step--active, .c-plan__step--waiting");
    if (active) plan(Array.prototype.indexOf.call(els.plan.children, active), "failed", "Stopped");
    els.stream.querySelectorAll(".c-progress--indeterminate").forEach((p) => p.remove());
    els.stream.querySelectorAll(".c-step__cursor").forEach((c) => c.remove());
    step("error", "i-stop", (b) => { b.append(el("p", "c-step__title", "Stopped by Amara Mensah. Work already done stays done; nothing else will run.")); meta(b, "run ended"); });
    setState("stopped", "Run stopped.");
  });
  els.steer.addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = els.steer.elements.steer, text = input.value.trim();
    if (!text) return;
    input.value = "";
    step("steer", "i-user", (b) => { b.append(el("p", "c-step__text", text)); meta(b, "Amara Mensah"); });
    const reply = state === "running" || state === "paused" ? "Noted. I'll follow that from the next step."
      : state === "waiting" ? "Noted. Decide on the approval above and I'll apply it to what comes next."
      : state === "ready" ? "Noted. I'll keep that in mind when the run starts."
      : "This run has ended. Start a new run and I'll include that.";
    await new Promise((r) => setTimeout(r, reduced() ? 0 : 600));
    step("thought", "i-sparkle", (b) => { b.append(el("p", "c-step__title", reply)); });
    announce("Agent: " + reply);
  });

  meters();
  setState("ready");
})();
