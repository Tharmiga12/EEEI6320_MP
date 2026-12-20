export type CollectionPriority = "Low" | "Medium" | "High";

export type MessageType = "Inform" | "Propose" | "Accept" | "Reject";

export interface WasteBin {
  id: number;
  location: string;
  fillLevel: number;
  xCoordinate: number;
  yCoordinate: number;
  capacity: number;
  wasteWeight: number;
  priority: CollectionPriority;
  utilityScore: number;
}

export interface CollectionVehicle {
  id: number;
  capacity: number;
  currentLoad: number;
  xCoordinate: number;
  yCoordinate: number;
}

export interface AgentMessage {
  sender: string;
  receiver: string;
  type: MessageType;
  content: string;
  binId: number;
  timestamp: string;
}

export interface CollectionDecision {
  binId: number;
  location: string;
  accepted: boolean;
  reason: string;
}

export interface CollectionRoute {
  selectedBins: WasteBin[];
  plannedRoute: string[];
  decisions: CollectionDecision[];
  totalDistance: number;
  totalWaste: number;
  vehicleCapacity: number;
  capacityUsagePercentage: number;
}
