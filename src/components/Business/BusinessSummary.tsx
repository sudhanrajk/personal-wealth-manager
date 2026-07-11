"use client";

import SummaryCard from "../Common/SummaryCard";
import { Asset } from "../../types/asset";

type Props = {
  assets: Asset[];
};

export default function BusinessSummary({ assets }: Props) {
  const businesses = assets.filter((asset) => asset.assetGroup === "Business");

  const activeBusinesses = businesses.filter(
    (asset) => asset.status === "Active",
  );

  const closedBusinesses = businesses.filter(
    (asset) => asset.status === "Closed",
  );

  const totalOpeningValue = activeBusinesses.reduce(
    (sum, asset) => sum + asset.openingValue,
    0,
  );

  const totalCurrentValue = activeBusinesses.reduce(
    (sum, asset) => sum + asset.currentValue,
    0,
  );

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-5">
      <SummaryCard title="Total Businesses" value={businesses.length} />

      <SummaryCard title="Active" value={activeBusinesses.length} />

      <SummaryCard title="Closed" value={closedBusinesses.length} />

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
