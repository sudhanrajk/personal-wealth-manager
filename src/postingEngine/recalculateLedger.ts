import { Asset } from "../types/asset";
import { LedgerEntry } from "../types/ledger";

export function recalculateLedger(
  assets: Asset[],
  ledger: LedgerEntry[],
): LedgerEntry[] {
  const updatedLedger = [...ledger];

  const assetNames = [...new Set(updatedLedger.map((l) => l.assetName))];

  assetNames.forEach((assetName) => {
    const openingBalance =
      assets.find((a) => a.assetName === assetName)?.openingValue ?? 0;

    let runningBalance = openingBalance;

    updatedLedger
      .filter((l) => l.assetName === assetName && l.status !== "Deleted")
      .sort(
        (a, b) =>
          new Date(a.entryDate).getTime() - new Date(b.entryDate).getTime(),
      )
      .forEach((entry) => {
        runningBalance = runningBalance + entry.credit - entry.debit;

        entry.balance = runningBalance;
      });
  });

  return updatedLedger;
}
