import { Asset } from "../types/asset";
import { LedgerEntry } from "../types/ledger";
import { Transaction } from "../types/transaction";
import { postTransaction } from "./postTransaction";
import { recalculateLedger } from "./recalculateLedger";

type ReplayResult = {
  assets: Asset[];
  ledger: LedgerEntry[];
};

export function replayTransactions(
  transactions: Transaction[],
  assets: Asset[],
): ReplayResult {
  const replayAssets = assets.map((asset) => ({
    ...asset,
    currentValue: asset.openingValue,
  }));

  const replayLedger: LedgerEntry[] = [];

  const sortedTransactions = [...transactions].sort((a, b) => {
    const dateDiff =
      new Date(a.transactionDate).getTime() -
      new Date(b.transactionDate).getTime();

    if (dateDiff !== 0) {
      return dateDiff;
    }

    return a.createdAt.localeCompare(b.createdAt);
  });

  let currentAssets = replayAssets;
  let currentLedger = replayLedger;

  for (const transaction of sortedTransactions) {
    const result = postTransaction(
      transaction,
      currentAssets,
      currentLedger,
      transaction.status === "Active",
    );

    currentAssets = result.assets;
    currentLedger = result.ledger;
  }

  currentLedger = recalculateLedger(currentAssets, currentLedger);

  return {
    assets: currentAssets,
    ledger: currentLedger,
  };
}
