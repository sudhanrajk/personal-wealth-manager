"use client";

import { Asset } from "../../types/asset";
import { ASSET_TYPES } from "../../constants/asset";

import NegativeBalanceControl from "../Asset/NegativeBalanceControl";

type BusinessEntryProps = {
  asset: Asset;

  setAsset: React.Dispatch<
    React.SetStateAction<Asset>
  >;

  onSave: () => void;
  onClear: () => void;
};

export default function BusinessEntry({
  asset,
  setAsset,
  onSave,
  onClear,
}: BusinessEntryProps) {
  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <h2 className="mb-6 text-2xl font-bold">
        Business Entry
      </h2>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">
            Business Name
          </label>

          <input
            className="w-full rounded border p-2"
            value={asset.assetName}
            maxLength={100}
            onChange={(event) =>
              setAsset({
                ...asset,
                assetGroup:
                  "Business",
                assetName:
                  event.target.value,
              })
            }
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Business Type
          </label>

          <select
            className="w-full rounded border p-2"
            value={asset.assetType}
            disabled={asset.id !== ""}
            onChange={(event) =>
              setAsset({
                ...asset,
                assetGroup:
                  "Business",
                assetType:
                  event.target.value,
              })
            }
          >
            {ASSET_TYPES.Business.map(
              (type) => (
                <option
                  key={type}
                  value={type}
                >
                  {type}
                </option>
              ),
            )}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Opening Value
          </label>

          <input
            type="number"
            className="w-full rounded border p-2"
            disabled={asset.id !== ""}
            value={asset.openingValue}
            onChange={(event) => {
              const value = Number(
                event.target.value,
              );

              setAsset({
                ...asset,

                assetGroup:
                  "Business",

                openingValue: value,

                currentValue: asset.id
                  ? asset.currentValue
                  : value,
              });
            }}
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Opening Date
          </label>

          <input
            type="date"
            className="w-full rounded border p-2"
            disabled={asset.id !== ""}
            value={asset.openingDate}
            onChange={(event) =>
              setAsset({
                ...asset,

                assetGroup:
                  "Business",

                openingDate:
                  event.target.value,
              })
            }
          />
        </div>

        <div className="md:col-span-2">
          <NegativeBalanceControl
            checked={
              asset.allowNegativeBalance
            }
            onChange={(checked) =>
              setAsset({
                ...asset,

                assetGroup:
                  "Business",

                allowNegativeBalance:
                  checked,
              })
            }
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="mb-1 block text-sm font-medium">
          Remarks
        </label>

        <textarea
          rows={3}
          maxLength={500}
          className="w-full rounded border p-2"
          value={asset.remarks}
          onChange={(event) =>
            setAsset({
              ...asset,

              assetGroup:
                "Business",

              remarks:
                event.target.value,
            })
          }
        />
      </div>

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={onSave}
          className="cursor-pointer rounded-md bg-green-600 px-5 py-2 font-semibold text-white hover:bg-green-700"
        >
          {asset.id
            ? "Update Business"
            : "Add Business"}
        </button>

        <button
          type="button"
          onClick={onClear}
          className="cursor-pointer rounded-md border px-5 py-2 hover:bg-gray-100"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
