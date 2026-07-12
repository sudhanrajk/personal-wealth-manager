/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type { Asset } from "@/types/asset";
import type { Liability } from "@/types/liability";
import type { LedgerEntry } from "@/types/ledger";
import type { Transaction } from "@/types/transaction";

import { DEFAULT_TRANSACTION } from "@/constants/transaction";

import TransactionEntry from "@/components/Transaction/TransactionEntry";
import TransactionSummary from "@/components/Transaction/TransactionSummary";
import TransactionTable from "@/components/Transaction/TransactionTable";
import LedgerView from "@/components/Ledger/LedgerView";

import {
  getAssetsFromSupabase,
} from "@/data/supabase/assetRepository";

import {
  getLiabilitiesFromSupabase,
} from "@/data/supabase/liabilityRepository";

import {
  getTransactionsFromSupabase,
  saveTransactionToSupabase,
  softDeleteTransactionInSupabase,
} from "@/data/supabase/transactionRepository";

import {
  getLedgerFromSupabase,
} from "@/data/supabase/ledgerRepository";

function createEmptyTransaction(): Transaction {
  return {
    ...DEFAULT_TRANSACTION,
    transactionDate: new Date()
      .toISOString()
      .slice(0, 10),
  };
}

function formatAmount(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function SupabaseTransactionsTestPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [liabilities, setLiabilities] = useState<
    Liability[]
  >([]);
  const [transactions, setTransactions] = useState<
    Transaction[]
  >([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);

  const [transaction, setTransaction] =
    useState<Transaction>(createEmptyTransaction());

  const [showEntry, setShowEntry] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [message, setMessage] = useState("");

  const loadAll = useCallback(async () => {
    setIsLoading(true);

    try {
      const [
        assetResult,
        liabilityResult,
        transactionResult,
        ledgerResult,
      ] = await Promise.all([
        getAssetsFromSupabase(),
        getLiabilitiesFromSupabase(),
        getTransactionsFromSupabase(),
        getLedgerFromSupabase(),
      ]);

      setAssets(assetResult);
      setLiabilities(liabilityResult);
      setTransactions(transactionResult);
      setLedger(ledgerResult);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load Supabase posting data.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleSaveTransaction() {
    if (isSaving) {
      return;
    }

    const operation = transaction.id
      ? "updated"
      : "created";

    setIsSaving(true);
    setMessage("");

    try {
      await saveTransactionToSupabase(
        transaction,
        assets,
        liabilities,
      );

      await loadAll();

      setTransaction(createEmptyTransaction());
      setShowEntry(false);

      setMessage(
        `Transaction ${operation} successfully. Asset balances, Liability balances and Ledger were rebuilt by Supabase.`,
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save the Transaction.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleEditTransaction(
    transactionToEdit: Transaction,
  ) {
    setTransaction(transactionToEdit);
    setShowEntry(true);
    setMessage("");
  }

  async function handleDeleteTransaction(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to soft-delete this Transaction?",
    );

    if (!confirmed) {
      return;
    }

    setMessage("");

    try {
      await softDeleteTransactionInSupabase(id);
      await loadAll();

      setTransaction(createEmptyTransaction());
      setShowEntry(false);

      setMessage(
        "Transaction soft-deleted successfully. Supabase restored the affected balances and rebuilt the Ledger.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to delete the Transaction.",
      );
    }
  }

  function handleClearTransaction() {
    setTransaction(createEmptyTransaction());
    setShowEntry(false);
    setMessage("");
  }

  const activeAssets = assets.filter(
    (asset) => asset.status === "Active",
  );

  const activeLiabilities = liabilities.filter(
    (liability) => liability.status === "Active",
  );

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <section className="mb-6 rounded-lg border bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-blue-700">
            PWM V2 Supabase Transaction Posting Test
          </h1>

          <p className="mt-2 text-gray-600">
            Transactions are saved through the atomic
            Supabase RPC. Asset balances, Liability
            balances and Ledger entries are generated
            by PostgreSQL.
          </p>
        </section>

        {message && (
          <div className="mb-4 rounded-lg border bg-white p-4">
            {message}
          </div>
        )}

        {isLoading ? (
          <div className="rounded-lg border bg-white p-6">
            Loading Supabase posting data...
          </div>
        ) : (
          <>
            <div className="grid gap-4 lg:grid-cols-2">
              <section className="rounded-lg border bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-xl font-bold">
                  Current Asset Balances
                </h2>

                {activeAssets.length === 0 ? (
                  <p className="text-gray-500">
                    No active Assets found. Create active
                    test Assets first.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="border p-2 text-left">
                            Asset
                          </th>
                          <th className="border p-2 text-left">
                            Type
                          </th>
                          <th className="border p-2 text-right">
                            Opening
                          </th>
                          <th className="border p-2 text-right">
                            Current
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {activeAssets.map((asset) => (
                          <tr key={asset.id}>
                            <td className="border p-2">
                              {asset.assetName}
                            </td>
                            <td className="border p-2">
                              {asset.assetGroup} /{" "}
                              {asset.assetType}
                            </td>
                            <td className="border p-2 text-right">
                              {formatAmount(asset.openingValue)}
                            </td>
                            <td className="border p-2 text-right font-semibold">
                              {formatAmount(asset.currentValue)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="rounded-lg border bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-xl font-bold">
                  Current Liability Balances
                </h2>

                {activeLiabilities.length === 0 ? (
                  <p className="text-gray-500">
                    No active Liabilities found. Liability
                    Transactions can be tested after creating
                    an active test Liability.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="border p-2 text-left">
                            Liability
                          </th>
                          <th className="border p-2 text-left">
                            Type
                          </th>
                          <th className="border p-2 text-right">
                            Opening
                          </th>
                          <th className="border p-2 text-right">
                            Current
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {activeLiabilities.map(
                          (liability) => (
                            <tr key={liability.id}>
                              <td className="border p-2">
                                {liability.liabilityName}
                              </td>
                              <td className="border p-2">
                                {liability.liabilityType}
                              </td>
                              <td className="border p-2 text-right">
                                {formatAmount(
                                  liability.openingBalance,
                                )}
                              </td>
                              <td className="border p-2 text-right font-semibold">
                                {formatAmount(
                                  liability.currentBalance,
                                )}
                              </td>
                            </tr>
                          ),
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>

            <div className="mt-6">
              <TransactionSummary
                transactions={transactions}
              />
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setTransaction(
                    createEmptyTransaction(),
                  );
                  setShowEntry(true);
                  setMessage("");
                }}
                className="cursor-pointer rounded-md bg-blue-600 px-5 py-2 font-semibold text-white shadow transition hover:bg-blue-700"
              >
                + Add Supabase Transaction
              </button>
            </div>

            {showEntry && (
              <div className="mt-4">
                <TransactionEntry
                  transaction={transaction}
                  setTransaction={setTransaction}
                  assets={assets}
                  liabilities={liabilities}
                  onSave={() => {
                    void handleSaveTransaction();
                  }}
                  onClear={handleClearTransaction}
                />

                {isSaving && (
                  <p className="mt-2 text-sm text-gray-600">
                    Saving Transaction and rebuilding
                    postings...
                  </p>
                )}
              </div>
            )}

            <TransactionTable
              transactions={transactions}
              onEdit={handleEditTransaction}
              onDelete={(id) => {
                void handleDeleteTransaction(id);
              }}
            />

            <LedgerView ledger={ledger} />
          </>
        )}
      </div>
    </main>
  );
}
