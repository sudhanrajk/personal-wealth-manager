"use client";

import { Business } from "../../types/business";
import SummaryCard from "../Common/SummaryCard";

type Props = {
  businesses: Business[];
};

export default function BusinessSummary({ businesses }: Props) {
  const total = businesses.length;

  const finance = businesses.filter((b) => b.businessType === "Finance").length;

  const solar = businesses.filter((b) => b.businessType === "Solar").length;

  const realEstate = businesses.filter(
    (b) => b.businessType === "Real Estate",
  ).length;

  const active = businesses.filter((b) => b.status === "Active").length;

  const closed = businesses.filter((b) => b.status === "Closed").length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4 mt-6">
      <SummaryCard title="TOTAL BUSINESSES" value={total} />

      <SummaryCard title="FINANCE" value={finance} />

      <SummaryCard title="SOLAR" value={solar} />

      <SummaryCard title="REAL ESTATE" value={realEstate} />

      <SummaryCard title="ACTIVE" value={active} />

      <SummaryCard title="CLOSED" value={closed} />
    </div>
  );
}
