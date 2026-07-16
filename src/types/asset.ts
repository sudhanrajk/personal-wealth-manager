export interface Asset {
  id: string;

  assetGroup: string;

  assetType: string;

  assetName: string;

  openingDate: string;

  openingValue: number;

  currentValue: number;

  /**
   * False by default.
   * Enable only for overdraft or credit-line accounts.
   */
  allowNegativeBalance: boolean;

  remarks: string;

  status: "Active" | "Closed";

  createdAt: string;

  updatedAt: string;

  deletedAt: string;
}
