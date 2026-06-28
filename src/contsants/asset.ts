export interface Asset {
  id: string;

  assetGroup: string;

  assetType: string;

  assetCategory: string;

  assetName: string;

  openingBalance: number;

  currentBalance: number;

  openingDate: string;

  status: "Active" | "Inactive" | "Closed";

  notes: string;
}