"use client";

import { useMemo, useState } from "react";
import { getSecondaryButtonClass } from "../../constants/theme";
import { DueItem } from "../../types/due";
import { calculateDueAmount, getDueAlert } from "../../utils/dueCalculations";

type Props = {
  dueItems: DueItem[];
  onEdit: (dueItem: DueItem) => void;
  onDelete: (id: string) => void;
  onSettle: (dueItem: DueItem) => void;
};

type SortKey =
  | "dueType"
  | "module"
  | "linked"
  | "partyName"
  | "title"
  | "amount"
  | "frequency"
  | "nextDue"
  | "alert"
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

function getLinkedName(dueItem: DueItem) {
  if (dueItem.module === "Liability") {
    return dueItem.linkedLiabilityName || "-";
  }

  return dueItem.linkedAssetName || "-";
}

export default function DueTable({
  dueItems,
  onEdit,
  onDelete,
  onSettle,
}: Props) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortKey, setSortKey] = useState<SortKey>("nextDue");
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

  const filteredDueItems = useMemo(() => {
    const filtered = dueItems.filter((dueItem) => {
      if (dueItem.status !== "Active") {
        return false;
      }

      const alert = getDueAlert(dueItem);
      const searchText = search.toLowerCase();

      const linkedName = getLinkedName(dueItem).toLowerCase();

      const matchesSearch =
        dueItem.title.toLowerCase().includes(searchText) ||
        dueItem.partyName.toLowerCase().includes(searchText) ||
        dueItem.module.toLowerCase().includes(searchText) ||
        linkedName.includes(searchText);

      const matchesType =
        typeFilter === "All" || dueItem.dueType === typeFilter;

      const matchesStatus =
        statusFilter === "All" ||
        dueItem.status === statusFilter ||
        alert.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      const alertA = getDueAlert(a);
      const alertB = getDueAlert(b);

      let compareValue = 0;

      if (sortKey === "amount") {
        compareValue = calculateDueAmount(a) - calculateDueAmount(b);
      } else if (sortKey === "nextDue") {
        compareValue = alertA.dueDate.localeCompare(alertB.dueDate);
      } else if (sortKey === "alert") {
        compareValue = alertA.status.localeCompare(alertB.status);
      } else if (sortKey === "linked") {
        compareValue = getLinkedName(a).localeCompare(getLinkedName(b));
      } else {
        compareValue = String(a[sortKey] ?? "").localeCompare(
          String(b[sortKey] ?? ""),
        );
      }

      return sortDirection === "asc" ? compareValue : -compareValue;
    });
  }, [dueItems, search, typeFilter, statusFilter, sortKey, sortDirection]);

  return (
    <div className="mt-6 rounded-lg border bg-white p-6 shadow-sm">
      <h2 className="mb-6 text-2xl font-bold">Dues / Reminders</h2>

      <div className="mb-5 flex w-full flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search dues..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-5 rounded border p-2"
        />

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="flex-1 cursor-pointer rounded border p-2"
        >
          <option value="All">All Types</option>
          <option value="Receivable">Receivable</option>
          <option value="Payable">Payable</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="flex-1 cursor-pointer rounded border p-2"
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Due Today">Due Today</option>
          <option value="Upcoming">Upcoming</option>
          <option value="Overdue">Overdue</option>
        </select>

        <button
          onClick={() => {
            setSearch("");
            setTypeFilter("All");
            setStatusFilter("All");
            setSortKey("nextDue");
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
                  onClick={() => handleSort("dueType")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Type
                  <span>{getSortIcon("dueType")}</span>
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
                  onClick={() => handleSort("linked")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Linked
                  <span>{getSortIcon("linked")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("partyName")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Party
                  <span>{getSortIcon("partyName")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("title")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Title
                  <span>{getSortIcon("title")}</span>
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
                  onClick={() => handleSort("frequency")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Frequency
                  <span>{getSortIcon("frequency")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("nextDue")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Due Date
                  <span>{getSortIcon("nextDue")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("alert")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Alert
                  <span>{getSortIcon("alert")}</span>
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

              <th className="border p-2 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredDueItems.length === 0 ? (
              <tr>
                <td
                  colSpan={11}
                  className="border p-4 text-center text-gray-500"
                >
                  No active dues found.
                </td>
              </tr>
            ) : (
              filteredDueItems.map((dueItem) => {
                const alert = getDueAlert(dueItem);
                const amount = calculateDueAmount(dueItem);

                return (
                  <tr
                    key={dueItem.id}
                    className={
                      alert.status === "Overdue"
                        ? "bg-red-50"
                        : alert.status === "Due Today"
                          ? "bg-orange-50"
                          : alert.status === "Upcoming"
                            ? "bg-yellow-50"
                            : ""
                    }
                  >
                    <td
                      className={`border p-2 font-semibold ${
                        dueItem.dueType === "Receivable"
                          ? "text-green-700"
                          : "text-red-700"
                      }`}
                    >
                      {dueItem.dueType}
                    </td>

                    <td className="border p-2">{dueItem.module}</td>

                    <td className="border p-2">
                      {getLinkedName(dueItem)}
                    </td>

                    <td className="border p-2">
                      {dueItem.partyName || "-"}
                    </td>

                    <td className="border p-2">{dueItem.title}</td>

                    <td className="border p-2 text-right">
                      ₹{amount.toLocaleString("en-IN")}
                    </td>

                    <td className="border p-2">{dueItem.frequency}</td>

                    <td className="border p-2">
                      {formatDate(alert.dueDate)}
                    </td>

                    <td className="border p-2 font-semibold">
                      {alert.status}
                    </td>

                    <td className="border p-2">{dueItem.status}</td>

                    <td className="border p-2 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => onSettle(dueItem)}
                          className="cursor-pointer rounded bg-green-600 px-3 py-1 text-white"
                        >
                          Record Payment
                        </button>

                        <button
                          onClick={() => onEdit(dueItem)}
                          className={getSecondaryButtonClass("dues")}
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => onDelete(dueItem.id)}
                          className={getSecondaryButtonClass("delete")}
                        >
                          Close
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}