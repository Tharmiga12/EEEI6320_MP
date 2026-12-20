import { createBins, createVehicle } from "../data/simulatedData";
import { MessageBus } from "./messageBus";

import { WasteMonitoringAgent } from "../agents/wasteMonitoringAgent";
import { CollectionPriorityAgent } from "../agents/collectionPriorityAgent";
import { RoutePlanningAgent } from "../agents/routePlanningAgent";

export function runSimulation(
  fillLevels: Record<number, number> = {},
capacity: number = createVehicle().capacity
) {
  const wasteBins = createBins();
  const vehicle = createVehicle();

  vehicle.capacity = capacity;

  // Update waste fill levels
  for (const bin of wasteBins) {
    if (fillLevels[bin.id] !== undefined) {
      bin.fillLevel = fillLevels[bin.id];
    }
  }

  const messageBus = new MessageBus();

  const monitoringAgent = new WasteMonitoringAgent(messageBus);
  const priorityAgent = new CollectionPriorityAgent(messageBus);
  const routeAgent = new RoutePlanningAgent(messageBus);

  // Agent 1 - Monitor waste bins
  const monitoredBins =
    monitoringAgent.monitorWasteBins(wasteBins);

  // Agent 2 - Prioritise and propose waste bins
  const rankedBins =
    priorityAgent.prioritiseWasteBins(monitoredBins, vehicle);

  const proposedBins =
    priorityAgent.proposeCollection(rankedBins);

  // Agent 3 - Plan collection route
  const result =
    routeAgent.planCollectionRoute(proposedBins, vehicle);

  // Agent 2 - Receive collection decisions
  const deferredBins =
    priorityAgent.receiveCollectionDecisions(result.decisions);

  return {
    monitoredBins,
    rankedBins,
    ...result,
    deferredBins,
    messages: messageBus.getMessages(),
  };
}