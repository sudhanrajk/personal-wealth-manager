import { Asset } from "../types/asset";
import { Liability } from "../types/liability";
import { Transaction } from "../types/transaction";

import {
  type AssetScope,
  getTransactionRule,
} from "../utils/transactionRules";

function matchesScope(
  asset: Asset,
  scope: AssetScope,
) {
  if (
    scope.group !== "Any" &&
    asset.assetGroup !== scope.group
  ) {
    return false;
  }

  if (
    scope.assetType &&
    scope.assetType !== "selected" &&
    asset.assetType !== scope.assetType
  ) {
    return false;
  }

  return true;
}

function getAllowedAssets(
  assets: Asset[],
  scopes: AssetScope[],
) {
  return assets
    .filter(
      (asset) => asset.status === "Active",
    )
    .filter((asset) =>
      scopes.some((scope) =>
        matchesScope(asset, scope),
      ),
    );
}

function resolveAsset(
  allowedAssets: Asset[],
  assetId: string,
  assetName: string,
) {
  if (assetId) {
    return allowedAssets.find(
      (asset) => asset.id === assetId,
    );
  }

  if (!assetName) {
    return undefined;
  }

  const matches = allowedAssets.filter(
    (asset) =>
      asset.assetName === assetName,
  );

  return matches.length === 1
    ? matches[0]
    : undefined;
}

function resolveLiability(
  liabilities: Liability[],
  liabilityId: string,
  liabilityName: string,
) {
  const activeLiabilities =
    liabilities.filter(
      (liability) =>
        liability.status === "Active",
    );

  if (liabilityId) {
    return activeLiabilities.find(
      (liability) =>
        liability.id === liabilityId,
    );
  }

  if (!liabilityName) {
    return undefined;
  }

  const matches =
    activeLiabilities.filter(
      (liability) =>
        liability.liabilityName ===
        liabilityName,
    );

  return matches.length === 1
    ? matches[0]
    : undefined;
}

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

  if (
    transaction.module === "Business" &&
    !transaction.businessType
  ) {
    return "Business type is required.";
  }

  if (
    transaction.module === "Investment" &&
    !transaction.investmentType
  ) {
    return "Investment type is required.";
  }

  if (
    transaction.module === "Liability" &&
    !transaction.liabilityType
  ) {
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

  if (
    transaction.transactionType ===
    "Due Settlement"
  ) {
    const activeAssets = assets.filter(
      (asset) =>
        asset.status === "Active",
    );

    const fromAsset = resolveAsset(
      activeAssets,
      transaction.fromAssetId,
      transaction.fromAssetName,
    );

    const toAsset = resolveAsset(
      activeAssets,
      transaction.toAssetId,
      transaction.toAssetName,
    );

    if (!fromAsset || !toAsset) {
      return "From Asset and To Asset are required.";
    }

    if (fromAsset.id === toAsset.id) {
      return "From Asset and To Asset cannot be same.";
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
    const selectedLiability =
      resolveLiability(
        liabilities,
        transaction.liabilityId,
        transaction.liabilityName,
      );

    if (!selectedLiability) {
      return "A valid Liability is required.";
    }

    if (
      transaction.liabilityType &&
      selectedLiability.liabilityType !==
        transaction.liabilityType
    ) {
      return "Selected Liability does not match Liability type.";
    }
  }

  if (
    rule.requirePrincipalInterestSplit
  ) {
    if (
      transaction.principalAmount <= 0
    ) {
      return "Principal amount is required.";
    }

    if (
      transaction.interestAmount < 0
    ) {
      return "Interest amount cannot be negative.";
    }

    if (
      transaction.principalAmount +
        transaction.interestAmount !==
      transaction.amount
    ) {
      return "Principal + Interest should match total EMI amount.";
    }
  }

  const fromAssets = getAllowedAssets(
    assets,
    rule.fromScopes,
  );

  const toAssets = getAllowedAssets(
    assets,
    rule.toScopes,
  );

  const fromAsset = resolveAsset(
    fromAssets,
    transaction.fromAssetId,
    transaction.fromAssetName,
  );

  const toAsset = resolveAsset(
    toAssets,
    transaction.toAssetId,
    transaction.toAssetName,
  );

  if (
    rule.requireFrom &&
    !fromAsset
  ) {
    return "A valid From Asset is required.";
  }

  if (
    rule.requireTo &&
    !toAsset
  ) {
    return "A valid To Asset is required.";
  }

  if (
    (transaction.fromAssetId ||
      transaction.fromAssetName) &&
    !fromAsset
  ) {
    return "Invalid From Asset for this Transaction.";
  }

  if (
    (transaction.toAssetId ||
      transaction.toAssetName) &&
    !toAsset
  ) {
    return "Invalid To Asset for this Transaction.";
  }

  if (
    fromAsset &&
    toAsset &&
    fromAsset.id === toAsset.id
  ) {
    return "From Asset and To Asset cannot be same.";
  }

  return null;
}
