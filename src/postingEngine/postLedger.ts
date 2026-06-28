import { LedgerEntry } from "../constants/ledger";
import { Transaction } from "../constants/transaction";

export function postDebit(
  ledger: LedgerEntry[],
  transaction: Transaction,
  assetName: string,
  balance: number,
) {
  ledger.push({
    id: crypto.randomUUID(),

    transactionId: transaction.id,

    date: transaction.transactionDate,

    assetName,

    debit: transaction.amount,

    credit: 0,

    balance,

    narration: transaction.transactionType,
  });
}

export function postCredit(
  ledger: LedgerEntry[],
  transaction: Transaction,
  assetName: string,
  balance: number,
) {
  ledger.push({
    id: crypto.randomUUID(),

    transactionId: transaction.id,

    date: transaction.transactionDate,

    assetName,

    debit: 0,

    credit: transaction.amount,

    balance,

    narration: transaction.transactionType,
  });
}