export interface Transaction {
  id: string;

  transactionDate: string;

  module: string;

  businessType?: string;

  investmentType?: string;

  transactionType: string;

  category: string;

  fromAssetName: string;

  toAssetName: string;

  amount: number;

  remarks: string;

  createdAt: string;
}