import { Transaction } from "../types/transaction";

export function validateTransaction(
  transaction: Transaction,
): string | null {
  if (!transaction.transactionDate) {
    return "Please select Transaction Date.";
  }

  if (!transaction.module) {
    return "Please select Module.";
  }

  if (
    transaction.module === "Business" &&
    !transaction.businessType
  ) {
    return "Please select Business Type.";
  }

  if (
    transaction.module === "Investment" &&
    !transaction.investmentType
  ) {
    return "Please select Investment Type.";
  }

  if (!transaction.transactionType) {
    return "Please select Transaction Type.";
  }

  if (!transaction.category) {
    return "Please select Category.";
  }

  if (transaction.amount <= 0) {
    return "Amount should be greater than zero.";
  }

  return null;
}