import { Transaction } from "../types/transaction";

export const DEFAULT_TRANSACTION: Transaction = {
  id: "",

  module: "Personal",

  businessType: "",

  investmentType: "",

  transactionDate: new Date().toISOString().split("T")[0],

  transactionType: "",

  category: "",

  fromAssetName: "",

  toAssetName: "",

  amount: 0,

  remarks: "",

  status: "Active",

  createdAt: "",

  updatedAt: "",

  deletedAt: "",
};