export interface Asset {
  id: string;

  assetGroup: string;

  assetType: string;

  assetName: string;

  openingDate: string;

  openingValue: number;

  currentValue: number;

  remarks: string;

  status: "Active" | "Closed";

  createdAt: string;

  updatedAt: string;

  deletedAt: string;
}
