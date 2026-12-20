import { WasteBin, CollectionVehicle } from "../types";
import data from "./simulatedData.json";

export function createBins(): WasteBin[] {
  // Initialize waste bins with default values
  return data.bins.map((bin) => ({
    ...bin,
    capacity: 100,
    wasteWeight: bin.fillLevel,
    priority: "Low",
    utilityScore: 0,
  }));
}

export function createVehicle(): CollectionVehicle {
  return { ...data.vehicle };
}
