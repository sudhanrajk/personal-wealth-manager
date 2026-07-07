"use client";

import SummaryCard from "../Common/SummaryCard";
import { Asset } from "../../types/asset";

type Props = {
  assets: Asset[];
};

export default function BusinessSummary({
  assets,
}: Props) {

  const businesses = assets.filter(
    (asset) => asset.assetGroup === "Business"
  );

  const totalBusinesses = businesses.length;

  const active = businesses.filter(
    (asset) => asset.status === "Active"
  ).length;

  const closed = businesses.filter(
    (asset) => asset.status === "Closed"
  ).length;

  const totalOpeningValue = businesses.reduce(
    (sum, asset) => sum + asset.openingValue,
    0,
  );

  const totalCurrentValue = businesses.reduce(
    (sum, asset) => sum + asset.currentValue,
    0,
  );

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-5">

      <SummaryCard
        title="Total Businesses"
        value={totalBusinesses}
      />

      <SummaryCard
        title="Active"
        value={active}
      />

      <SummaryCard
        title="Closed"
        value={closed}
      />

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