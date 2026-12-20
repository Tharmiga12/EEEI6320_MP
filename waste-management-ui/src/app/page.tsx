"use client";

import { useEffect, useState } from "react";
import { Container, Typography, Button, Stack, Alert, Box } from "@mui/material";

import { WasteBin, SimulationResult } from "../types";
import { getWasteBins, runSimulation } from "../services/simulationService";
import SimulationResults from "../components/SimulationResults";
import { Section, NumberInput } from "../components/CommonComponents";

export default function Home() {
  const [wasteBins, setWasteBins] = useState<WasteBin[]>([]);
  const [vehicleCapacity, setVehicleCapacity] = useState(250);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Load initial waste bins
  useEffect(() => {
    getWasteBins()
      .then(setWasteBins)
      .catch((error) => setError(error.message));
  }, []);

  // Update waste fill level
  function updateFillLevel(binId: number, fillLevel: number) {
    setWasteBins((bins) =>
      bins.map((bin) =>
        bin.id === binId ? { ...bin, fillLevel } : bin
      )
    );
  }

  // Run simulation
  async function handleRunSimulation() {
    setError("");
    setResult(null);

    if (wasteBins.some((bin) => bin.fillLevel < 0 || bin.fillLevel > 100)) {
      setError("Waste fill level must be between 0 and 100.");
      return;
    }

    setLoading(true);

    try {
      const fillLevels: Record<number, number> = {};

      for (const bin of wasteBins) {
        fillLevels[bin.id] = bin.fillLevel;
      }

      setResult(await runSimulation(fillLevels, vehicleCapacity));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Simulation failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Stack spacing={3}>

        <Stack spacing={1}>
          <Typography variant="h4">
            Intelligent Waste Management System
          </Typography>

          <Typography color="text.secondary">
            Multi-Agent Waste Collection and Route Planning
          </Typography>
        </Stack>

        {error && <Alert severity="error">{error}</Alert>}

        {/* Simulation Inputs */}
        <Section title="Simulation Inputs">
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 2,
            }}
          >
            <NumberInput
              label="Vehicle Capacity (kg)"
              value={vehicleCapacity}
              onChange={setVehicleCapacity}
            />

            {wasteBins.map((bin) => (
              <NumberInput
                key={bin.id}
                label={`${bin.location} (%)`}
                value={bin.fillLevel}
                onChange={(value) => updateFillLevel(bin.id, value)}
              />
            ))}
          </Box>

          <Button
            variant="contained"
            color="secondary"
            disableElevation
            sx={{ textTransform: "none", alignSelf: "flex-start" }}
            onClick={handleRunSimulation}
            disabled={
              loading || vehicleCapacity <= 0 || wasteBins.length === 0
            }
          >
            Run Simulation
          </Button>
        </Section>

        {result && <SimulationResults result={result} />}

      </Stack>
    </Container>
  );
}