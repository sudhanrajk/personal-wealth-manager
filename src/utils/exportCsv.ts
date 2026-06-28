import { Asset } from "../constants/asset";

export function exportAssetsToCSV(
  assets: Asset[]
) {
  const headers = [
    "Group",
    "Type",
    "Asset Name",
    "Opening Balance",
  ];

  const rows = assets.map((asset) => [
    asset.assetGroup,
    asset.assetType,
    asset.assetName,
    asset.openingBalance,
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n");

  const blob = new Blob(
    [csvContent],
    { type: "text/csv;charset=utf-8;" }
  );

  const link = document.createElement("a");

  link.href = URL.createObjectURL(blob);

  link.download = "assets.csv";

  link.click();
}