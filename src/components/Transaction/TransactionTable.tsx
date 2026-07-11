"use client";

import { useMemo, useState } from "react";
import { getSecondaryButtonClass } from "../../constants/theme";
import { Transaction } from "../../types/transaction";

type Props = {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
};

type SortKey =
  | "transactionDate"
  | "module"
  | "transactionType"
  | "category"
  | "fromAssetName"
  | "toAssetName"
  | "amount"
  | "remarks";

type SortDirection = "asc" | "desc";

export default function TransactionTable({
  transactions,
  onEdit,
  onDelete,
}: Props) {
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState("All");
  const [sortKey, setSortKey] = useState<SortKey>("transactionDate");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
      return;
    }

    setSortKey(key);
    setSortDirection("asc");
  }

  function getSortIcon(key: SortKey) {
    if (sortKey !== key) {
      return "↕";
    }

    return sortDirection === "asc" ? "↑" : "↓";
  }

  const filtered = useMemo(() => {
    const data = transactions.filter((transaction) => {
      if (transaction.status === "Deleted") {
        return false;
      }

      const searchText = search.toLowerCase();

      const matchesSearch =
        transaction.transactionType.toLowerCase().includes(searchText) ||
        transaction.category.toLowerCase().includes(searchText) ||
        transaction.remarks.toLowerCase().includes(searchText) ||
        transaction.fromAssetName.toLowerCase().includes(searchText) ||
        transaction.toAssetName.toLowerCase().includes(searchText) ||
        (transaction.liabilityName ?? "").toLowerCase().includes(searchText) ||
        (transaction.liabilityType ?? "").toLowerCase().includes(searchText);

      const matchesModule =
        moduleFilter === "All" || transaction.module === moduleFilter;

      return matchesSearch && matchesModule;
    });

    return [...data].sort((a, b) => {
      let compareValue = 0;

      if (sortKey === "amount") {
        compareValue = a.amount - b.amount;
      } else {
        compareValue = String(a[sortKey] ?? "").localeCompare(
          String(b[sortKey] ?? ""),
        );
      }

      return sortDirection === "asc" ? compareValue : -compareValue;
    });
  }, [transactions, search, moduleFilter, sortKey, sortDirection]);

  const filteredTotal = filtered.reduce(
    (sum, transaction) => sum + transaction.amount,
    0,
  );

  return (
    <div className="mt-6 rounded-lg border bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Transactions</h2>

        <div className="text-right">
          <p className="text-sm text-gray-500">Filtered Total</p>
          <p className="text-xl font-bold text-blue-700">
            ₹{filteredTotal.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <div className="mb-5 flex w-full flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-5 rounded border p-2"
        />

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="flex-1 cursor-pointer rounded border p-2"
        >
          <option value="All">All Modules</option>
          <option>Personal</option>
          <option>Business</option>
          <option>Investment</option>
          <option>Liability</option>
          <option>Other</option>
        </select>

        <button
          onClick={() => {
            setSearch("");
            setModuleFilter("All");
            setSortKey("transactionDate");
            setSortDirection("desc");
          }}
          className="cursor-pointer rounded bg-gray-600 px-3 py-2 text-sm text-white"
        >
          Reset
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("transactionDate")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Date
                  <span>{getSortIcon("transactionDate")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("module")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Module
                  <span>{getSortIcon("module")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("transactionType")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Type
                  <span>{getSortIcon("transactionType")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("category")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Category
                  <span>{getSortIcon("category")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("fromAssetName")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  From
                  <span>{getSortIcon("fromAssetName")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("toAssetName")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  To
                  <span>{getSortIcon("toAssetName")}</span>
                </button>
              </th>

              <th className="border p-2 text-right">
                <button
                  onClick={() => handleSort("amount")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Amount
                  <span>{getSortIcon("amount")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("remarks")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Remarks
                  <span>{getSortIcon("remarks")}</span>
                </button>
              </th>

              <th className="border p-2 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="border p-4 text-center text-gray-500"
                >
                  No transactions found for this filter.
                </td>
              </tr>
            ) : (
              filtered.map((transaction) => (
                <tr key={transaction.id} className="border-b hover:bg-gray-50">
                  <td className="border p-2">{transaction.transactionDate}</td>

                  <td className="border p-2">{transaction.module}</td>

                  <td className="border p-2">{transaction.transactionType}</td>

                  <td className="border p-2">{transaction.category}</td>

                  <td className="border p-2">{transaction.fromAssetName}</td>

                  <td className="border p-2">{transaction.toAssetName}</td>

                  <td className="border p-2 text-right">
                    ₹{transaction.amount.toLocaleString("en-IN")}
                  </td>

                  <td className="border p-2">{transaction.remarks}</td>

                  <td className="border p-2 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => onEdit(transaction)}
                        className={getSecondaryButtonClass("transactions")}
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => onDelete(transaction.id)}
                        className={getSecondaryButtonClass("delete")}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
