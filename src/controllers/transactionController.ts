import { Asset } from "../types/asset";
import { LedgerEntry } from "../types/ledger";
import { Liability } from "../types/liability";
import { Transaction } from "../types/transaction";

import { validateTransaction } from "../postingEngine/validateTransaction";
import { replayTransactions } from "../postingEngine/replayTransactions";

import { createRecord, updateRecord } from "../core/crud";

export type TransactionControllerResult = {
  transactions: Transaction[];
  assets: Asset[];
  liabilities: Liability[];
  ledger: LedgerEntry[];
};

export function saveTransaction(
  transaction: Transaction,
  transactions: Transaction[],
  assets: Asset[],
  liabilities: Liability[],
): TransactionControllerResult {
  const error = validateTransaction(transaction, assets, liabilities);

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
    const updatedTransaction = {
      ...transaction,
      status: "Active",
      updatedAt: new Date().toISOString(),
    } satisfies Transaction;

    updatedTransactions = updateRecord(transactions, updatedTransaction);
  }

  const replay = replayTransactions(updatedTransactions, assets, liabilities);

  return {
    transactions: updatedTransactions,
    assets: replay.assets,
    liabilities: replay.liabilities,
    ledger: replay.ledger,
  };
}

export function deleteTransactionController(
  id: string,
  transactions: Transaction[],
  assets: Asset[],
  liabilities: Liability[],
): TransactionControllerResult {
  const transaction = transactions.find((t) => t.id === id);

  if (!transaction) {
    throw new Error("Transaction not found.");
  }

  const deletedTransaction = {
    ...transaction,
    status: "Deleted",
    deletedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } satisfies Transaction;

  const updatedTransactions = updateRecord(transactions, deletedTransaction);

  const replay = replayTransactions(updatedTransactions, assets, liabilities);

  return {
    transactions: updatedTransactions,
    assets: replay.assets,
    liabilities: replay.liabilities,
    ledger: replay.ledger,
  };
}
