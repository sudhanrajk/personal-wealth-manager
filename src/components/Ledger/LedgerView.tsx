"use client";

import { useMemo, useState } from "react";
import { LedgerEntry } from "../../types/ledger";

type Props = {
  ledger: LedgerEntry[];
};

type SortKey =
  | "entryDate"
  | "assetName"
  | "narration"
  | "debit"
  | "credit"
  | "balance"
  | "status"
  | "updatedAt";

type SortDirection = "asc" | "desc";

function getCurrentMonth() {
  return new Date().toISOString().slice(0, 7);
}

function formatDateTime(value: string) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function LedgerView({ ledger }: Props) {
  const [monthFilter, setMonthFilter] = useState(getCurrentMonth());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [assetFilter, setAssetFilter] = useState("All");
  const [sortKey, setSortKey] = useState<SortKey>("entryDate");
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

  const monthFilteredLedger = useMemo(() => {
    return ledger.filter((entry) => {
      if (!monthFilter) {
        return true;
      }

      return entry.entryDate.startsWith(monthFilter);
    });
  }, [ledger, monthFilter]);

  const assetNames = useMemo(() => {
    return [
      ...new Set(
        monthFilteredLedger
          .map((entry) => entry.assetName)
          .filter((name) => name.trim() !== ""),
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [monthFilteredLedger]);

  const filteredLedger = useMemo(() => {
    const filtered = monthFilteredLedger.filter((entry) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        entry.assetName.toLowerCase().includes(searchText) ||
        entry.assetGroup.toLowerCase().includes(searchText) ||
        entry.assetType.toLowerCase().includes(searchText) ||
        entry.narration.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || entry.status === statusFilter;

      const matchesAsset =
        assetFilter === "All" || entry.assetName === assetFilter;

      return matchesSearch && matchesStatus && matchesAsset;
    });

    return [...filtered].sort((a, b) => {
      let compareValue = 0;

      if (
        sortKey === "debit" ||
        sortKey === "credit" ||
        sortKey === "balance"
      ) {
        compareValue = a[sortKey] - b[sortKey];
      } else {
        compareValue = String(a[sortKey] ?? "").localeCompare(
          String(b[sortKey] ?? ""),
        );
      }

      return sortDirection === "asc" ? compareValue : -compareValue;
    });
  }, [
    monthFilteredLedger,
    search,
    statusFilter,
    assetFilter,
    sortKey,
    sortDirection,
  ]);

  const activeFilteredLedger = filteredLedger.filter(
    (entry) => entry.status !== "Deleted",
  );

  const totalDebit = activeFilteredLedger.reduce(
    (sum, entry) => sum + entry.debit,
    0,
  );

  const totalCredit = activeFilteredLedger.reduce(
    (sum, entry) => sum + entry.credit,
    0,
  );

  return (
    <div className="mt-6">
      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <div className="flex w-full flex-wrap items-end justify-end gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600">
              Ledger Month
            </label>

            <input
              type="month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="cursor-pointer rounded border p-2"
            />
          </div>

          <button
            onClick={() => setMonthFilter(getCurrentMonth())}
            className="cursor-pointer rounded bg-orange-600 px-4 py-2 text-sm font-semibold text-white"
          >
            This Month
          </button>

          <button
            onClick={() => setMonthFilter("")}
            className="cursor-pointer rounded bg-gray-600 px-4 py-2 text-sm font-semibold text-white"
          >
            All
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-lg border bg-white p-5 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Ledger</h2>

          <div className="flex gap-4 text-right">
            <div>
              <p className="text-sm text-gray-500">Debit</p>
              <p className="text-lg font-bold text-red-600">
                ₹{totalDebit.toLocaleString("en-IN")}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Credit</p>
              <p className="text-lg font-bold text-green-600">
                ₹{totalCredit.toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-5 flex w-full flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search ledger..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-5 rounded border p-2"
          />

          <select
            value={assetFilter}
            onChange={(e) => setAssetFilter(e.target.value)}
            className="flex-1 cursor-pointer rounded border p-2"
          >
            <option value="All">All Assets</option>

            {assetNames.map((assetName) => (
              <option key={assetName} value={assetName}>
                {assetName}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 cursor-pointer rounded border p-2"
          >
            <option value="All">All Status</option>
            <option value="Created">Created</option>
            <option value="Edited">Edited</option>
            <option value="Deleted">Deleted</option>
          </select>

          <button
            onClick={() => {
              setSearch("");
              setStatusFilter("All");
              setAssetFilter("All");
              setSortKey("entryDate");
              setSortDirection("desc");
            }}
            className="cursor-pointer rounded bg-gray-600 px-3 py-2 text-sm text-white"
          >
            Reset
          </button>
        </div>

        {filteredLedger.length === 0 ? (
          <p className="text-gray-500">No ledger entries found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-2 text-left">
                    <button
                      onClick={() => handleSort("entryDate")}
                      className="flex w-full cursor-pointer items-center justify-between font-semibold"
                    >
                      Date
                      <span>{getSortIcon("entryDate")}</span>
                    </button>
                  </th>

                  <th className="border p-2 text-left">
                    <button
                      onClick={() => handleSort("assetName")}
                      className="flex w-full cursor-pointer items-center justify-between font-semibold"
                    >
                      Asset
                      <span>{getSortIcon("assetName")}</span>
                    </button>
                  </th>

                  <th className="border p-2 text-left">
                    <button
                      onClick={() => handleSort("narration")}
                      className="flex w-full cursor-pointer items-center justify-between font-semibold"
                    >
                      Narration
                      <span>{getSortIcon("narration")}</span>
                    </button>
                  </th>

                  <th className="border p-2 text-right">
                    <button
                      onClick={() => handleSort("debit")}
                      className="flex w-full cursor-pointer items-center justify-between font-semibold"
                    >
                      Debit
                      <span>{getSortIcon("debit")}</span>
                    </button>
                  </th>

                  <th className="border p-2 text-right">
                    <button
                      onClick={() => handleSort("credit")}
                      className="flex w-full cursor-pointer items-center justify-between font-semibold"
                    >
                      Credit
                      <span>{getSortIcon("credit")}</span>
                    </button>
                  </th>

                  <th className="border p-2 text-right">
                    <button
                      onClick={() => handleSort("balance")}
                      className="flex w-full cursor-pointer items-center justify-between font-semibold"
                    >
                      Balance
                      <span>{getSortIcon("balance")}</span>
                    </button>
                  </th>

                  <th className="border p-2 text-left">
                    <button
                      onClick={() => handleSort("status")}
                      className="flex w-full cursor-pointer items-center justify-between font-semibold"
                    >
                      Status
                      <span>{getSortIcon("status")}</span>
                    </button>
                  </th>

                  <th className="border p-2 text-left">
                    <button
                      onClick={() => handleSort("updatedAt")}
                      className="flex w-full cursor-pointer items-center justify-between font-semibold"
                    >
                      Last Updated
                      <span>{getSortIcon("updatedAt")}</span>
                    </button>
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredLedger.map((entry) => (
                  <tr
                    key={entry.id}
                    className={
                      entry.status === "Edited"
                        ? "bg-green-50"
                        : entry.status === "Deleted"
                          ? "bg-red-50 text-red-700"
                          : ""
                    }
                  >
                    <td className="border p-2">{entry.entryDate}</td>

                    <td className="border p-2">
                      <div className="font-semibold">{entry.assetName}</div>

                      <div className="text-xs text-gray-500">
                        {entry.assetGroup} / {entry.assetType}
                      </div>
                    </td>

                    <td className="border p-2">{entry.narration}</td>

                    <td className="border p-2 text-right text-red-600">
                      {entry.debit > 0
                        ? `₹${entry.debit.toLocaleString("en-IN")}`
                        : ""}
                    </td>

                    <td className="border p-2 text-right text-green-600">
                      {entry.credit > 0
                        ? `₹${entry.credit.toLocaleString("en-IN")}`
                        : ""}
                    </td>

                    <td className="border p-2 text-right font-semibold">
                      {entry.status === "Deleted"
                        ? "-"
                        : `₹${entry.balance.toLocaleString("en-IN")}`}
                    </td>

                    <td
                      className={`border p-2 font-semibold ${
                        entry.status === "Edited"
                          ? "text-green-700"
                          : entry.status === "Deleted"
                            ? "text-red-700"
                            : ""
                      }`}
                    >
                      {entry.status}
                    </td>

                    <td className="border p-2 text-sm text-gray-600">
                      {formatDateTime(entry.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
