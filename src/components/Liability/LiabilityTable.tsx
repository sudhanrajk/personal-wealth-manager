"use client";

import { useMemo, useState } from "react";
import { getSecondaryButtonClass } from "../../constants/theme";
import { Liability } from "../../types/liability";
import { LIABILITY_GROUPS, LIABILITY_TYPES } from "../../constants/liability";

type Props = {
  liabilities: Liability[];
  onEdit: (liability: Liability) => void;
  onDelete: (id: string) => void;
};

type SortKey =
  | "liabilityName"
  | "liabilityGroup"
  | "liabilityType"
  | "lenderName"
  | "currentBalance"
  | "emiAmount"
  | "dueDate"
  | "status";

type SortDirection = "asc" | "desc";

function formatDate(value: string) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleDateString("en-IN", {
    dateStyle: "medium",
  });
}

export default function LiabilityTable({
  liabilities,
  onEdit,
  onDelete,
}: Props) {
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortKey, setSortKey] = useState<SortKey>("liabilityName");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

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

  const filteredLiabilities = useMemo(() => {
    const filtered = liabilities.filter((liability) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        liability.liabilityName.toLowerCase().includes(searchText) ||
        liability.lenderName.toLowerCase().includes(searchText) ||
        liability.liabilityType.toLowerCase().includes(searchText) ||
        liability.remarks.toLowerCase().includes(searchText);

      const matchesGroup =
        groupFilter === "All" || liability.liabilityGroup === groupFilter;

      const matchesType =
        typeFilter === "All" || liability.liabilityType === typeFilter;

      return matchesSearch && matchesGroup && matchesType;
    });

    return [...filtered].sort((a, b) => {
      let compareValue = 0;

      if (sortKey === "currentBalance" || sortKey === "emiAmount") {
        compareValue = Number(a[sortKey] ?? 0) - Number(b[sortKey] ?? 0);
      } else {
        compareValue = String(a[sortKey] ?? "").localeCompare(
          String(b[sortKey] ?? ""),
        );
      }

      return sortDirection === "asc" ? compareValue : -compareValue;
    });
  }, [liabilities, search, groupFilter, typeFilter, sortKey, sortDirection]);

  return (
    <div className="mt-6 rounded-lg border bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Liabilities</h2>

        <span className="text-sm text-gray-500">
          {filteredLiabilities.length} Liabilities
        </span>
      </div>

      <div className="mb-5 flex w-full flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search Liability..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-5 rounded border p-2"
        />

        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          className="flex-1 cursor-pointer rounded border p-2"
        >
          <option value="All">All Groups</option>

          {LIABILITY_GROUPS.map((group) => (
            <option key={group}>{group}</option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="flex-1 cursor-pointer rounded border p-2"
        >
          <option value="All">All Types</option>

          {LIABILITY_TYPES.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>

        <button
          onClick={() => {
            setSearch("");
            setGroupFilter("All");
            setTypeFilter("All");
            setSortKey("liabilityName");
            setSortDirection("asc");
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
                  onClick={() => handleSort("liabilityName")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Liability
                  <span>{getSortIcon("liabilityName")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("liabilityGroup")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Group
                  <span>{getSortIcon("liabilityGroup")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("liabilityType")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Type
                  <span>{getSortIcon("liabilityType")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("lenderName")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Lender
                  <span>{getSortIcon("lenderName")}</span>
                </button>
              </th>

              <th className="border p-2 text-right">
                <button
                  onClick={() => handleSort("currentBalance")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Current Balance
                  <span>{getSortIcon("currentBalance")}</span>
                </button>
              </th>

              <th className="border p-2 text-right">
                <button
                  onClick={() => handleSort("emiAmount")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  EMI / Due
                  <span>{getSortIcon("emiAmount")}</span>
                </button>
              </th>

              <th className="border p-2 text-center">
                <button
                  onClick={() => handleSort("dueDate")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Due Date
                  <span>{getSortIcon("dueDate")}</span>
                </button>
              </th>

              <th className="border p-2 text-center">
                <button
                  onClick={() => handleSort("status")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Status
                  <span>{getSortIcon("status")}</span>
                </button>
              </th>

              <th className="border p-2 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredLiabilities.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="border p-6 text-center text-gray-500"
                >
                  No liabilities available.
                </td>
              </tr>
            ) : (
              filteredLiabilities.map((liability) => (
                <tr key={liability.id} className="border-b hover:bg-gray-50">
                  <td className="border p-2">{liability.liabilityName}</td>

                  <td className="border p-2">{liability.liabilityGroup}</td>

                  <td className="border p-2">{liability.liabilityType}</td>

                  <td className="border p-2">{liability.lenderName || "-"}</td>

                  <td className="border p-2 text-right">
                    ₹{liability.currentBalance.toLocaleString("en-IN")}
                  </td>

                  <td className="border p-2 text-right">
                    ₹{liability.emiAmount.toLocaleString("en-IN")}
                  </td>

                  <td className="border p-2 text-center">
                    {formatDate(liability.dueDate)}
                  </td>

                  <td className="border p-2 text-center">{liability.status}</td>

                  <td className="border p-2 text-center">
                    <div className="flex justify-center gap-3">
                      <button
                        disabled={liability.status === "Closed"}
                        onClick={() => onEdit(liability)}
                        className={getSecondaryButtonClass("liabilities")}
                      >
                        Edit
                      </button>

                      <button
                        disabled={liability.status === "Closed"}
                        onClick={() => onDelete(liability.id)}
                        className={getSecondaryButtonClass("delete")}
                      >
                        Close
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
