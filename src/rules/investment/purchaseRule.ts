import { Asset } from "../../types/asset";
import { LedgerEntry } from "../../types/ledger";
import { Transaction } from "../../types/transaction";

export function purchaseRule(
  transaction: Transaction,
  assets: Asset[],
  ledger: LedgerEntry[],
) {
  const fromAsset = assets.find(
    (asset) => asset.assetName === transaction.fromAssetName,
  );

  const toAsset = assets.find(
    (asset) => asset.assetName === transaction.toAssetName,
  );

  if (fromAsset) {
    fromAsset.currentValue =
      fromAsset.currentValue - transaction.amount;

    ledger.push({
      id: crypto.randomUUID(),
      transactionId: transaction.id,
      entryDate: transaction.transactionDate,
      assetGroup: fromAsset.assetGroup,
      assetType: fromAsset.assetType,
      assetName: fromAsset.assetName,
      narration: transaction.remarks,
      debit: transaction.amount,
      credit: 0,
      balance: fromAsset.currentValue,
      status: "Created",
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt,
      deletedAt: transaction.deletedAt,
    });
  }

  if (toAsset) {
    toAsset.currentValue =
      toAsset.currentValue + transaction.amount;

    ledger.push({
      id: crypto.randomUUID(),
      transactionId: transaction.id,
      entryDate: transaction.transactionDate,
      assetGroup: toAsset.assetGroup,
      assetType: toAsset.assetType,
      assetName: toAsset.assetName,
      narration: transaction.remarks,
      debit: 0,
      credit: transaction.amount,
      balance: toAsset.currentValue,
      status: "Created",
      createdAt: transaction.createdAt,
      updatedAt: transaction.updatedAt,
      deletedAt: transaction.deletedAt,
    });
  }
}