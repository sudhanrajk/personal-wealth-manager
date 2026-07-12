/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import { useCallback, useEffect, useState } from "react";

import type { Liability } from "@/types/liability";
import { DEFAULT_LIABILITY } from "@/constants/liability";

import LiabilityEntry from "@/components/Liability/LiabilityEntry";
import LiabilitySummary from "@/components/Liability/LiabilitySummary";
import LiabilityTable from "@/components/Liability/LiabilityTable";

import {
  closeLiabilityInSupabase,
  getLiabilitiesFromSupabase,
  saveLiabilityToSupabase,
} from "@/data/supabase/liabilityRepository";

function createEmptyLiability(): Liability {
  const currentDate = new Date().toISOString().slice(0, 10);

  return {
    ...DEFAULT_LIABILITY,
    openingDate: currentDate,
    dueDate: currentDate,
  };
}

export default function SupabaseLiabilitiesTestPage() {
  const [liabilities, setLiabilities] = useState<Liability[]>([]);

  const [liability, setLiability] = useState<Liability>(createEmptyLiability());

  const [showEntry, setShowEntry] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadLiabilities = useCallback(async () => {
    setIsLoading(true);

    try {
      const result = await getLiabilitiesFromSupabase();

      setLiabilities(result);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to load Liabilities.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLiabilities();
  }, [loadLiabilities]);

  async function handleSaveLiability() {
    if (isSaving) {
      return;
    }

    const operation = liability.id ? "updated" : "created";

    setIsSaving(true);
    setMessage("");

    try {
      await saveLiabilityToSupabase(liability);
      await loadLiabilities();

      setLiability(createEmptyLiability());
      setShowEntry(false);

      setMessage(`Liability ${operation} successfully in Supabase.`);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save the Liability.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleEditLiability(liabilityToEdit: Liability) {
    setLiability(liabilityToEdit);
    setShowEntry(true);
    setMessage("");
  }

  async function handleCloseLiability(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to close this Liability?",
    );

    if (!confirmed) {
      return;
    }

    setMessage("");

    try {
      await closeLiabilityInSupabase(id);
      await loadLiabilities();

      setMessage("Liability closed successfully in Supabase.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to close the Liability.",
      );
    }
  }

  function handleClearLiability() {
    setLiability(createEmptyLiability());
    setShowEntry(false);
    setMessage("");
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 rounded-lg border bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-red-700">
            PWM V2 Supabase Liabilities Test
          </h1>

          <p className="mt-2 text-gray-600">
            This page reads and writes Liabilities directly from Supabase. The
            main PWM V1 page is not changed yet.
          </p>
        </div>

        {message && (
          <div className="mb-4 rounded-lg border bg-white p-4">{message}</div>
        )}

        {isLoading ? (
          <div className="rounded-lg border bg-white p-6">
            Loading Liabilities from Supabase...
          </div>
        ) : (
          <>
            <LiabilitySummary liabilities={liabilities} />

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setLiability(createEmptyLiability());
                  setShowEntry(true);
                  setMessage("");
                }}
                className="cursor-pointer rounded-md bg-red-600 px-5 py-2 font-semibold text-white shadow transition hover:bg-red-700"
              >
                + Add Supabase Liability
              </button>
            </div>

            {showEntry && (
              <div className="mt-4">
                <LiabilityEntry
                  liability={liability}
                  setLiability={setLiability}
                  onSave={() => {
                    void handleSaveLiability();
                  }}
                  onClear={handleClearLiability}
                />

                {isSaving && (
                  <p className="mt-2 text-sm text-gray-600">
                    Saving Liability to Supabase...
                  </p>
                )}
              </div>
            )}

            <LiabilityTable
              liabilities={liabilities}
              onEdit={handleEditLiability}
              onDelete={(id) => {
                void handleCloseLiability(id);
              }}
            />
          </>
        )}
      </div>
    </main>
  );
}
