import { Asset } from "../contsants/asset";
import { LedgerEntry } from "../contsants/ledger";
import { Transaction } from "../contsants/transaction";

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