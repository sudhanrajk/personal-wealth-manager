"use client";

import { useMemo, useState } from "react";
import { Asset } from "../../types/asset";
import { ASSET_TYPES } from "../../constants/asset";

type Props = {
  assets: Asset[];
  onEdit: (asset: Asset) => void;
  onDelete: (id: string) => void;
};

export default function InvestmentTable({ assets, onEdit, onDelete }: Props) {
  const investments = useMemo(
    () => assets.filter((asset) => asset.assetGroup === "Investment"),
    [assets],
  );

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("assetName");

  const filteredInvestments = useMemo(() => {
    const filtered = investments.filter((asset) => {
      const matchesSearch = asset.assetName
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesType =
        typeFilter === "All" || asset.assetType === typeFilter;

      return matchesSearch && matchesType;
    });

    switch (sortBy) {
      case "assetType":
        filtered.sort((a, b) => a.assetType.localeCompare(b.assetType));
        break;

      case "openingDate":
        filtered.sort((a, b) => a.openingDate.localeCompare(b.openingDate));
        break;

      case "currentValue":
        filtered.sort((a, b) => b.currentValue - a.currentValue);
        break;

      default:
        filtered.sort((a, b) => a.assetName.localeCompare(b.assetName));
    }

    return filtered;
  }, [investments, search, typeFilter, sortBy]);

  return (
    <div className="mt-6 rounded-lg border bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Investments</h2>

        <span className="text-sm text-gray-500">
          {filteredInvestments.length} Investments
        </span>
      </div>

      {/* Toolbar */}

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <input
          className="rounded border p-2"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="rounded border p-2"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="All">All Types</option>

          {ASSET_TYPES.Investment.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

        <select
          className="rounded border p-2"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="assetName">Sort by Name</option>

          <option value="assetType">Sort by Type</option>

          <option value="openingDate">Sort by Opening Date</option>

          <option value="currentValue">Sort by Current Value</option>
        </select>
      </div>

      {/* Table */}

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="border-b bg-gray-100">
              <th className="p-3 text-left">Investment</th>

              <th className="p-3 text-left">Type</th>

              <th className="p-3 text-right">Current Value</th>

              <th className="p-3 text-left">Opening Date</th>

              <th className="p-3 text-center">Status</th>

              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredInvestments.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-gray-500">
                  No investments found.
                </td>
              </tr>
            ) : (
              filteredInvestments.map((asset) => (
                <tr key={asset.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{asset.assetName}</td>

                  <td className="p-3">{asset.assetType}</td>

                  <td className="p-3 text-right">
                    ₹{asset.currentValue.toLocaleString("en-IN")}
                  </td>

                  <td className="p-3">{asset.openingDate}</td>

                  <td className="p-3 text-center">{asset.status}</td>

                  <td className="p-3 text-center">
                    <button
                      onClick={() => onEdit(asset)}
                      className="mr-2 rounded-md bg-teal-600 px-3 py-1 text-sm text-white hover:bg-teal-700"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => onDelete(asset.id)}
                      className="rounded-md bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
                    >
                      Delete
                    </button>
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
