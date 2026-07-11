import { Asset } from "../types/asset";
import { LedgerEntry } from "../types/ledger";
import { Liability } from "../types/liability";
import { Transaction } from "../types/transaction";
import { postTransaction } from "./postTransaction";
import { recalculateLedger } from "./recalculateLedger";

type ReplayResult = {
  assets: Asset[];
  liabilities: Liability[];
  ledger: LedgerEntry[];
};

export function replayTransactions(
  transactions: Transaction[],
  assets: Asset[],
  liabilities: Liability[],
): ReplayResult {
  let currentAssets = assets.map((asset) => ({
    ...asset,
    currentValue: asset.openingValue,
  }));

  let currentLiabilities = liabilities.map((liability) => ({
    ...liability,
    currentBalance: liability.openingBalance,
  }));

  let currentLedger: LedgerEntry[] = [];

  const sortedTransactions = [...transactions].sort((a, b) => {
    const dateCompare = a.transactionDate.localeCompare(b.transactionDate);

    if (dateCompare !== 0) {
      return dateCompare;
    }

    return a.createdAt.localeCompare(b.createdAt);
  });

  for (const transaction of sortedTransactions) {
    const result = postTransaction(
      transaction,
      currentAssets,
      currentLiabilities,
      currentLedger,
      transaction.status === "Active",
    );

    currentAssets = result.assets;
    currentLiabilities = result.liabilities;
    currentLedger = result.ledger;
  }

  currentLedger = recalculateLedger(currentAssets, currentLedger);

  return {
    assets: currentAssets,
    liabilities: currentLiabilities,
    ledger: currentLedger,
  };
}
