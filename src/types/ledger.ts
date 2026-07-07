export type LedgerEntry = {
  id: string;

  transactionId: string;

  entryDate: string;

  assetGroup: string;

  assetType: string;

  assetName: string;

  narration: string;

  debit: number;

  credit: number;

  balance: number;

  status: "Created" | "Edited" | "Deleted";

  createdAt: string;

  updatedAt: string;

  deletedAt: string;
};