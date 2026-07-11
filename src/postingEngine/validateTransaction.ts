import { Asset } from "../types/asset";
import { Liability } from "../types/liability";
import { Transaction } from "../types/transaction";
import {
  getAllowedAssetNames,
  getTransactionRule,
} from "../utils/transactionRules";

export function validateTransaction(
  transaction: Transaction,
  assets: Asset[],
  liabilities: Liability[],
): string | null {
  if (!transaction.transactionDate) {
    return "Transaction date is required.";
  }

  if (!transaction.module) {
    return "Module is required.";
  }

  if (transaction.module === "Business" && !transaction.businessType) {
    return "Business type is required.";
  }

  if (transaction.module === "Investment" && !transaction.investmentType) {
    return "Investment type is required.";
  }

  if (transaction.module === "Liability" && !transaction.liabilityType) {
    return "Liability type is required.";
  }

  if (!transaction.transactionType) {
    return "Transaction type is required.";
  }

  if (!transaction.category) {
    return "Category is required.";
  }

  if (transaction.amount <= 0) {
    return "Amount should be greater than zero.";
  }

  if (transaction.transactionType === "Due Settlement") {
    if (!transaction.fromAssetName || !transaction.toAssetName) {
      return "From Asset and To Asset are required.";
    }

    if (transaction.fromAssetName === transaction.toAssetName) {
      return "From Asset and To Asset cannot be same.";
    }

    const activeAssetNames = assets
      .filter((asset) => asset.status === "Active")
      .map((asset) => asset.assetName);

    if (!activeAssetNames.includes(transaction.fromAssetName)) {
      return "Invalid From Asset.";
    }

    if (!activeAssetNames.includes(transaction.toAssetName)) {
      return "Invalid To Asset.";
    }

    return null;
  }

  const rule = getTransactionRule(
    transaction.module,
    transaction.transactionType,
    transaction.businessType,
    transaction.investmentType,
    transaction.liabilityType,
  );

  if (!rule) {
    return "Transaction rule is not configured.";
  }

  if (rule.requireLiability) {
    if (!transaction.liabilityName) {
      return "Liability name is required.";
    }

    const selectedLiability = liabilities.find(
      (liability) =>
        liability.status === "Active" &&
        liability.liabilityName === transaction.liabilityName,
    );

    if (!selectedLiability) {
      return "Invalid liability selected.";
    }

    if (
      transaction.liabilityType &&
      selectedLiability.liabilityType !== transaction.liabilityType
    ) {
      return "Selected liability does not match liability type.";
    }
  }

  if (rule.requirePrincipalInterestSplit) {
    if (transaction.principalAmount <= 0) {
      return "Principal amount is required.";
    }

    if (transaction.interestAmount < 0) {
      return "Interest amount cannot be negative.";
    }

    if (
      transaction.principalAmount + transaction.interestAmount !==
      transaction.amount
    ) {
      return "Principal + Interest should match total EMI amount.";
    }
  }

  const fromAssetNames = getAllowedAssetNames(assets, rule.fromScopes);

  const toAssetNames = getAllowedAssetNames(assets, rule.toScopes);

  if (rule.requireFrom && !transaction.fromAssetName) {
    return "From Asset is required.";
  }

  if (rule.requireTo && !transaction.toAssetName) {
    return "To Asset is required.";
  }

  if (
    transaction.fromAssetName &&
    !fromAssetNames.includes(transaction.fromAssetName)
  ) {
    return "Invalid From Asset for this transaction.";
  }

  if (
    transaction.toAssetName &&
    !toAssetNames.includes(transaction.toAssetName)
  ) {
    return "Invalid To Asset for this transaction.";
  }

  if (
    transaction.fromAssetName &&
    transaction.toAssetName &&
    transaction.fromAssetName === transaction.toAssetName
  ) {
    return "From Asset and To Asset cannot be same.";
  }

  return null;
}
