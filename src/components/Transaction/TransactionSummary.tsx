import { Transaction } from "../../types/transaction";

type Props = {
  transactions: Transaction[];
};

export default function TransactionSummary({ transactions }: Props) {
  const activeTransactions = transactions.filter((t) => t.status !== "Deleted");
  const totalTransactions = activeTransactions.length;
  const totalReceipts = activeTransactions
    .filter((t) =>
     [
  "Income",
  "Receipt",
  "Dividend",
  "Sale",
  "Redemption",
  "Interest Received",
  "Interest recieved",
  "Principal Received",
  "Principal recieved",
].includes(t.transactionType),
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const totalPayments = activeTransactions
    .filter((t) =>
      ["Expense", "Payment", "Purchase", "Investment"].includes(
        t.transactionType,
      ),
    )
    .reduce((sum, t) => sum + t.amount, 0);

  const totalTransfers = activeTransactions
    .filter((t) => t.transactionType === "Transfer")
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-4">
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
        <p className="text-sm text-gray-500">Payments</p>
        <h2 className="text-2xl font-bold text-red-600">
          ₹{totalPayments.toLocaleString("en-IN")}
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
