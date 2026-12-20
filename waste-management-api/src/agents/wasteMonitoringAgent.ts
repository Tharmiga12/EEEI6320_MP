import { WasteBin } from "../types";
import { MessageBus } from "../services/messageBus";

export class WasteMonitoringAgent {
  constructor(private messageBus: MessageBus) {}

  monitorWasteBins(bins: WasteBin[]): WasteBin[] {
    for (const bin of bins) {
      // Determine priority based on waste fill level
      if (bin.fillLevel >= 80) {
        bin.priority = "High";
      } else if (bin.fillLevel >= 50) {
        bin.priority = "Medium";
      } else {
        bin.priority = "Low";
      }

      // Calculate  waste weight
      bin.wasteWeight = (bin.capacity * bin.fillLevel) / 100;

      // Inform the Collection Priority Agent
      this.messageBus.send({
        sender: "WasteMonitoringAgent",
        receiver: "CollectionPriorityAgent",
        type: "Inform",
        content: `${bin.location}: ${bin.fillLevel}% full. Priority: ${bin.priority}`,
        binId: bin.id,
        timestamp: new Date().toISOString(),
      });
    }

    return bins;
  }
}
