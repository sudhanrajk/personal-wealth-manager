import { Asset } from "../contsants/asset";
import { Transaction } from "../contsants/transaction";
import { LedgerEntry } from "../contsants/ledger";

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

  const from = updatedAssets.find(
    (a) => a.assetName === transaction.fromAssetName,
  );

  const to = updatedAssets.find(
    (a) => a.assetName === transaction.toAssetName,
  );

  //--------------------------------------------------
  // Asset Posting
  //--------------------------------------------------

  switch (transaction.transactionType) {
    case "Transfer":
    case "Purchase":
    case "Investment":
    case "Loan Given":
    case "Sale":
    case "Loan Received":
      if (from) from.currentBalance -= transaction.amount;
      if (to) to.currentBalance += transaction.amount;
      break;

    case "Expense":
      if (from) from.currentBalance -= transaction.amount;
      break;

    case "Income":
      if (to) to.currentBalance += transaction.amount;
      break;

    case "Interest Received":
      if (from) from.currentBalance -= transaction.amount;
      if (to) to.currentBalance += transaction.amount;
      break;
  }

  //--------------------------------------------------
  // Ledger Posting
  //--------------------------------------------------

  if (from) {
    updatedLedger.push({
      id: crypto.randomUUID(),
      transactionId: transaction.id,
      date: transaction.transactionDate,
      assetName: from.assetName,
      debit: transaction.amount,
      credit: 0,
      balance: from.currentBalance,
      narration: transaction.transactionType,
    });
  }

  if (to) {
    updatedLedger.push({
      id: crypto.randomUUID(),
      transactionId: transaction.id,
      date: transaction.transactionDate,
      assetName: to.assetName,
      debit: 0,
      credit: transaction.amount,
      balance: to.currentBalance,
      narration: transaction.transactionType,
    });
  }

  return {
    assets: updatedAssets,
    transactions: [...transactions, transaction],
    ledger: updatedLedger,
  };
}