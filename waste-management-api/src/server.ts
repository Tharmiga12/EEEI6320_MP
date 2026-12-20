import express from "express";
import cors from "cors";

import { createBins, createVehicle } from "./data/simulatedData";
import { runSimulation } from "./services/simulationService";

const app = express();

app.use(cors({
  origin: "http://localhost:3000"
}));

app.use(express.json());

// Get simulated waste bins
app.get("/api/simulation/bins", (req, res) => {
  res.json(createBins());
});

// Run default simulation
app.get("/api/simulation/run", (req, res) => {
  res.json(runSimulation());
});

// Run dynamic simulation
app.post("/api/simulation/run", (req, res) => {

  const capacity = Number(
    req.query.vehicleCapacity ?? createVehicle().capacity
  );

  const fillLevels = req.body;

  // Validate vehicle capacity
  if (!Number.isFinite(capacity) || capacity <= 0) {
    res.status(400).json({
      error: "Invalid vehicle capacity"
    });
    return;
  }

  // Validate request body
  if (
    !fillLevels ||
    typeof fillLevels !== "object" ||
    Array.isArray(fillLevels)
  ) {
    res.status(400).json({
      error: "Invalid request body"
    });
    return;
  }

  const validBinIds = createBins().map(bin => String(bin.id));

  // Validate bin IDs and fill levels
  const invalidLevel = Object.entries(fillLevels).some(
    ([id, level]) =>
      !validBinIds.includes(id) ||
      typeof level !== "number" ||
      !Number.isFinite(level) ||
      level < 0 ||
      level > 100
  );

  if (invalidLevel) {
    res.status(400).json({
      error: "Invalid bin ID or waste level"
    });
    return;
  }

  res.json(runSimulation(fillLevels, capacity));
});

app.listen(5000, "localhost", () => {
  console.log("Server running at http://localhost:5000");
});