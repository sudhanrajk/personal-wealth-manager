"use client";

import {
  useMemo,
  useState,
} from "react";

import { Asset } from "../../types/asset";
import { ASSET_GROUPS } from "../../constants/asset";

type AssetTableProps = {
  assets: Asset[];
  onEdit: (asset: Asset) => void;
  onDelete: (id: string) => void;
};

type SortKey =
  | "assetName"
  | "assetGroup"
  | "assetType"
  | "currentValue"
  | "status";

type SortDirection =
  | "asc"
  | "desc";

export default function AssetTable({
  assets,
  onEdit,
  onDelete,
}: AssetTableProps) {
  const [search, setSearch] =
    useState("");

  const [
    groupFilter,
    setGroupFilter,
  ] = useState("All");

  const [sortKey, setSortKey] =
    useState<SortKey>("assetName");

  const [
    sortDirection,
    setSortDirection,
  ] = useState<SortDirection>("asc");

  function handleSort(
    key: SortKey,
  ) {
    if (sortKey === key) {
      setSortDirection(
        sortDirection === "asc"
          ? "desc"
          : "asc",
      );

      return;
    }

    setSortKey(key);
    setSortDirection("asc");
  }

  function getSortIcon(
    key: SortKey,
  ) {
    if (sortKey !== key) {
      return "↕";
    }

    return sortDirection === "asc"
      ? "↑"
      : "↓";
  }

  const filteredAssets =
    useMemo(() => {
      const filtered =
        assets.filter((asset) => {
          const matchesSearch =
            asset.assetName
              .toLowerCase()
              .includes(
                search.toLowerCase(),
              );

          const matchesGroup =
            groupFilter === "All" ||
            asset.assetGroup ===
              groupFilter;

          return (
            matchesSearch &&
            matchesGroup
          );
        });

      return [...filtered].sort(
        (a, b) => {
          let compareValue = 0;

          if (
            sortKey ===
            "currentValue"
          ) {
            compareValue =
              (a.currentValue ?? 0) -
              (b.currentValue ?? 0);
          } else {
            compareValue = String(
              a[sortKey],
            ).localeCompare(
              String(b[sortKey]),
            );
          }

          return sortDirection ===
            "asc"
            ? compareValue
            : -compareValue;
        },
      );
    }, [
      assets,
      search,
      groupFilter,
      sortKey,
      sortDirection,
    ]);

  return (
    <div className="mt-6 rounded-lg border bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-2xl font-bold">
          Assets
        </h2>

        <span className="text-sm text-gray-500">
          {filteredAssets.length} Assets
        </span>
      </div>

      <div className="mb-5 flex w-full flex-wrap gap-3">
        <input
          type="text"
          placeholder="Search Asset..."
          value={search}
          onChange={(event) =>
            setSearch(
              event.target.value,
            )
          }
          className="flex-5 rounded border p-2"
        />

        <select
          value={groupFilter}
          onChange={(event) =>
            setGroupFilter(
              event.target.value,
            )
          }
          className="flex-1 cursor-pointer rounded border p-2"
        >
          <option value="All">
            All Groups
          </option>

          {ASSET_GROUPS.map(
            (group) => (
              <option
                key={group}
                value={group}
              >
                {group}
              </option>
            ),
          )}
        </select>

        <button
          type="button"
          onClick={() => {
            setSearch("");
            setGroupFilter("All");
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
                  type="button"
                  onClick={() =>
                    handleSort(
                      "assetName",
                    )
                  }
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Asset Name

                  <span>
                    {getSortIcon(
                      "assetName",
                    )}
                  </span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  type="button"
                  onClick={() =>
                    handleSort(
                      "assetGroup",
                    )
                  }
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Group

                  <span>
                    {getSortIcon(
                      "assetGroup",
                    )}
                  </span>
                </button>
              </th>

              <th className="border p-2 text-left">
                <button
                  type="button"
                  onClick={() =>
                    handleSort(
                      "assetType",
                    )
                  }
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Type

                  <span>
                    {getSortIcon(
                      "assetType",
                    )}
                  </span>
                </button>
              </th>


              <th className="border p-2 text-right">
                <button
                  type="button"
                  onClick={() =>
                    handleSort(
                      "currentValue",
                    )
                  }
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Current Value

                  <span>
                    {getSortIcon(
                      "currentValue",
                    )}
                  </span>
                </button>
              </th>

              <th className="border p-2 text-center">
                <button
                  type="button"
                  onClick={() =>
                    handleSort("status")
                  }
                  className="flex w-full cursor-pointer items-center justify-between font-semibold"
                >
                  Status

                  <span>
                    {getSortIcon(
                      "status",
                    )}
                  </span>
                </button>
              </th>

              <th className="border p-2 text-center">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredAssets.length ===
            0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="border p-6 text-center text-gray-500"
                >
                  No assets available.
                </td>
              </tr>
            ) : (
              filteredAssets.map(
                (asset) => {
                  const isNegative =
                    asset.currentValue < 0;

                  return (
                    <tr
                      key={asset.id}
                      className="border-b hover:bg-gray-50"
                    >
                      <td className="border p-2">
                        {
                          asset.assetName
                        }
                      </td>

                      <td className="border p-2">
                        {
                          asset.assetGroup
                        }
                      </td>

                      <td className="border p-2">
                        {
                          asset.assetType
                        }
                      </td>


                      <td
                        className={`border p-2 text-right ${
                          isNegative
                            ? "font-bold text-red-700"
                            : ""
                        }`}
                      >
                        ₹
                        {(
                          asset.currentValue ??
                          0
                        ).toLocaleString(
                          "en-IN",
                        )}
                      </td>

                      <td className="border p-2 text-center">
                        {asset.status}
                      </td>

                      <td className="border p-2 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            onEdit(asset)
                          }
                          className="mr-2 cursor-pointer rounded-md bg-purple-600 px-3 py-1 text-sm text-white shadow transition hover:bg-purple-700"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onDelete(
                              asset.id,
                            )
                          }
                          className="cursor-pointer rounded-md bg-red-600 px-3 py-1 text-sm text-white shadow transition hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                },
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
