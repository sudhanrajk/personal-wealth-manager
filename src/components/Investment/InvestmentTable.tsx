"use client";

import { useMemo, useState } from "react";
import { getSecondaryButtonClass } from "../../constants/theme";
import { Asset } from "../../types/asset";
import { ASSET_TYPES } from "../../constants/asset";

type Props = {
  assets: Asset[];
  onEdit: (asset: Asset) => void;
  onDelete: (id: string) => void;
};

type SortKey =
  | "assetName"
  | "assetType"
  | "openingDate"
  | "currentValue"
  | "status";

type SortDirection = "asc" | "desc";

export default function InvestmentTable({ assets, onEdit, onDelete }: Props) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortKey, setSortKey] = useState<SortKey>("assetName");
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

  const filteredInvestments = useMemo(() => {
    const filtered = assets.filter((asset) => {
      if (asset.assetGroup !== "Investment") {
        return false;
      }

      const matchesSearch =
        asset.assetName.toLowerCase().includes(search.toLowerCase()) ||
        asset.assetType.toLowerCase().includes(search.toLowerCase()) ||
        asset.remarks.toLowerCase().includes(search.toLowerCase());

      const matchesType =
        typeFilter === "All" || asset.assetType === typeFilter;

      return matchesSearch && matchesType;
    });

    return [...filtered].sort((a, b) => {
      let compareValue = 0;

      if (sortKey === "currentValue") {
        compareValue = (a.currentValue ?? 0) - (b.currentValue ?? 0);
      } else {
        compareValue = String(a[sortKey] ?? "").localeCompare(
          String(b[sortKey] ?? ""),
        );
      }

      return sortDirection === "asc" ? compareValue : -compareValue;
    });
  }, [assets, search, typeFilter, sortKey, sortDirection]);

  return (
    <div className="mt-6 rounded-lg border bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Investments</h2>

        <span className="text-sm text-gray-500">
          {filteredInvestments.length} Investments
        </span>
      </div>

      <div className="mb-5 flex w-full flex-wrap gap-3">
        <input
          className="flex-5 rounded border p-2"
          placeholder="Search Investment..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="flex-1 rounded border p-2 cursor-pointer"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="All">All Investment Types</option>

          {ASSET_TYPES.Investment.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <button
          onClick={() => {
            setSearch("");
            setTypeFilter("All");
            setSortKey("assetName");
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
                  onClick={() => handleSort("assetName")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Investment
                  <span>{getSortIcon("assetName")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("assetType")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Type
                  <span>{getSortIcon("assetType")}</span>
                </button>
              </th>

              <th className="border p-2 text-right">
                <button
                  onClick={() => handleSort("currentValue")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Current Value
                  <span>{getSortIcon("currentValue")}</span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  onClick={() => handleSort("openingDate")}
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Opening Date
                  <span>{getSortIcon("openingDate")}</span>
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
            {filteredInvestments.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="border p-6 text-center text-gray-500"
                >
                  No investments available.
                </td>
              </tr>
            ) : (
              filteredInvestments.map((asset) => (
                <tr key={asset.id} className="border-b hover:bg-gray-50">
                  <td className="border p-2">{asset.assetName}</td>

                  <td className="border p-2">{asset.assetType}</td>

                  <td className="border p-2 text-right">
                    ₹{asset.currentValue.toLocaleString("en-IN")}
                  </td>

                  <td className="border p-2">{asset.openingDate}</td>

                  <td className="border p-2 text-center">{asset.status}</td>

                  <td className="border p-2 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => onEdit(asset)}
                        className={getSecondaryButtonClass("investments")}
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => onDelete(asset.id)}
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
