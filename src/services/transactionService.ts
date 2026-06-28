import { Transaction } from "../contsants/transaction";

export function createTransaction(
  transactions: Transaction[],
  transaction: Transaction
): Transaction[] {
  return [...transactions, transaction];
}

export function deleteTransaction(
  transactions: Transaction[],
  id: string
): Transaction[] {
  return transactions.filter(
    (transaction) => transaction.id !== id
  );
}

export function updateTransaction(
  transactions: Transaction[],
  updatedTransaction: Transaction
): Transaction[] {
  return transactions.map((transaction) =>
    transaction.id === updatedTransaction.id
      ? updatedTransaction
      : transaction
  );
}