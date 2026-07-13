export interface Transaction {
  id: string;

  module:
    | "Personal"
    | "Business"
    | "Investment"
    | "Liability"
    | "Other";

  businessType: string;
  investmentType: string;

  liabilityType: string;

  liabilityId: string;
  liabilityName: string;

  transactionDate: string;
  transactionType: string;
  category: string;

  fromAssetId: string;
  fromAssetName: string;

  toAssetId: string;
  toAssetName: string;

  amount: number;
  principalAmount: number;
  interestAmount: number;

  remarks: string;

  status: "Active" | "Deleted";

  createdAt: string;
  updatedAt: string;
  deletedAt: string;
}
