import { Asset } from "../../constants/asset";
import { LedgerEntry } from "../../constants/ledger";
import { Transaction } from "../../constants/transaction";

import {
  debitAsset,
  creditAsset,
} from "../../postingEngine/postAsset";

import {
  postDebit,
  postCredit,
} from "../../postingEngine/postLedger";

export function purchaseRule(
  transaction: Transaction,
  assets: Asset[],
  ledger: LedgerEntry[],
) {
  debitAsset(
    assets,
    transaction.fromAssetName,
    transaction.amount,
  );

  creditAsset(
    assets,
    transaction.toAssetName,
    transaction.amount,
  );

  const from = assets.find(
    (a) => a.assetName === transaction.fromAssetName,
  );

  const to = assets.find(
    (a) => a.assetName === transaction.toAssetName,
  );

  if (from)
    postDebit(
      ledger,
      transaction,
      from.assetName,
      from.currentBalance,
    );

  if (to)
    postCredit(
      ledger,
      transaction,
      to.assetName,
      to.currentBalance,
    );
}