import { Asset } from "../constants/asset";
import { LedgerEntry } from "../constants/ledger";
import { Transaction } from "../constants/transaction";

import { ruleRegistry } from "./ruleRegistry";

type Result = {
  assets: Asset[];

  transactions: Transaction[];

  ledger: LedgerEntry[];
};

export function postTransaction(
  transaction: Transaction,
  assets: Asset[],
  transactions: Transaction[],
  ledger: LedgerEntry[],
): Result {
  const updatedAssets = [...assets];

  const updatedLedger = [...ledger];

  const rule =
    ruleRegistry[
      transaction.transactionType as keyof typeof ruleRegistry
    ];

  if (rule) {
    rule(
      transaction,
      updatedAssets,
      updatedLedger,
    );
  }

  return {
    assets: updatedAssets,

    transactions: [...transactions, transaction],

    ledger: updatedLedger,
  };
}