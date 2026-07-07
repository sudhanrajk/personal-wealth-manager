"use client";

import { useMemo, useState } from "react";
import { Transaction } from "../../types/transaction";

type Props = {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
};

export default function TransactionTable({
  transactions,
  onEdit,
  onDelete,
}: Props) {
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("All");
  const [sortBy, setSortBy] = useState("transactionDate");

  const filtered = useMemo(() => {
    const data = transactions.filter((transaction) => {
      if (transaction.status === "Deleted") {
        return false;
      }
      const matchesSearch =
        transaction.transactionType
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        transaction.category.toLowerCase().includes(search.toLowerCase()) ||
        transaction.remarks.toLowerCase().includes(search.toLowerCase());

      const matchesModule =
        moduleFilter === "All" || transaction.module === moduleFilter;

      return matchesSearch && matchesModule;
    });

    switch (sortBy) {
      case "amountAsc":
        data.sort((a, b) => a.amount - b.amount);
        break;

      case "amountDesc":
        data.sort((a, b) => b.amount - a.amount);
        break;

      case "transactionType":
        data.sort((a, b) => a.transactionType.localeCompare(b.transactionType));
        break;

      default:
        data.sort((a, b) => b.transactionDate.localeCompare(a.transactionDate));
    }

    return data;
  }, [transactions, search, moduleFilter, sortBy]);

  return (
    <div className="mt-6 rounded-lg border bg-white p-6 shadow-sm">
      <h2 className="mb-6 text-2xl font-bold">Transactions</h2>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded border p-2"
        />

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="rounded border p-2"
        >
          <option value="All">All</option>
          <option>Personal</option>
          <option>Business</option>
          <option>Investment</option>
          <option>Other</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded border p-2"
        >
          <option value="transactionDate">Sort : Date</option>

          <option value="transactionType">Sort : Type</option>

          <option value="amountAsc">Amount (Low → High)</option>

          <option value="amountDesc">Amount (High → Low)</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Date</th>
              <th className="border p-2">Module</th>
              <th className="border p-2">Type</th>
              <th className="border p-2">Category</th>
              <th className="border p-2">From</th>
              <th className="border p-2">To</th>
              <th className="border p-2">Amount</th>
              <th className="border p-2">Remarks</th>

              <th className="border p-2">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((transaction) => (
              <tr key={transaction.id}>
                <td className="border p-2">{transaction.transactionDate}</td>

                <td className="border p-2">{transaction.module}</td>

                <td className="border p-2">{transaction.transactionType}</td>

                <td className="border p-2">{transaction.category}</td>

                <td className="border p-2">{transaction.fromAssetName}</td>

                <td className="border p-2">{transaction.toAssetName}</td>

                <td className="border p-2 text-right">
                  ₹{transaction.amount.toLocaleString("en-IN")}
                </td>

                <td className="border p-2"> {transaction.remarks}</td>

                <td className="border p-2">
                  <div className="flex gap-2">
                    <button
                      disabled={transaction.status === "Deleted"}
                      onClick={() => onEdit(transaction)}
                      className="rounded bg-yellow-500 px-3 py-1 text-white"
                    >
                      Edit
                    </button>

                    <button
                      disabled={transaction.status === "Deleted"}
                      onClick={() => onDelete(transaction.id)}
                      className="rounded bg-red-600 px-3 py-1 text-white"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
