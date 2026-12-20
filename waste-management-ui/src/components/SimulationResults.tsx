"use client";

import {
  Typography,
  Stack,
  LinearProgress,
  Paper,
  Divider,
} from "@mui/material";

import { SimulationResult } from "../types";
import {
  Section,
  SummaryItem,
  DataTable,
  StatusText,
} from "./CommonComponents";

interface Props {
  result: SimulationResult;
}

// Collection Summary
function CollectionSummary({ result }: Props) {
  const totalAvailableWaste = result.monitoredBins.reduce(
    (total, bin) => total + bin.wasteWeight,
    0
  );

  const uncollectedWaste = totalAvailableWaste - result.totalWaste;

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={2}>
        <Typography
          variant="h6"
          sx={{ color: "#512DA8", fontWeight: 600 }}
        >
          Recommended Collection Route
        </Typography>

        <Typography sx={{ fontWeight: 600, color: "#000000" }}>
          {result.selectedBins.length > 0
            ? result.plannedRoute.join(" → ")
            : result.decisions.length === 0
              ? "No collection required. All bins have Low priority."
              : "No bins selected due to insufficient vehicle capacity."}
        </Typography>

        <Divider />

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <SummaryItem
            label="Total Available Waste"
            value={`${totalAvailableWaste} kg`}
          />

          <SummaryItem
            label="Recommended Collection"
            value={`${result.totalWaste} kg`}
          />

          <SummaryItem
            label="Uncollected Waste"
            value={`${uncollectedWaste} kg`}
          />
        </Stack>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <SummaryItem
            label="Total Distance"
            value={`${result.totalDistance} km`}
          />

          <SummaryItem
            label="Vehicle Capacity"
            value={`${result.vehicleCapacity} kg`}
          />

          <SummaryItem
            label="Capacity Usage"
            value={`${result.capacityUsagePercentage}%`}
          />
        </Stack>

        <LinearProgress
          variant="determinate"
          color="secondary"
          value={result.capacityUsagePercentage}
          sx={{ height: 6, borderRadius: 3 }}
        />
      </Stack>
    </Paper>
  );
}

// Simulation Results
export default function SimulationResults({ result }: Props) {
  return (
    <Stack spacing={3}>

      {/* Waste Collection Priorities */}
      <Section title="Waste Collection Priorities">
        <DataTable
          headers={[
            "Rank",
            "Location",
            "Fill Level",
            "Waste Weight",
            "Priority",
            "Utility Score",
          ]}
          rows={result.rankedBins.map((bin, index) => [
            index + 1,
            bin.location,
            `${bin.fillLevel}%`,
            `${bin.wasteWeight} kg`,
            <StatusText
              value={bin.priority}
              color={
                bin.priority === "High"
                  ? "#B22222"
                  : bin.priority === "Medium"
                    ? "#B56A00"
                    : "#228B22"
              }
            />,
            bin.utilityScore.toFixed(2),
          ])}
        />
      </Section>

      {/* Collection Decisions */}
      <Section title="Collection Decisions">
        <DataTable
          headers={["Location", "Decision", "Reason"]}
          rows={result.rankedBins.map((bin) => {
            const decision = result.decisions.find(
              (item) => item.binId === bin.id
            );

            let status = "Not Proposed";
            let reason = "Low collection priority";

            if (decision) {
              status = decision.accepted ? "Accepted" : "Rejected";
              reason = decision.reason;
            }

            return [
              bin.location,
              <StatusText
                value={status}
                color={
                  status === "Accepted"
                    ? "#228B22"
                    : status === "Rejected"
                      ? "#B22222"
                      : "#808080"
                }
              />,
              reason,
            ];
          })}
        />
      </Section>

      {/* Recommended Collection Route and Summary */}
      <CollectionSummary result={result} />

      {/* Agent Communication */}
      <Section title="Agent Communication">
        <DataTable
          headers={["Sender", "Receiver", "Message Type", "Content"]}
          rows={result.messages.map((message) => [
            message.sender,
            message.receiver,
            <StatusText
              value={message.type}
              color={
                message.type === "Accept"
                  ? "#228B22"
                  : message.type === "Reject"
                    ? "#B22222"
                    : message.type === "Propose"
                      ? "#673AB7"
                      : "#4682B4"
              }
            />,
            message.content,
          ])}
        />
      </Section>

    </Stack>
  );
}