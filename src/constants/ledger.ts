export type LedgerEntry = {
  id: string;

  transactionId: string;

  date: string;

  assetName: string;

  debit: number;

  credit: number;

  balance: number;

  narration: string;
};