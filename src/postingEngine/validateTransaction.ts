import { Asset } from "../types/asset";
import { Transaction } from "../types/transaction";
import {
  getAllowedAssetNames,
  getTransactionRule,
} from "../rules/transactionRules";

export function validateTransaction(
  transaction: Transaction,
  assets: Asset[],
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

  const rule = getTransactionRule(transaction);

  if (!rule.requireFrom && !rule.requireTo) {
    return "Transaction rule is not configured.";
  }

  const allowedFromAssets = getAllowedAssetNames(
    transaction,
    assets,
    "from",
  );

  const allowedToAssets = getAllowedAssetNames(
    transaction,
    assets,
    "to",
  );

  if (rule.requireFrom && !transaction.fromAssetName) {
    return "Please select From Asset.";
  }

  if (rule.requireTo && !transaction.toAssetName) {
    return "Please select To Asset.";
  }

  if (
    transaction.fromAssetName &&
    !allowedFromAssets.includes(transaction.fromAssetName)
  ) {
    return "Selected From Asset is not allowed for this transaction.";
  }

  if (
    transaction.toAssetName &&
    !allowedToAssets.includes(transaction.toAssetName)
  ) {
    return "Selected To Asset is not allowed for this transaction.";
  }

  if (
    transaction.fromAssetName &&
    transaction.toAssetName &&
    transaction.fromAssetName === transaction.toAssetName
  ) {
    return "From Asset and To Asset cannot be the same.";
  }

  return null;
}