import {
  WasteBin,
  CollectionVehicle,
  CollectionDecision,
} from "../types";

import { MessageBus } from "../services/messageBus";

export class CollectionPriorityAgent {
  constructor(private messageBus: MessageBus) {}

  prioritiseWasteBins(
    wasteBins: WasteBin[],
    vehicle: CollectionVehicle,
  ): WasteBin[] {
    const priorityWeights = {
      High: 30,
      Medium: 15,
      Low: 5,
    };

    for (const bin of wasteBins) {
      // Calculate distance between vehicle and waste bin
      const distance = Math.hypot(
        bin.xCoordinate - vehicle.xCoordinate,
        bin.yCoordinate - vehicle.yCoordinate,
      );

      // Calculate utility score
      bin.utilityScore =
        priorityWeights[bin.priority] - 0.8 * distance;
    }

    // Sort waste bins by priority and utility score
    return [...wasteBins].sort(
      (a, b) =>
        priorityWeights[b.priority] - priorityWeights[a.priority] ||
        b.utilityScore - a.utilityScore,
    );
  }

  proposeCollection(wasteBins: WasteBin[]): WasteBin[] {
    // Select high and medium priority waste bins
    const proposedBins = wasteBins.filter(
      (bin) => bin.priority !== "Low",
    );

    for (const bin of proposedBins) {
      // Send collection proposal
      this.messageBus.send({
        sender: "CollectionPriorityAgent",
        receiver: "RoutePlanningAgent",
        type: "Propose",
        content: `Collect ${bin.location}. Utility: ${bin.utilityScore.toFixed(2)}`,
        binId: bin.id,
        timestamp: new Date().toISOString(),
      });
    }

    return proposedBins;
  }

  receiveCollectionDecisions(
    decisions: CollectionDecision[],
  ): number[] {
    // Return rejected waste bin IDs
    return decisions
      .filter((decision) => !decision.accepted)
      .map((decision) => decision.binId);
  }
}