import { Asset } from "../types/asset";
import { LedgerEntry } from "../types/ledger";
import { Transaction } from "../types/transaction";

export type PostingResult = {
  assets: Asset[];
  ledger: LedgerEntry[];
};

function getLedgerStatus(transaction: Transaction): LedgerEntry["status"] {
  if (transaction.status === "Deleted") {
    return "Deleted";
  }

  if (
    transaction.createdAt &&
    transaction.updatedAt &&
    transaction.createdAt !== transaction.updatedAt
  ) {
    return "Edited";
  }

  return "Created";
}

function applyDebit(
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

function applyCredit(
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

    assetType: matchedAsset?.assetType ?? "",

    assetName,

    narration: transaction.remarks || transaction.transactionType,

    debit,

    credit,

    balance: 0,

    status: getLedgerStatus(transaction),

    createdAt: transaction.createdAt,

    updatedAt: transaction.updatedAt,

    deletedAt: transaction.deletedAt,
  };
}

export function postTransaction(
  transaction: Transaction,
  assets: Asset[],
  ledger: LedgerEntry[],
  affectAssets = true,
): PostingResult {
  let updatedAssets = [...assets];
  const updatedLedger = [...ledger];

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

    if (affectAssets) {
      updatedAssets = applyDebit(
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

    if (affectAssets) {
      updatedAssets = applyCredit(
        updatedAssets,
        transaction.toAssetName,
        transaction.amount,
      );
    }
  }

  return {
    assets: updatedAssets,
    ledger: updatedLedger,
  };
}
