import { Asset } from "../types/asset";
import { LedgerEntry } from "../types/ledger";
import { Transaction } from "../types/transaction";

import { validateTransaction } from "../postingEngine/validateTransaction";
import { replayTransactions } from "../postingEngine/replayTransactions";

import { createRecord, updateRecord } from "../core/crud";

export type TransactionControllerResult = {
  transactions: Transaction[];
  assets: Asset[];
  ledger: LedgerEntry[];
};

export function saveTransaction(
  transaction: Transaction,
  transactions: Transaction[],
  assets: Asset[],
): TransactionControllerResult {
  const error = validateTransaction(transaction, assets);

  if (error) {
    throw new Error(error);
  }

  let updatedTransactions: Transaction[];

  if (transaction.id === "") {
    const now = new Date().toISOString();

    const newTransaction: Transaction = {
      ...transaction,
      id: crypto.randomUUID(),

      status: "Active",

      createdAt: now,

      updatedAt: now,

      deletedAt: "",
    };

    updatedTransactions = createRecord(transactions, newTransaction);
  } else {
    updatedTransactions = updateRecord(transactions, {
      ...transaction,
      status: "Active",
      updatedAt: new Date().toISOString(),
    } satisfies Transaction);
  }

  const replay = replayTransactions(updatedTransactions, assets);

  return {
    transactions: updatedTransactions,
    assets: replay.assets,
    ledger: replay.ledger,
  };
}
export function deleteTransactionController(
  id: string,
  transactions: Transaction[],
  assets: Asset[],
): TransactionControllerResult {
  const transaction = transactions.find((t) => t.id === id);

  if (!transaction) {
    throw new Error("Transaction not found.");
  }

  const updatedTransactions = updateRecord(transactions, {
    ...transaction,
    status: "Deleted",
    deletedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } satisfies Transaction);

  const replay = replayTransactions(updatedTransactions, assets);

  return {
    transactions: updatedTransactions,
    assets: replay.assets,
    ledger: replay.ledger,
  };
}
