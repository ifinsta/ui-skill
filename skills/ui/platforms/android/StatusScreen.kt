package ui.skill.reference

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

enum class PaymentState { Pending, Confirmed, Failed }

@Composable
fun StatusScreen(state: PaymentState, reference: String, onCheckStatus: () -> Unit, onDone: () -> Unit) {
    val title = when (state) {
        PaymentState.Pending -> "Payment not confirmed"
        PaymentState.Confirmed -> "Payment confirmed"
        PaymentState.Failed -> "Payment failed"
    }
    val detail = when (state) {
        PaymentState.Pending -> "Check the payment status before paying again."
        PaymentState.Confirmed -> "Keep this reference for your records."
        PaymentState.Failed -> "Check the final status before starting a new payment."
    }
    Surface(modifier = Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.surface) {
        Column(
            modifier = Modifier.safeDrawingPadding().padding(24.dp),
            verticalArrangement = Arrangement.Center
        ) {
            Column(modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite }) {
                Text(title, style = MaterialTheme.typography.headlineSmall)
                Spacer(Modifier.height(8.dp))
                Text(detail, style = MaterialTheme.typography.bodyLarge)
                Spacer(Modifier.height(16.dp))
                Text("Reference: $reference", style = MaterialTheme.typography.bodyMedium)
            }
            Spacer(Modifier.height(24.dp))
            Button(
                onClick = if (state == PaymentState.Confirmed) onDone else onCheckStatus,
                modifier = Modifier.fillMaxWidth().heightIn(min = 48.dp)
            ) {
                Text(if (state == PaymentState.Confirmed) "Done" else "Check status")
            }
        }
    }
}
