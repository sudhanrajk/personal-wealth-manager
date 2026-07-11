import { Asset } from "../types/asset";

type CsvValue = string | number | null | undefined;

function csvEscape(value: CsvValue) {
  const text = String(value ?? "");

  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replaceAll('"', '""')}"`;
  }

  return text;
}

export function exportRowsToCSV(fileName: string, rows: CsvValue[][]) {
  const csvContent = rows.map((row) => row.map(csvEscape).join(",")).join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.click();

  URL.revokeObjectURL(url);
}

export function exportAssetsToCSV(assets: Asset[]) {
  exportRowsToCSV("assets.csv", [
    [
      "Group",
      "Type",
      "Asset Name",
      "Opening Value",
      "Current Value",
      "Status",
      "Opening Date",
      "Remarks",
    ],
    ...assets.map((asset) => [
      asset.assetGroup,
      asset.assetType,
      asset.assetName,
      asset.openingValue,
      asset.currentValue,
      asset.status,
      asset.openingDate,
      asset.remarks,
    ]),
  ]);
}
