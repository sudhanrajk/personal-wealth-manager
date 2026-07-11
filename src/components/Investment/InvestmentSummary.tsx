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

  const activeInvestments = investments.filter(
    (asset) => asset.status === "Active",
  );

  const closedInvestments = investments.filter(
    (asset) => asset.status === "Closed",
  );

  const totalOpeningValue = activeInvestments.reduce(
    (sum, asset) => sum + asset.openingValue,
    0,
  );

  const totalCurrentValue = activeInvestments.reduce(
    (sum, asset) => sum + asset.currentValue,
    0,
  );

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-5">
      <SummaryCard title="Total Investments" value={investments.length} />

      <SummaryCard title="Active" value={activeInvestments.length} />

      <SummaryCard title="Closed" value={closedInvestments.length} />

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
