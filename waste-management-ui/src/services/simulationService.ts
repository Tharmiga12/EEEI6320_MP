import { WasteBin, SimulationResult } from "../types";

const API_URL = "http://localhost:5000/api/simulation";

export async function getWasteBins(): Promise<WasteBin[]> {
  const response = await fetch(`${API_URL}/bins`);

  if (!response.ok) {
    throw new Error("Failed to retrieve waste bins");
  }

  return response.json();
}

export async function runSimulation(
  fillLevels: Record<number, number>,
  vehicleCapacity: number
): Promise<SimulationResult> {
  const response = await fetch(
    `${API_URL}/run?vehicleCapacity=${vehicleCapacity}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(fillLevels),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to run simulation");
  }

  return response.json();
}