"use client";

import SummaryCard from "../Common/SummaryCard";
import { Asset } from "../../types/asset";

type Props = {
  assets: Asset[];
};

export default function InvestmentSummary({ assets }: Props) {
  const investments = assets.filter(
    (asset) => asset.assetGroup === "Investment",
  );

  const totalInvestments = investments.length;

  const active = investments.filter(
    (asset) => asset.status === "Active",
  ).length;

  const closed = investments.filter(
    (asset) => asset.status === "Closed",
  ).length;

  const totalOpeningValue = investments.reduce(
    (sum, asset) => sum + asset.openingValue,
    0,
  );

  const totalCurrentValue = investments.reduce(
    (sum, asset) => sum + asset.currentValue,
    0,
  );

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-5">
      <SummaryCard title="Total Investments" value={totalInvestments} />

      <SummaryCard title="Active" value={active} />

      <SummaryCard title="Closed" value={closed} />

      <SummaryCard
        title="Opening Value"
        value={`₹${totalOpeningValue.toLocaleString("en-IN")}`}
      />

      <SummaryCard
        title="Current Value"
        value={`₹${totalCurrentValue.toLocaleString("en-IN")}`}
      />
    </div>
  );
}
