/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type { Asset } from "../../types/asset";
import type { DueItem } from "../../types/due";
import type { LedgerEntry } from "../../types/ledger";
import type { Liability } from "../../types/liability";
import type { Transaction } from "../../types/transaction";

import { DEFAULT_DUE } from "../../constants/due";
import { DEFAULT_TRANSACTION } from "../../constants/transaction";

import DueEntry from "../../components/Dues/DueEntry";
import DueSummary from "../../components/Dues/DueSummary";
import DueTable from "../../components/Dues/DueTable";
import DueSettlementEntry, {
  type DueSettlementData,
} from "../../components/Dues/DueSettlementEntry";

import TransactionSummary from "../../components/Transaction/TransactionSummary";
import LedgerView from "../../components/Ledger/LedgerView";

import {
  getFollowingDueDate,
} from "../../utils/dueCalculations";

import {
  getAssetsFromSupabase,
} from "../../data/supabase/assetRepository";

import {
  getLiabilitiesFromSupabase,
} from "../../data/supabase/liabilityRepository";

import {
  getTransactionsFromSupabase,
} from "../../data/supabase/transactionRepository";

import {
  getLedgerFromSupabase,
} from "../../data/supabase/ledgerRepository";

import {
  closeDueInSupabase,
  getDuesFromSupabase,
  saveDueToSupabase,
  settleDueInSupabase,
} from "../../data/supabase/dueRepository";

function createEmptyDue(): DueItem {
  const currentDate = new Date()
    .toISOString()
    .slice(0, 10);

  return {
    ...DEFAULT_DUE,
    dueDate: currentDate,
    startDate: currentDate,
    dueDay: new Date().getDate(),
  };
}

function formatAmount(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function SupabaseDuesTestPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [liabilities, setLiabilities] = useState<
    Liability[]
  >([]);
  const [transactions, setTransactions] = useState<
    Transaction[]
  >([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [dueItems, setDueItems] = useState<DueItem[]>([]);

  const [dueItem, setDueItem] =
    useState<DueItem>(createEmptyDue());

  const [showDueEntry, setShowDueEntry] =
    useState(false);

  const [
    selectedDueForSettlement,
    setSelectedDueForSettlement,
  ] = useState<DueItem | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  const loadAll = useCallback(async () => {
    setIsLoading(true);

    try {
      const [
        assetsData,
        liabilitiesData,
        transactionsData,
        ledgerData,
        duesData,
      ] = await Promise.all([
        getAssetsFromSupabase(),
        getLiabilitiesFromSupabase(),
        getTransactionsFromSupabase(),
        getLedgerFromSupabase(),
        getDuesFromSupabase(),
      ]);

      setAssets(assetsData);
      setLiabilities(liabilitiesData);
      setTransactions(transactionsData);
      setLedger(ledgerData);
      setDueItems(duesData);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to load Supabase Due data.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleSaveDueItem() {
    if (isSaving) {
      return;
    }

    const operation = dueItem.id
      ? "updated"
      : "created";

    setIsSaving(true);
    setMessage("");

    try {
      await saveDueToSupabase(
        dueItem,
        assets,
        liabilities,
      );

      await loadAll();

      setDueItem(createEmptyDue());
      setShowDueEntry(false);

      setMessage(
        `Due ${operation} successfully in Supabase.`,
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save the Due.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleEditDueItem(
    dueItemToEdit: DueItem,
  ) {
    setDueItem(dueItemToEdit);
    setShowDueEntry(true);
    setSelectedDueForSettlement(null);
    setMessage("");
  }

  async function handleCloseDueItem(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to close this Due?",
    );

    if (!confirmed) {
      return;
    }

    setMessage("");

    try {
      await closeDueInSupabase(id);
      await loadAll();

      setMessage(
        "Due closed successfully in Supabase.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to close the Due.",
      );
    }
  }

  function handleClearDueItem() {
    setDueItem(createEmptyDue());
    setShowDueEntry(false);
    setMessage("");
  }

  function handleStartDueSettlement(
    dueItemToSettle: DueItem,
  ) {
    setSelectedDueForSettlement(
      dueItemToSettle,
    );
    setShowDueEntry(false);
    setMessage("");
  }

  function handleCancelDueSettlement() {
    setSelectedDueForSettlement(null);
  }

  async function handleSettleDueItem(
    data: DueSettlementData,
  ) {
    if (!selectedDueForSettlement) {
      return;
    }

    const selectedLiabilityId =
      data.toLiabilityId ||
      selectedDueForSettlement.linkedLiabilityId;

    const selectedLiabilityName =
      data.toLiabilityName ||
      selectedDueForSettlement.linkedLiabilityName ||
      selectedDueForSettlement.linkedAssetName;

    const linkedLiability =
      liabilities.find(
        (liability) =>
          selectedLiabilityId
            ? liability.id ===
              selectedLiabilityId
            : liability.liabilityName ===
              selectedLiabilityName,
      );

    const isLiabilityDue =
      selectedDueForSettlement.module ===
        "Liability" ||
      Boolean(linkedLiability);

    const linkedAsset =
      assets.find(
        (asset) =>
          selectedDueForSettlement
            .linkedAssetId
            ? asset.id ===
              selectedDueForSettlement
                .linkedAssetId
            : asset.assetGroup ===
                selectedDueForSettlement
                  .module &&
              asset.assetName ===
                selectedDueForSettlement
                  .linkedAssetName,
      );

    const title =
      selectedDueForSettlement.title
        .toLowerCase();

    const isBusinessPrincipal =
      selectedDueForSettlement.module ===
        "Business" &&
      title.includes("principal");

    const isBusinessInterest =
      selectedDueForSettlement.module ===
        "Business" &&
      title.includes("interest");

    const isPersonalPayable =
      selectedDueForSettlement.module ===
        "Personal" &&
      selectedDueForSettlement.dueType ===
        "Payable";

    const isPersonalReceivable =
      selectedDueForSettlement.module ===
        "Personal" &&
      selectedDueForSettlement.dueType ===
        "Receivable";

    const settlementTransaction: Transaction =
      isLiabilityDue
        ? {
            ...DEFAULT_TRANSACTION,

            module: "Liability",

            liabilityType:
              linkedLiability
                ?.liabilityType ?? "",

            liabilityId:
              linkedLiability?.id ||
              data.toLiabilityId,

            liabilityName:
              linkedLiability
                ?.liabilityName ||
              data.toLiabilityName,

            transactionDate:
              data.paymentDate,

            transactionType:
              linkedLiability
                ?.liabilityType ===
              "Credit Card"
                ? "Credit Card Payment"
                : "EMI Payment",

            category:
              linkedLiability
                ?.liabilityType ===
              "Credit Card"
                ? "Bill Payment"
                : "Monthly EMI",

            fromAssetId:
              data.fromAssetId,

            fromAssetName:
              data.fromAssetName,

            toAssetId: "",
            toAssetName: "",

            amount: data.amount,

            principalAmount:
              data.principalAmount,

            interestAmount:
              data.interestAmount,

            remarks: data.remarks,
          }
        : isPersonalPayable
          ? {
              ...DEFAULT_TRANSACTION,

              module: "Personal",

              transactionDate:
                data.paymentDate,

              transactionType:
                "Expense",

              category:
                selectedDueForSettlement
                  .title,

              fromAssetId:
                data.fromAssetId,

              fromAssetName:
                data.fromAssetName,

              toAssetId: "",
              toAssetName: "",

              amount: data.amount,

              principalAmount: 0,
              interestAmount: 0,

              remarks: data.remarks,
            }
          : isPersonalReceivable
            ? {
                ...DEFAULT_TRANSACTION,

                module: "Personal",

                transactionDate:
                  data.paymentDate,

                transactionType:
                  "Income",

                category:
                  selectedDueForSettlement
                    .title,

                fromAssetId: "",
                fromAssetName: "",

                toAssetId:
                  data.toAssetId,

                toAssetName:
                  data.toAssetName,

                amount: data.amount,

                principalAmount: 0,
                interestAmount: 0,

                remarks:
                  data.remarks,
              }
            : isBusinessPrincipal
              ? {
                  ...DEFAULT_TRANSACTION,

                  module: "Business",

                  businessType:
                    linkedAsset
                      ?.assetType ?? "",

                  transactionDate:
                    data.paymentDate,

                  transactionType:
                    "Principal Received",

                  category:
                    "Part Payment",

                  fromAssetId:
                    data.fromAssetId ||
                    linkedAsset?.id ||
                    selectedDueForSettlement
                      .linkedAssetId,

                  fromAssetName:
                    data.fromAssetName ||
                    linkedAsset
                      ?.assetName ||
                    selectedDueForSettlement
                      .linkedAssetName,

                  toAssetId:
                    data.toAssetId,

                  toAssetName:
                    data.toAssetName,

                  amount:
                    data.amount,

                  principalAmount: 0,
                  interestAmount: 0,

                  remarks:
                    data.remarks,
                }
              : isBusinessInterest
                ? {
                    ...DEFAULT_TRANSACTION,

                    module: "Business",

                    businessType:
                      linkedAsset
                        ?.assetType ?? "",

                    transactionDate:
                      data.paymentDate,

                    transactionType:
                      "Interest Received",

                    category:
                      selectedDueForSettlement
                        .title,

                    fromAssetId: "",
                    fromAssetName: "",

                    toAssetId:
                      data.toAssetId,

                    toAssetName:
                      data.toAssetName,

                    amount:
                      data.amount,

                    principalAmount: 0,
                    interestAmount: 0,

                    remarks:
                      data.remarks,
                  }
                : {
                    ...DEFAULT_TRANSACTION,

                    module:
                      selectedDueForSettlement
                        .module,

                    businessType:
                      selectedDueForSettlement
                        .module ===
                      "Business"
                        ? (linkedAsset
                            ?.assetType ??
                          "")
                        : "",

                    investmentType:
                      selectedDueForSettlement
                        .module ===
                      "Investment"
                        ? (linkedAsset
                            ?.assetType ??
                          "")
                        : "",

                    transactionDate:
                      data.paymentDate,

                    transactionType:
                      "Due Settlement",

                    category:
                      selectedDueForSettlement
                        .dueType,

                    fromAssetId:
                      data.fromAssetId,

                    fromAssetName:
                      data.fromAssetName,

                    toAssetId:
                      data.toAssetId,

                    toAssetName:
                      data.toAssetName,

                    amount:
                      data.amount,

                    principalAmount: 0,
                    interestAmount: 0,

                    remarks:
                      data.remarks,
                  };

    const nextDueDate =
      getFollowingDueDate(
        selectedDueForSettlement,
      );

    setIsSaving(true);
    setMessage("");

    try {
      await settleDueInSupabase(
        selectedDueForSettlement,
        settlementTransaction,
        nextDueDate,
        assets,
        liabilities,
      );

      await loadAll();

      setSelectedDueForSettlement(null);

      setMessage(
        "Due settled successfully. Supabase updated the Due, Transaction, balances and Ledger atomically.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to settle the Due.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  const activeAssets = assets.filter(
    (asset) => asset.status === "Active",
  );

  const activeLiabilities = liabilities.filter(
    (liability) =>
      liability.status === "Active",
  );

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <section className="mb-6 rounded-lg border bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-orange-700">
            PWM V2 Supabase Dues Test
          </h1>

          <p className="mt-2 text-gray-600">
            This page tests Supabase Due CRUD and
            atomic settlement. The real PWM Dues tab
            continues using LocalStorage during this
            test, so your existing Dues are not removed.
          </p>
        </section>

        {message && (
          <div className="mb-4 rounded-lg border bg-white p-4">
            {message}
          </div>
        )}

        {isLoading ? (
          <div className="rounded-lg border bg-white p-6">
            Loading Dues from Supabase...
          </div>
        ) : (
          <>
            <div className="grid gap-4 lg:grid-cols-2">
              <section className="rounded-lg border bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-xl font-bold">
                  Active Asset Balances
                </h2>

                {activeAssets.length === 0 ? (
                  <p>No active Assets found.</p>
                ) : (
                  <div className="space-y-2">
                    {activeAssets.map((asset) => (
                      <div
                        key={asset.id}
                        className="flex justify-between border-b pb-2"
                      >
                        <span>{asset.assetName}</span>
                        <strong>
                          {formatAmount(
                            asset.currentValue,
                          )}
                        </strong>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-lg border bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-xl font-bold">
                  Active Liability Balances
                </h2>

                {activeLiabilities.length === 0 ? (
                  <p>No active Liabilities found.</p>
                ) : (
                  <div className="space-y-2">
                    {activeLiabilities.map(
                      (liability) => (
                        <div
                          key={liability.id}
                          className="flex justify-between border-b pb-2"
                        >
                          <span>
                            {
                              liability.liabilityName
                            }
                          </span>
                          <strong>
                            {formatAmount(
                              liability.currentBalance,
                            )}
                          </strong>
                        </div>
                      ),
                    )}
                  </div>
                )}
              </section>
            </div>

            <div className="mt-6">
              <DueSummary dueItems={dueItems} />
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setDueItem(createEmptyDue());
                  setShowDueEntry(true);
                  setSelectedDueForSettlement(
                    null,
                  );
                  setMessage("");
                }}
                className="cursor-pointer rounded-md bg-orange-600 px-5 py-2 font-semibold text-white shadow transition hover:bg-orange-700"
              >
                + Add Supabase Due
              </button>
            </div>

            {showDueEntry && (
              <div className="mt-4">
                <DueEntry
                  dueItem={dueItem}
                  setDueItem={setDueItem}
                  assets={assets}
                  liabilities={liabilities}
                  onSave={() => {
                    void handleSaveDueItem();
                  }}
                  onClear={handleClearDueItem}
                />

                {isSaving && (
                  <p className="mt-2 text-sm text-gray-600">
                    Saving Due to Supabase...
                  </p>
                )}
              </div>
            )}

            {selectedDueForSettlement && (
              <DueSettlementEntry
                dueItem={
                  selectedDueForSettlement
                }
                assets={assets}
                liabilities={liabilities}
                onSettle={(data) => {
                  void handleSettleDueItem(data);
                }}
                onCancel={
                  handleCancelDueSettlement
                }
              />
            )}

            <DueTable
              dueItems={dueItems}
              onEdit={handleEditDueItem}
              onDelete={(id) => {
                void handleCloseDueItem(id);
              }}
              onSettle={
                handleStartDueSettlement
              }
            />

            <div className="mt-8">
              <TransactionSummary
                transactions={transactions}
              />
            </div>

            <LedgerView ledger={ledger} />
          </>
        )}
      </div>
    </main>
  );
}
