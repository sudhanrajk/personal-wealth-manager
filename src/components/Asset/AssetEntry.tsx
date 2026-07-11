"use client";

import { Asset } from "../../types/asset";
import { getPrimaryButtonClass } from "../../constants/theme";
import { ASSET_GROUPS, ASSET_TYPES } from "../../constants/asset";

type AssetGroupKey = keyof typeof ASSET_TYPES;

type AssetEntryProps = {
  asset: Asset;
  setAsset: React.Dispatch<React.SetStateAction<Asset>>;
  onSave: () => void;
  onClear: () => void;
};

export default function AssetEntry({
  asset,
  setAsset,
  onSave,
  onClear,
}: AssetEntryProps) {
  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h2 className="mb-6 text-2xl font-bold">Asset Entry</h2>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Asset Name */}

        <div>
          <label className="mb-1 block text-sm font-medium">Asset Name</label>

          <input
            type="text"
            maxLength={100}
            value={asset.assetName}
            onChange={(e) =>
              setAsset({
                ...asset,
                assetName: e.target.value,
              })
            }
            className="w-full rounded border p-2"
          />
        </div>

        {/* Asset Group */}

        <div>
          <label className="mb-1 block text-sm font-medium">Asset Group</label>

          <select
            value={asset.assetGroup}
            disabled={asset.id !== ""}
            onChange={(e) => {
              const group = e.target.value as AssetGroupKey;

              setAsset({
                ...asset,
                assetGroup: group,
                assetType: ASSET_TYPES[group][0],
              });
            }}
            className="w-full rounded border p-2"
          >
            {ASSET_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>

        {/* Asset Type */}

        <div>
          <label className="mb-1 block text-sm font-medium">Asset Type</label>

          <select
            value={asset.assetType}
            disabled={asset.id !== ""}
            onChange={(e) =>
              setAsset({
                ...asset,
                assetType: e.target.value,
              })
            }
            className="w-full rounded border p-2"
          >
            {ASSET_TYPES[asset.assetGroup as AssetGroupKey].map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Opening Value */}

        <div>
          <label className="mb-1 block text-sm font-medium">
            Opening Value
          </label>

          <input
            type="number"
            disabled={asset.id !== ""}
            value={asset.openingValue}
            onChange={(e) => {
              const value = Number(e.target.value);
              setAsset({
                ...asset,
                openingValue: Number(e.target.value),
                currentValue: asset.id ? asset.currentValue : value,
              });
            }}
            className="w-full rounded border p-2"
          />
        </div>

        {/* Opening Date */}

        <div>
          <label className="mb-1 block text-sm font-medium">Opening Date</label>

          <input
            type="date"
            disabled={asset.id !== ""}
            value={asset.openingDate}
            onChange={(e) =>
              setAsset({
                ...asset,
                openingDate: e.target.value,
              })
            }
            className="w-full rounded border p-2"
          />
        </div>
      </div>

      {/* Notes */}

      <div className="mt-4">
        <label className="mb-1 block text-sm font-medium">Notes</label>

        <textarea
          maxLength={500}
          rows={4}
          value={asset.remarks}
          onChange={(e) =>
            setAsset({
              ...asset,
              remarks: e.target.value,
            })
          }
          className="w-full rounded border p-2"
        />
      </div>

      {/* Buttons */}

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={onSave}
          className={getPrimaryButtonClass("assets")}
        >
          {asset.id ? "Update Asset" : "Add Asset"}
        </button>

        <button
          type="button"
          onClick={onClear}
          className="cursor-pointer rounded-md border border-gray-300 px-5 py-2 font-semibold text-gray-700 shadow transition hover:bg-gray-100"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
