/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import { useCallback, useEffect, useState } from "react";

import type { Asset } from "@/types/asset";
import { DEFAULT_ASSET } from "@/constants/asset";

import AssetEntry from "@/components/Asset/AssetEntry";
import AssetSummary from "@/components/Asset/AssetSummary";
import AssetTable from "@/components/Asset/AssetTable";

import {
  closeAssetInSupabase,
  getAssetsFromSupabase,
  saveAssetToSupabase,
} from "@/data/supabase/assetRepository";

function createEmptyAsset(): Asset {
  return {
    ...DEFAULT_ASSET,
    openingDate: new Date().toISOString().slice(0, 10),
  };
}

export default function SupabaseAssetsTestPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [asset, setAsset] = useState<Asset>(createEmptyAsset());

  const [showAssetEntry, setShowAssetEntry] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [message, setMessage] = useState("");

  const loadAssets = useCallback(async () => {
    setIsLoading(true);

    try {
      const result = await getAssetsFromSupabase();

      setAssets(result);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to load assets.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  async function handleSaveAsset() {
    if (isSaving) {
      return;
    }

    const operation = asset.id ? "updated" : "created";

    setIsSaving(true);
    setMessage("");

    try {
      await saveAssetToSupabase(asset);

      await loadAssets();

      setAsset(createEmptyAsset());
      setShowAssetEntry(false);

      setMessage(`Asset ${operation} successfully in Supabase.`);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to save the asset.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleEditAsset(assetToEdit: Asset) {
    setAsset(assetToEdit);
    setShowAssetEntry(true);
    setMessage("");
  }

  async function handleCloseAsset(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to close this asset?",
    );

    if (!confirmed) {
      return;
    }

    setMessage("");

    try {
      await closeAssetInSupabase(id);

      await loadAssets();

      setMessage("Asset closed successfully in Supabase.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to close the asset.",
      );
    }
  }

  function handleClearAsset() {
    setAsset(createEmptyAsset());
    setShowAssetEntry(false);
    setMessage("");
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 rounded-lg border bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-purple-700">
            PWM V2 Supabase Assets Test
          </h1>

          <p className="mt-2 text-gray-600">
            This page reads and writes Assets directly from Supabase. The main
            PWM V1 page is not changed yet.
          </p>
        </div>

        {message && (
          <div className="mb-4 rounded-lg border bg-white p-4">{message}</div>
        )}

        {isLoading ? (
          <div className="rounded-lg border bg-white p-6">
            Loading Assets from Supabase...
          </div>
        ) : (
          <>
            <AssetSummary assets={assets} />

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setAsset(createEmptyAsset());
                  setShowAssetEntry(true);
                  setMessage("");
                }}
                className="cursor-pointer rounded-md bg-purple-600 px-5 py-2 font-semibold text-white shadow transition hover:bg-purple-700"
              >
                + Add Supabase Asset
              </button>
            </div>

            {showAssetEntry && (
              <div className="mt-4">
                <AssetEntry
                  asset={asset}
                  setAsset={setAsset}
                  onSave={() => {
                    void handleSaveAsset();
                  }}
                  onClear={handleClearAsset}
                />

                {isSaving && (
                  <p className="mt-2 text-sm text-gray-600">
                    Saving Asset to Supabase...
                  </p>
                )}
              </div>
            )}

            <AssetTable
              assets={assets}
              onEdit={handleEditAsset}
              onDelete={(id) => {
                void handleCloseAsset(id);
              }}
            />
          </>
        )}
      </div>
    </main>
  );
}
