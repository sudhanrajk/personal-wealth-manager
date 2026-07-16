import { Asset } from "../../types/asset";

type Props = {
  assets: Asset[];
};

type SummaryItem = {
  label: string;
  value: string | number;
};

export default function AssetSummary({
  assets,
}: Props) {
  const activeAssets = assets.filter(
    (asset) => asset.status === "Active",
  );

  const items: SummaryItem[] = [
    {
      label: "Total Assets",
      value: assets.length,
    },
    {
      label: "Active",
      value: activeAssets.length,
    },
    {
      label: "Closed",
      value: assets.filter(
        (asset) => asset.status === "Closed",
      ).length,
    },
    {
      label: "Personal",
      value: activeAssets.filter(
        (asset) =>
          asset.assetGroup === "Personal",
      ).length,
    },
    {
      label: "Business",
      value: activeAssets.filter(
        (asset) =>
          asset.assetGroup === "Business",
      ).length,
    },
    {
      label: "Investment",
      value: activeAssets.filter(
        (asset) =>
          asset.assetGroup === "Investment",
      ).length,
    },
    {
      label: "Other",
      value: activeAssets.filter(
        (asset) =>
          asset.assetGroup === "Other",
      ).length,
    },
    {
      label: "Current Value",
      value: `₹${activeAssets
        .reduce(
          (sum, asset) =>
            sum + asset.currentValue,
          0,
        )
        .toLocaleString("en-IN")}`,
    },
  ];

  return (
    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-lg border bg-white p-3 shadow-sm"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {item.label}
          </p>

          <p className="mt-1 text-xl font-bold text-gray-900">
            {item.value}
          </p>
        </div>
      ))}
    </div>
  );
}
