"use client";

import { useMemo, useState } from "react";
import { Asset } from "../../types/asset";
import { ASSET_GROUPS } from "../../constants/asset";

type AssetTableProps = {
  assets: Asset[];
  onEdit: (asset: Asset) => void;
  onDelete: (id: string) => void;
};

export default function AssetTable({
  assets,
  onEdit,
  onDelete,
}: AssetTableProps) {
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("All");
  const [sortBy, setSortBy] = useState("assetName");

  const filteredAssets = useMemo(() => {
    const filtered = assets.filter((asset) => {
      const matchesSearch = asset.assetName
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesGroup =
        groupFilter === "All" || asset.assetGroup === groupFilter;

      return matchesSearch && matchesGroup;
    });

    switch (sortBy) {
      case "assetGroup":
        filtered.sort((a, b) => a.assetGroup.localeCompare(b.assetGroup));
        break;

      case "assetType":
        filtered.sort((a, b) => a.assetType.localeCompare(b.assetType));
        break;

      case "currentValueAsc":
        filtered.sort((a, b) => a.currentValue - b.currentValue);
        break;

      case "currentValueDesc":
        filtered.sort((a, b) => b.currentValue - a.currentValue);
        break;

      default:
        filtered.sort((a, b) => a.assetName.localeCompare(b.assetName));
    }

    return filtered;
  }, [assets, search, groupFilter, sortBy]);

  return (
    <div className="mt-6 rounded-lg border bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Assets</h2>

        <span className="text-sm text-gray-500">
          {filteredAssets.length} Assets
        </span>
      </div>

      {/* Toolbar */}

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <input
          type="text"
          placeholder="Search Asset..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded border p-2"
        />

        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          className="rounded border p-2"
        >
          <option value="All">All Groups</option>

          {ASSET_GROUPS.map((group) => (
            <option key={group} value={group}>
              {group}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded border p-2"
        >
          <option value="assetName">Sort by Name</option>

          <option value="assetGroup">Sort by Group</option>

          <option value="assetType">Sort by Type</option>

          <option value="currentValueAsc">Current Value (Low → High)</option>

          <option value="currentValueDesc">Current Value (High → Low)</option>
        </select>
      </div>

      {/* Table */}

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="border-b bg-gray-100">
              <th className="p-3 text-left">Asset Name</th>

              <th className="p-3 text-left">Group</th>

              <th className="p-3 text-left">Type</th>

              <th className="p-3 text-right">Current Value</th>

              <th className="p-3 text-center">Status</th>

              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredAssets.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-gray-500">
                  No assets available.
                </td>
              </tr>
            ) : (
              filteredAssets.map((asset) => (
                <tr key={asset.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{asset.assetName}</td>

                  <td className="p-3">{asset.assetGroup}</td>

                  <td className="p-3">{asset.assetType}</td>

                  <td className="p-3 text-right">
                    ₹ {(asset.currentValue ?? 0).toLocaleString("en-IN")}
                  </td>

                  <td className="p-3 text-center">{asset.status}</td>

                  <td className="p-3 text-center">
                    <button
                      onClick={() => onEdit(asset)}
                      className="mr-2 rounded-md bg-purple-600 px-3 py-1 text-sm text-white shadow transition hover:bg-purple-700"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => onDelete(asset.id)}
                      className="rounded-md bg-red-600 px-3 py-1 text-sm text-white shadow transition hover:bg-red-700"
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
