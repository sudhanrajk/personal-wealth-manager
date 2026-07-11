import { Asset } from "../types/asset";
import { LedgerEntry } from "../types/ledger";
import { Liability } from "../types/liability";
import { Transaction } from "../types/transaction";
import { getTransactionRule } from "../utils/transactionRules";

export type PostingResult = {
  assets: Asset[];
  liabilities: Liability[];
  ledger: LedgerEntry[];
};

function getLedgerStatus(
  transaction: Transaction,
): "Created" | "Edited" | "Deleted" {
  if (transaction.status === "Deleted") {
    return "Deleted";
  }

  if (transaction.createdAt !== transaction.updatedAt) {
    return "Edited";
  }

  return "Created";
}

function applyAssetDebit(
  assets: Asset[],
  assetName: string,
  amount: number,
): Asset[] {
  return assets.map((asset) =>
    asset.assetName === assetName
      ? {
          ...asset,
          currentValue: asset.currentValue - amount,
        }
      : asset,
  );
}

function applyAssetCredit(
  assets: Asset[],
  assetName: string,
  amount: number,
): Asset[] {
  return assets.map((asset) =>
    asset.assetName === assetName
      ? {
          ...asset,
          currentValue: asset.currentValue + amount,
        }
      : asset,
  );
}

function applyLiabilityIncrease(
  liabilities: Liability[],
  liabilityName: string,
  amount: number,
): Liability[] {
  return liabilities.map((liability) =>
    liability.liabilityName === liabilityName
      ? {
          ...liability,
          currentBalance: liability.currentBalance + amount,
        }
      : liability,
  );
}

function applyLiabilityDecrease(
  liabilities: Liability[],
  liabilityName: string,
  amount: number,
): Liability[] {
  return liabilities.map((liability) =>
    liability.liabilityName === liabilityName
      ? {
          ...liability,
          currentBalance: liability.currentBalance - amount,
        }
      : liability,
  );
}

function createLedgerEntry(
  transaction: Transaction,
  assets: Asset[],
  assetName: string,
  debit: number,
  credit: number,
): LedgerEntry {
  const matchedAsset = assets.find((asset) => asset.assetName === assetName);

  return {
    id: crypto.randomUUID(),

    transactionId: transaction.id,

    entryDate: transaction.transactionDate,

    assetGroup: matchedAsset?.assetGroup ?? transaction.module,

    assetType: matchedAsset?.assetType ?? transaction.category,

    assetName,

    narration:
      transaction.remarks ||
      `${transaction.transactionType} - ${transaction.category}`,

    debit,

    credit,

    balance: 0,

    status: getLedgerStatus(transaction),

    createdAt: transaction.createdAt,

    updatedAt: transaction.updatedAt,

    deletedAt: transaction.deletedAt,
  };
}

function getLiabilityDecreaseAmount(transaction: Transaction) {
  if (transaction.transactionType === "EMI Payment") {
    return transaction.principalAmount;
  }

  return transaction.amount;
}

export function postTransaction(
  transaction: Transaction,
  assets: Asset[],
  liabilities: Liability[],
  ledger: LedgerEntry[],
  affectBalances = true,
): PostingResult {
  let updatedAssets = [...assets];
  let updatedLiabilities = [...liabilities];
  const updatedLedger = [...ledger];

  const rule = getTransactionRule(
    transaction.module,
    transaction.transactionType,
    transaction.businessType,
    transaction.investmentType,
    transaction.liabilityType,
  );

  if (transaction.fromAssetName) {
    updatedLedger.push(
      createLedgerEntry(
        transaction,
        updatedAssets,
        transaction.fromAssetName,
        transaction.amount,
        0,
      ),
    );

    if (affectBalances) {
      updatedAssets = applyAssetDebit(
        updatedAssets,
        transaction.fromAssetName,
        transaction.amount,
      );
    }
  }

  if (transaction.toAssetName) {
    updatedLedger.push(
      createLedgerEntry(
        transaction,
        updatedAssets,
        transaction.toAssetName,
        0,
        transaction.amount,
      ),
    );

    if (affectBalances) {
      updatedAssets = applyAssetCredit(
        updatedAssets,
        transaction.toAssetName,
        transaction.amount,
      );
    }
  }

  if (affectBalances && rule?.requireLiability && transaction.liabilityName) {
    if (rule.liabilityEffect === "increase") {
      updatedLiabilities = applyLiabilityIncrease(
        updatedLiabilities,
        transaction.liabilityName,
        transaction.amount,
      );
    }

    if (rule.liabilityEffect === "decrease") {
      updatedLiabilities = applyLiabilityDecrease(
        updatedLiabilities,
        transaction.liabilityName,
        getLiabilityDecreaseAmount(transaction),
      );
    }
  }

  return {
    assets: updatedAssets,
    liabilities: updatedLiabilities,
    ledger: updatedLedger,
  };
}
