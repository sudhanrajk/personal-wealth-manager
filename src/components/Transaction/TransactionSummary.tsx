import { Transaction } from "../../types/transaction";

type Props = {
  transactions: Transaction[];
};

function isReceipt(transaction: Transaction) {
  return [
    "Income",
    "Receipt",
    "Dividend",
    "Sale",
    "Redemption",
    "Interest Received",
    "Interest recieved",
    "Principal Received",
    "Principal recieved",
    "Loan Received",
    "Sell",
    "Interest",
    "Closure",
    "Maturity",
    "Auction",
  ].includes(transaction.transactionType);
}

function isExpenseOrLiabilityPayment(transaction: Transaction) {
  return [
    "Expense",
    "Payment",
    "Credit Card Payment",
    "EMI Payment",
    "Loan Principal Payment",
    "Loan Interest Payment",
  ].includes(transaction.transactionType);
}

function isLoanOrInvestment(transaction: Transaction) {
  return (
    [
      "Loan Given",
      "Investment",
      "Purchase",
      "Buy",
      "Deposit",
      "Subscription",
    ].includes(transaction.transactionType) &&
    transaction.transactionType !== "Expense"
  );
}

function isCreditCardSpend(transaction: Transaction) {
  return transaction.transactionType === "Credit Card Spend";
}

function isTransfer(transaction: Transaction) {
  return transaction.transactionType === "Transfer";
}

export default function TransactionSummary({ transactions }: Props) {
  const activeTransactions = transactions.filter(
    (transaction) => transaction.status !== "Deleted",
  );

  const totalTransactions = activeTransactions.length;

  const totalReceipts = activeTransactions
    .filter(isReceipt)
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const totalPayments = activeTransactions
    .filter(isExpenseOrLiabilityPayment)
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const totalLoansOrInvestments = activeTransactions
    .filter(isLoanOrInvestment)
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const totalCreditCardSpend = activeTransactions
    .filter(isCreditCardSpend)
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const totalTransfers = activeTransactions
    .filter(isTransfer)
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-6">
      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Total Transactions</p>
        <h2 className="text-2xl font-bold">{totalTransactions}</h2>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Receipts</p>
        <h2 className="text-2xl font-bold text-green-600">
          ₹{totalReceipts.toLocaleString("en-IN")}
        </h2>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Expenses / Liability Payments</p>
        <h2 className="text-2xl font-bold text-red-600">
          ₹{totalPayments.toLocaleString("en-IN")}
        </h2>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Loans / Investments</p>
        <h2 className="text-2xl font-bold text-purple-600">
          ₹{totalLoansOrInvestments.toLocaleString("en-IN")}
        </h2>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Credit Card Spend</p>
        <h2 className="text-2xl font-bold text-orange-600">
          ₹{totalCreditCardSpend.toLocaleString("en-IN")}
        </h2>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Transfers</p>
        <h2 className="text-2xl font-bold text-blue-600">
          ₹{totalTransfers.toLocaleString("en-IN")}
        </h2>
      </div>
    </div>
  );
}
