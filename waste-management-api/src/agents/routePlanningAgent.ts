import {
  WasteBin,
  CollectionVehicle,
  CollectionDecision,
  CollectionRoute,
} from "../types";

import { MessageBus } from "../services/messageBus";

export class RoutePlanningAgent {
  constructor(private messageBus: MessageBus) {}

  planCollectionRoute(
    wasteBins: WasteBin[],
    vehicle: CollectionVehicle,
  ): CollectionRoute {
    const selectedBins: WasteBin[] = [];
    const decisions: CollectionDecision[] = [];

    // Check vehicle capacity
    for (const bin of wasteBins) {
      const accepted =
        vehicle.currentLoad + bin.wasteWeight <= vehicle.capacity;

      const reason = accepted
        ? "Sufficient vehicle capacity"
        : "Insufficient vehicle capacity";

      if (accepted) {
        selectedBins.push(bin);
        vehicle.currentLoad += bin.wasteWeight;
      }

      // Record collection decision
      decisions.push({
        binId: bin.id,
        location: bin.location,
        accepted,
        reason,
      });

      // Inform the Collection Priority Agent
      this.messageBus.send({
        sender: "RoutePlanningAgent",
        receiver: "CollectionPriorityAgent",
        type: accepted ? "Accept" : "Reject",
        content: `${bin.location}: ${reason}`,
        binId: bin.id,
        timestamp: new Date().toISOString(),
      });
    }

    // Nearest Neighbour Algorithm
    const remainingBins = [...selectedBins];
    const orderedBins: WasteBin[] = [];

    let currentX = vehicle.xCoordinate;
    let currentY = vehicle.yCoordinate;
    let totalDistance = 0;

    while (remainingBins.length > 0) {
      // Sort remaining bins by distance
      remainingBins.sort(
        (a, b) =>
          Math.hypot(
            a.xCoordinate - currentX,
            a.yCoordinate - currentY,
          ) -
          Math.hypot(
            b.xCoordinate - currentX,
            b.yCoordinate - currentY,
          ),
      );

      // Select the nearest waste bin
      const nearestBin = remainingBins.shift()!;

      // Calculate travelling distance
      totalDistance += Math.hypot(
        nearestBin.xCoordinate - currentX,
        nearestBin.yCoordinate - currentY,
      );

      // Update current position
      currentX = nearestBin.xCoordinate;
      currentY = nearestBin.yCoordinate;

      orderedBins.push(nearestBin);
    }

    // Calculate return distance to depot
    totalDistance += Math.hypot(
      currentX - vehicle.xCoordinate,
      currentY - vehicle.yCoordinate,
    );

    // Create the planned collection route
    const plannedRoute = [
      "Depot",
      ...orderedBins.map((bin) => bin.location),
    ];

    if (orderedBins.length > 0) {
      plannedRoute.push("Depot");
    }

    return {
      selectedBins: orderedBins,
      plannedRoute,
      decisions,
      totalDistance: Number(totalDistance.toFixed(2)),
      totalWaste: vehicle.currentLoad,
      vehicleCapacity: vehicle.capacity,
      capacityUsagePercentage: Number(
        ((vehicle.currentLoad / vehicle.capacity) * 100).toFixed(2),
      ),
    };
  }
}