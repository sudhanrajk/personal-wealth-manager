export interface Transaction {
  id: string;

  module: "Personal" | "Business" | "Investment" | "Other";

  businessType: string;

  investmentType: string;

  transactionDate: string;

  transactionType: string;

  category: string;

  fromAssetName: string;

  toAssetName: string;

  amount: number;

  remarks: string;

  status: "Active" | "Deleted";

  createdAt: string;

  updatedAt: string;

  deletedAt: string;
}
