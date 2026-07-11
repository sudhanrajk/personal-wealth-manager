import SummaryCard from "../Common/SummaryCard";
import { Asset } from "../../types/asset";

type AssetSummaryProps = {
  assets: Asset[];
};

export default function AssetSummary({ assets }: AssetSummaryProps) {
  const activeAssets = assets.filter((asset) => asset.status === "Active");
  const closedAssets = assets.filter((asset) => asset.status === "Closed");

  const personalAssets = activeAssets.filter(
    (asset) => asset.assetGroup === "Personal",
  ).length;

  const businessAssets = activeAssets.filter(
    (asset) => asset.assetGroup === "Business",
  ).length;

  const investmentAssets = activeAssets.filter(
    (asset) => asset.assetGroup === "Investment",
  ).length;

  const otherAssets = activeAssets.filter(
    (asset) => asset.assetGroup === "Other",
  ).length;

  const totalValue = activeAssets.reduce(
    (sum, asset) => sum + asset.currentValue,
    0,
  );

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-6">
      <SummaryCard title="Total Assets" value={assets.length} />

      <SummaryCard title="Active" value={activeAssets.length} />

      <SummaryCard title="Closed" value={closedAssets.length} />

      <SummaryCard title="Personal" value={personalAssets} />

      <SummaryCard
        title="Business / Investment / Other"
        value={`${businessAssets} / ${investmentAssets} / ${otherAssets}`}
      />

      <SummaryCard
        title="Current Value"
        value={`₹${totalValue.toLocaleString("en-IN")}`}
      />
    </div>
  );
}
