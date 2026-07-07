import SummaryCard from "../Common/SummaryCard";
import { Asset } from "../../types/asset";

type AssetSummaryProps = {
  assets: Asset[];
};

export default function AssetSummary({
  assets,
}: AssetSummaryProps) {
  const totalAssets = assets.length;

  const personalAssets = assets.filter(
    (asset) => asset.assetGroup === "Personal"
  ).length;

  const businessAssets = assets.filter(
    (asset) => asset.assetGroup === "Business"
  ).length;

  const investmentAssets = assets.filter(
    (asset) => asset.assetGroup === "Investment"
  ).length;

  const otherAssets = assets.filter(
    (asset) => asset.assetGroup === "Other"
  ).length;

  const totalValue = assets.reduce(
    (sum, asset) => sum + asset.currentValue,
    0
  );

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-6">

      <SummaryCard
        title="Total Assets"
        value={totalAssets}
      />

      <SummaryCard
        title="Personal"
        value={personalAssets}
      />

      <SummaryCard
        title="Business"
        value={businessAssets}
      />

      <SummaryCard
        title="Investment"
        value={investmentAssets}
      />

      <SummaryCard
        title="Other"
        value={otherAssets}
      />

      <SummaryCard
        title="Total Value"
        value={`₹${totalValue.toLocaleString("en-IN")}`}
      />

    </div>
  );
}