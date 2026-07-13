import { Transaction } from "../types/transaction";

export const DEFAULT_TRANSACTION: Transaction = {
  id: "",

  module: "Personal",

  businessType: "",
  investmentType: "",

  liabilityType: "",

  liabilityId: "",
  liabilityName: "",

  transactionDate: new Date()
    .toISOString()
    .split("T")[0],

  transactionType: "",
  category: "",

  fromAssetId: "",
  fromAssetName: "",

  toAssetId: "",
  toAssetName: "",

  amount: 0,
  principalAmount: 0,
  interestAmount: 0,

  remarks: "",

  status: "Active",

  createdAt: "",
  updatedAt: "",
  deletedAt: "",
};
