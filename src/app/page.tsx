"use client";

import DashboardCard from "../components/Dashboard/DashboardCard";
import { getPrimaryButtonClass, getTabClass } from "../constants/theme";
import { Asset } from "../types/asset";
import AssetEntry from "../components/Asset/AssetEntry";
import AssetSummary from "../components/Asset/AssetSummary";
import AssetTable from "../components/Asset/AssetTable";
import { DEFAULT_ASSET } from "../constants/asset";

import BusinessEntry from "../components/Business/BusinessEntry";
import BusinessSummary from "../components/Business/BusinessSummary";
import BusinessTable from "../components/Business/BusinessTable";

import InvestmentEntry from "../components/Investment/InvestmentEntry";
import InvestmentSummary from "../components/Investment/InvestmentSummary";
import InvestmentTable from "../components/Investment/InvestmentTable";

import { Transaction } from "../types/transaction";
import TransactionEntry from "../components/Transaction/TransactionEntry";
import TransactionSummary from "../components/Transaction/TransactionSummary";
import TransactionTable from "../components/Transaction/TransactionTable";
import { DEFAULT_TRANSACTION } from "../constants/transaction";

import { LedgerEntry } from "../types/ledger";
import LedgerView from "../components/Ledger/LedgerView";

import { DueItem } from "../types/due";
import { DEFAULT_DUE } from "../constants/due";
import DueEntry from "../components/Dues/DueEntry";
import DueSummary from "../components/Dues/DueSummary";
import DueTable from "../components/Dues/DueTable";
import DueAlertPanel from "../components/Dues/DueAlertPanel";
import DueSettlementEntry, {
  DueSettlementData,
} from "../components/Dues/DueSettlementEntry";
import {
  getDueAlert,
  getFollowingDueDate,
} from "../utils/dueCalculations";

import { Liability } from "../types/liability";
import { DEFAULT_LIABILITY } from "../constants/liability";
import LiabilityEntry from "../components/Liability/LiabilityEntry";
import LiabilitySummary from "../components/Liability/LiabilitySummary";
import LiabilityTable from "../components/Liability/LiabilityTable";

import ReportsView from "../components/Reports/ReportsView";
import AccountMenu from "../components/Auth/AccountMenu";
import EntryModal from "../components/Common/EntryModal";
import FeedbackDialog from "../components/Common/FeedbackDialog";

import {
  FaChartPie,
  FaWallet,
  FaExchangeAlt,
  FaHandHoldingUsd,
  FaChartLine,
  FaBell,
  FaCreditCard,
  FaFileAlt,
} from "react-icons/fa";

import { useCallback, useEffect, useState } from "react";
import {
  calculateTotalAssets,
  calculateBusinessAssets,
  calculateInvestmentAssets,
  calculateNetWorth,
  calculateOtherAssets,
  calculatePersonalAssets,
} from "../utils/calculations";

import {
  closeAssetInSupabase,
  getAssetsFromSupabase,
  saveAssetToSupabase,
} from "../data/supabase/assetRepository";

import {
  closeLiabilityInSupabase,
  getLiabilitiesFromSupabase,
  saveLiabilityToSupabase,
} from "../data/supabase/liabilityRepository";

import {
  getTransactionsFromSupabase,
  saveTransactionToSupabase,
  softDeleteTransactionInSupabase,
} from "../data/supabase/transactionRepository";

import { getLedgerFromSupabase } from "../data/supabase/ledgerRepository";

import {
  closeDueInSupabase,
  getDuesFromSupabase,
  saveDueToSupabase,
  settleDueInSupabase,
} from "../data/supabase/dueRepository";

function getCurrentMonth() {
  return new Date().toISOString().slice(0, 7);
}

type FeedbackMessage = {
  title: string;
  lines: string[];
};

function getErrorText(
  error: unknown,
  fallback: string,
) {
  return error instanceof Error
    ? error.message
    : fallback;
}

function formatErrorAmount(value: string) {
  const amount = Number(
    value.replaceAll(",", ""),
  );

  if (!Number.isFinite(amount)) {
    return value;
  }

  return amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getFeedbackLines(
  rawMessage: string,
) {
  const message = rawMessage
    .replace(
      /^Unable to [^:]+:\s*/i,
      "",
    )
    .trim();

  const balanceMatch = message.match(
    /Insufficient balance in Asset "([^"]+)"\. Available balance is (-?[\d,]+(?:\.\d+)?), but the posting would make it (-?[\d,]+(?:\.\d+)?)\.?/i,
  );

  if (balanceMatch) {
    const [, assetName, available] =
      balanceMatch;

    return [
      `Insufficient balance in "${assetName}".`,
      `Available balance is ${formatErrorAmount(available)}.`,
    ];
  }

  return [message || "An unexpected error occurred."];
}

export default function Home() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [asset, setAsset] = useState<Asset>(DEFAULT_ASSET);
  const [businessAsset, setBusinessAsset] = useState<Asset>({
    ...DEFAULT_ASSET,
    assetGroup: "Business",
  });

  const [investmentAsset, setInvestmentAsset] = useState<Asset>({
    ...DEFAULT_ASSET,
    assetGroup: "Investment",
  });
  const [showAssetEntry, setShowAssetEntry] = useState(false);
  const [showBusinessEntry, setShowBusinessEntry] = useState(false);
  const [showInvestmentEntry, setShowInvestmentEntry] = useState(false);
  const [liabilities, setLiabilities] = useState<Liability[]>([]);
  const [liability, setLiability] = useState<Liability>(DEFAULT_LIABILITY);
  const [showLiabilityEntry, setShowLiabilityEntry] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transaction, setTransaction] =
    useState<Transaction>(DEFAULT_TRANSACTION);
  const [showTransactionEntry, setShowTransactionEntry] = useState(false);
  const [transactionMonthFilter, setTransactionMonthFilter] =
    useState(getCurrentMonth());
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [dueItems, setDueItems] = useState<DueItem[]>([]);
  const [dueItem, setDueItem] = useState<DueItem>(DEFAULT_DUE);
  const [showDueEntry, setShowDueEntry] = useState(false);
  const [dueMonthFilter, setDueMonthFilter] = useState(getCurrentMonth());
  const [selectedDueForSettlement, setSelectedDueForSettlement] =
    useState<DueItem | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");

  const [feedback, setFeedback] =
    useState<FeedbackMessage | null>(null);

  function showError(
    title: string,
    error: unknown,
    fallback: string,
  ) {
    setFeedback({
      title,
      lines: getFeedbackLines(
        getErrorText(error, fallback),
      ),
    });
  }

  const loadAllData = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    async function loadInitialData() {
      try {
        await loadAllData();
      } catch (error) {
        showError(
          "Unable to load PWM data:",
          error,
          "Unable to load PWM data from Supabase.",
        );
      } finally {
        setLoaded(true);
      }
    }

    void loadInitialData();
  }, [loadAllData]);

  const totalAssets = calculateTotalAssets(assets);
  const personalAssets = calculatePersonalAssets(assets);
  const businessAssets = calculateBusinessAssets(assets);
  const investmentAssets = calculateInvestmentAssets(assets);
  const otherAssets = calculateOtherAssets(assets);
  const totalLiabilities = liabilities
    .filter((item) => item.status === "Active")
    .reduce((sum, item) => sum + item.currentBalance, 0);
  const netWorth = calculateNetWorth(assets, totalLiabilities);

  const monthFilteredTransactions = transactions.filter((transaction) => {
    if (transaction.status === "Deleted") {
      return false;
    }

    if (!transactionMonthFilter) {
      return true;
    }

    return transaction.transactionDate.startsWith(transactionMonthFilter);
  });

  const monthFilteredDueItems = dueItems.filter((dueItem) => {
    if (!dueMonthFilter) {
      return true;
    }

    const dueDate =
      dueItem.dueDate || dueItem.startDate;

    const isOverdue =
      dueItem.status === "Active" &&
      getDueAlert(dueItem).status === "Overdue";

    return (
      isOverdue ||
      dueDate.startsWith(dueMonthFilter)
    );
  });

  if (!loaded) return null;

  async function refreshPWM() {
    try {
      await loadAllData();
    } catch (error) {
      showError(
        "Unable to refresh PWM data:",
        error,
        "Unable to refresh PWM data.",
      );
    }
  }

  async function handleSaveAsset() {
    try {
      await saveAssetToSupabase(asset);
      await loadAllData();

      handleClearAsset();
    } catch (error) {
      showError(
        "Unable to save Asset:",
        error,
        "Unable to save the Asset.",
      );
    }
  }

  function handleEditAsset(assetToEdit: Asset) {
    setAsset(assetToEdit);
    setShowAssetEntry(true);
  }

  async function handleDeleteAsset(id: string) {
    if (!window.confirm("Are you sure you want to close this Asset?")) {
      return;
    }

    try {
      await closeAssetInSupabase(id);
      await loadAllData();
    } catch (error) {
      showError(
        "Unable to close Asset:",
        error,
        "Unable to close the Asset.",
      );
    }
  }

  function handleClearAsset() {
    setAsset(DEFAULT_ASSET);
    setShowAssetEntry(false);
  }

  async function handleSaveBusinessAsset() {
    try {
      await saveAssetToSupabase(businessAsset);
      await loadAllData();

      setBusinessAsset({
        ...DEFAULT_ASSET,
        assetGroup: "Business",
      });

      setShowBusinessEntry(false);
    } catch (error) {
      showError(
        "Unable to save Business:",
        error,
        "Unable to save the Business Asset.",
      );
    }
  }

  async function handleSaveInvestmentAsset() {
    try {
      await saveAssetToSupabase(investmentAsset);
      await loadAllData();

      setInvestmentAsset({
        ...DEFAULT_ASSET,
        assetGroup: "Investment",
      });

      setShowInvestmentEntry(false);
    } catch (error) {
      showError(
        "Unable to save Investment:",
        error,
        "Unable to save the Investment Asset.",
      );
    }
  }

  async function handleSaveLiability() {
    try {
      await saveLiabilityToSupabase(liability);
      await loadAllData();

      handleClearLiability();
    } catch (error) {
      showError(
        "Unable to save Liability:",
        error,
        "Unable to save the Liability.",
      );
    }
  }

  function handleEditLiability(liabilityToEdit: Liability) {
    setLiability(liabilityToEdit);
    setShowLiabilityEntry(true);
  }

  async function handleDeleteLiability(id: string) {
    if (!window.confirm("Are you sure you want to close this Liability?")) {
      return;
    }

    try {
      await closeLiabilityInSupabase(id);
      await loadAllData();
    } catch (error) {
      showError(
        "Unable to close Liability:",
        error,
        "Unable to close the Liability.",
      );
    }
  }

  function handleClearLiability() {
    setLiability(DEFAULT_LIABILITY);
    setShowLiabilityEntry(false);
  }

  async function handleSaveTransaction() {
    try {
      await saveTransactionToSupabase(transaction, assets, liabilities);

      await loadAllData();

      handleClearTransaction();
    } catch (error) {
      showError(
        "Unable to save Transaction:",
        error,
        "Unable to save the Transaction.",
      );
    }
  }

  function handleEditTransaction(transactionToEdit: Transaction) {
    setTransaction(transactionToEdit);
    setShowTransactionEntry(true);
  }

  async function handleDeleteTransaction(id: string) {
    if (!window.confirm("Are you sure you want to delete this Transaction?")) {
      return;
    }

    try {
      await softDeleteTransactionInSupabase(id);
      await loadAllData();
    } catch (error) {
      showError(
        "Unable to delete Transaction:",
        error,
        "Unable to delete the Transaction.",
      );
    }
  }

  function handleClearTransaction() {
    setTransaction(DEFAULT_TRANSACTION);
    setShowTransactionEntry(false);
  }

  async function handleSaveDueItem() {
    try {
      await saveDueToSupabase(
        dueItem,
        assets,
        liabilities,
      );

      await loadAllData();

      handleClearDueItem();
    } catch (error) {
      showError(
        "Unable to save Due:",
        error,
        "Unable to save the Due.",
      );
    }
  }

  function handleEditDueItem(
    dueItemToEdit: DueItem,
  ) {
    setDueItem(dueItemToEdit);
    setShowDueEntry(true);
    setSelectedDueForSettlement(null);
  }

  async function handleDeleteDueItem(
    id: string,
  ) {
    if (
      !window.confirm(
        "Are you sure you want to close this Due?",
      )
    ) {
      return;
    }

    try {
      await closeDueInSupabase(id);
      await loadAllData();
    } catch (error) {
      showError(
        "Unable to close Due:",
        error,
        "Unable to close the Due.",
      );
    }
  }

  function handleClearDueItem() {
    setDueItem(DEFAULT_DUE);
    setShowDueEntry(false);
  }

  function handleStartDueSettlement(dueItemToSettle: DueItem) {
    setSelectedDueForSettlement(dueItemToSettle);
    setShowDueEntry(false);
    setActiveTab("dues");
  }

  function handleCancelDueSettlement() {
    setSelectedDueForSettlement(null);
  }

  async function handleSettleDueItem(data: DueSettlementData) {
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

    try {
      const nextDueDate =
        getFollowingDueDate(
          selectedDueForSettlement,
        );

      await settleDueInSupabase(
        selectedDueForSettlement,
        settlementTransaction,
        nextDueDate,
        assets,
        liabilities,
      );

      await loadAllData();

      setSelectedDueForSettlement(null);
    } catch (error) {
      showError(
        "Unable to settle Due:",
        error,
        "Unable to settle the Due.",
      );
    }
  }

  return (
    <main>
      <FeedbackDialog
        isOpen={Boolean(feedback)}
        title={feedback?.title ?? ""}
        lines={feedback?.lines ?? []}
        onClose={() => setFeedback(null)}
      />

      <div className="border-b bg-slate-50 px-4 py-2">
        <div className="flex justify-end">
          <AccountMenu />
        </div>
      </div>

      <div className="mb-4 bg-linear-to-r from-emerald-600 to-emerald-800 px-5 py-4 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold sm:text-3xl">
            Personal Wealth Management Platform
          </h1>

          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
              Net Worth
            </p>

            <p className="text-2xl font-bold sm:text-3xl">
              ₹{netWorth.toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </div>

      <div className="sticky top-0 z-50 flex bg-white border-b shadow-sm">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={getTabClass(activeTab, "dashboard").replace("-ml-2", "")}
          style={{
            clipPath: "polygon(12% 0%, 100% 0%, 88% 100%, 0% 100%)",
          }}
        >
          <>
            <FaChartPie className="mr-2" />
            DASHBOARD
          </>
        </button>

        <button
          onClick={() => setActiveTab("assets")}
          className={getTabClass(activeTab, "assets")}
          style={{
            clipPath: "polygon(12% 0%, 100% 0%, 88% 100%, 0% 100%)",
          }}
        >
          <>
            <FaWallet className="mr-2" />
            ASSETS
          </>
        </button>

        <button
          onClick={() => setActiveTab("liabilities")}
          className={getTabClass(activeTab, "liabilities")}
          style={{
            clipPath: "polygon(12% 0%, 100% 0%, 88% 100%, 0% 100%)",
          }}
        >
          <>
            <FaCreditCard className="mr-2" />
            LIABILITIES
          </>
        </button>

        <button
          onClick={() => setActiveTab("business")}
          className={getTabClass(activeTab, "business")}
          style={{
            clipPath: "polygon(12% 0%, 100% 0%, 88% 100%, 0% 100%)",
          }}
        >
          <>
            <FaHandHoldingUsd className="mr-2" />
            BUSINESS
          </>
        </button>

        <button
          onClick={() => setActiveTab("investments")}
          className={getTabClass(activeTab, "investments")}
          style={{
            clipPath: "polygon(12% 0%, 100% 0%, 88% 100%, 0% 100%)",
          }}
        >
          <>
            <FaChartLine className="mr-2" />
            INVESTMENTS
          </>
        </button>
        <button
          onClick={() => setActiveTab("dues")}
          className={getTabClass(activeTab, "dues")}
          style={{
            clipPath: "polygon(12% 0%, 100% 0%, 88% 100%, 0% 100%)",
          }}
        >
          <>
            <FaBell className="mr-2" />
            DUES
          </>
        </button>
        <button
          onClick={() => setActiveTab("transactions")}
          className={getTabClass(activeTab, "transactions")}
          style={{
            clipPath: "polygon(12% 0%, 100% 0%, 88% 100%, 0% 100%)",
          }}
        >
          <>
            <FaExchangeAlt className="mr-2" />
            TRANSACTIONS
          </>
        </button>

        <button
          onClick={() => setActiveTab("ledger")}
          className={getTabClass(activeTab, "ledger")}
          style={{
            clipPath: "polygon(12% 0%,100% 0%,88% 100%,0% 100%)",
          }}
        >
          LEDGER
        </button>

        <button
          onClick={() => setActiveTab("reports")}
          className={getTabClass(activeTab, "reports")}
          style={{
            clipPath: "polygon(12% 0%,100% 0%,88% 100%,0% 100%)",
          }}
        >
          <>
            <FaFileAlt className="mr-2" />
            REPORTS
          </>
        </button>
      </div>
      {activeTab === "dashboard" && (
        <>
          <div className="grid mt-6 gap-4 mb-6">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
              <DashboardCard
                title="Total Assets"
                amount={`₹ ${totalAssets.toLocaleString("en-IN")}`}
              />

              <DashboardCard
                title="Total Liabilities"
                amount={`₹ ${totalLiabilities.toLocaleString("en-IN")}`}
              />

              <DashboardCard
                title="Personal Assets"
                amount={`₹ ${personalAssets.toLocaleString("en-IN")}`}
              />

              <DashboardCard
                title="Business Assets"
                amount={`₹ ${businessAssets.toLocaleString("en-IN")}`}
              />

              <DashboardCard
                title="Investment Assets"
                amount={`₹ ${investmentAssets.toLocaleString("en-IN")}`}
              />

              <DashboardCard
                title="Other Assets"
                amount={`₹ ${otherAssets.toLocaleString("en-IN")}`}
              />
            </div>
            <DueAlertPanel
              dueItems={dueItems}
              onOpenDue={(selectedDue) => {
                const selectedDate =
                  selectedDue.dueDate ||
                  selectedDue.startDate;

                if (selectedDate) {
                  setDueMonthFilter(
                    selectedDate.slice(0, 7),
                  );
                }

                setActiveTab("dues");
              }}
            />
            <button
              onClick={() => {
                void refreshPWM();
              }}
              className="cursor-pointer rounded bg-gray-600 px-4 py-2 text-white"
            >
              Refresh Supabase Data
            </button>
          </div>
        </>
      )}

      {activeTab === "assets" && (
        <>
          <AssetSummary assets={assets} />
          <div className="flex justify-end mt-4">
            <button
              onClick={() => {
                setAsset(DEFAULT_ASSET);
                setShowAssetEntry(true);
              }}
              className={getPrimaryButtonClass("assets")}
            >
              + Add Asset
            </button>
          </div>
          <EntryModal
            isOpen={showAssetEntry}
            title={asset.id ? "Edit Asset" : "Add Asset"}
            onClose={handleClearAsset}
          >
            <AssetEntry
              asset={asset}
              setAsset={setAsset}
              onSave={handleSaveAsset}
              onClear={handleClearAsset}
            />
          </EntryModal>
          <AssetTable
            assets={assets}
            onEdit={handleEditAsset}
            onDelete={handleDeleteAsset}
          />
        </>
      )}

      {activeTab === "liabilities" && (
        <>
          <LiabilitySummary liabilities={liabilities} />

          <div className="mt-4 flex justify-end">
            <button
              onClick={() => {
                setLiability(DEFAULT_LIABILITY);
                setShowLiabilityEntry(true);
              }}
              className={getPrimaryButtonClass("liabilities")}
            >
              + Add Liability
            </button>
          </div>

          <EntryModal
            isOpen={showLiabilityEntry}
            title={
              liability.id
                ? "Edit Liability"
                : "Add Liability"
            }
            onClose={handleClearLiability}
          >
            <LiabilityEntry
              liability={liability}
              setLiability={setLiability}
              onSave={handleSaveLiability}
              onClear={handleClearLiability}
            />
          </EntryModal>

          <LiabilityTable
            liabilities={liabilities}
            onEdit={handleEditLiability}
            onDelete={handleDeleteLiability}
          />
        </>
      )}

      {activeTab === "business" && (
        <>
          <BusinessSummary assets={assets} />
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => {
                setBusinessAsset({
                  ...DEFAULT_ASSET,
                  assetGroup: "Business",
                });

                setShowBusinessEntry(true);
              }}
              className={getPrimaryButtonClass("business")}
            >
              + Add Business
            </button>
          </div>

          <EntryModal
            isOpen={showBusinessEntry}
            title={
              businessAsset.id
                ? "Edit Business"
                : "Add Business"
            }
            onClose={() => {
              setBusinessAsset({
                ...DEFAULT_ASSET,
                assetGroup: "Business",
              });

              setShowBusinessEntry(false);
            }}
          >
            <BusinessEntry
              asset={businessAsset}
              setAsset={setBusinessAsset}
              onSave={() => {
                void handleSaveBusinessAsset();
              }}
              onClear={() => {
                setBusinessAsset({
                  ...DEFAULT_ASSET,
                  assetGroup: "Business",
                });

                setShowBusinessEntry(false);
              }}
            />
          </EntryModal>
          <BusinessTable
            assets={assets}
            onEdit={(asset) => {
              setBusinessAsset(asset);
              setShowBusinessEntry(true);
            }}
            onDelete={handleDeleteAsset}
          />
        </>
      )}

      {activeTab === "investments" && (
        <>
          <InvestmentSummary assets={assets} />
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => {
                setInvestmentAsset({
                  ...DEFAULT_ASSET,
                  assetGroup: "Investment",
                });

                setShowInvestmentEntry(true);
              }}
              className={getPrimaryButtonClass("investments")}
            >
              + Add Investment
            </button>
          </div>

          <EntryModal
            isOpen={showInvestmentEntry}
            title={
              investmentAsset.id
                ? "Edit Investment"
                : "Add Investment"
            }
            onClose={() => {
              setInvestmentAsset({
                ...DEFAULT_ASSET,
                assetGroup: "Investment",
              });

              setShowInvestmentEntry(false);
            }}
          >
            <InvestmentEntry
              asset={investmentAsset}
              setAsset={setInvestmentAsset}
              onSave={() => {
                void handleSaveInvestmentAsset();
              }}
              onClear={() => {
                setInvestmentAsset({
                  ...DEFAULT_ASSET,
                  assetGroup: "Investment",
                });

                setShowInvestmentEntry(false);
              }}
            />
          </EntryModal>
          <InvestmentTable
            assets={assets}
            onEdit={(asset) => {
              setInvestmentAsset(asset);
              setShowInvestmentEntry(true);
            }}
            onDelete={handleDeleteAsset}
          />
        </>
      )}

      {activeTab === "dues" && (
        <>
          <div className="mt-6 rounded-lg border bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-end gap-3 justify-end">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600">
                  Due Month
                </label>

                <input
                  type="month"
                  value={dueMonthFilter}
                  onChange={(e) => setDueMonthFilter(e.target.value)}
                  className="cursor-pointer rounded border p-2"
                />
              </div>

              <button
                onClick={() => setDueMonthFilter(getCurrentMonth())}
                className={getPrimaryButtonClass("dues")}
              >
                This Month
              </button>

              <button
                onClick={() => setDueMonthFilter("")}
                className="cursor-pointer rounded bg-gray-600 px-4 py-2 text-sm font-semibold text-white"
              >
                All
              </button>
            </div>

            <p className="mt-3 text-right text-sm font-medium text-red-700">
              Overdue Dues are always included, regardless of the selected month.
            </p>
          </div>

          <DueSummary dueItems={monthFilteredDueItems} />
          <EntryModal
            isOpen={Boolean(selectedDueForSettlement)}
            title="Settle Due"
            onClose={handleCancelDueSettlement}
            size="large"
          >
            {selectedDueForSettlement && (
              <DueSettlementEntry
                dueItem={selectedDueForSettlement}
                assets={assets}
                liabilities={liabilities}
                onSettle={handleSettleDueItem}
                onCancel={handleCancelDueSettlement}
              />
            )}
          </EntryModal>
          <div className="mt-4 flex justify-end">
            <button
              onClick={() => {
                setDueItem(DEFAULT_DUE);
                setShowDueEntry(true);
              }}
              className={getPrimaryButtonClass("dues")}
            >
              + Add Due
            </button>
          </div>

          <EntryModal
            isOpen={showDueEntry}
            title={dueItem.id ? "Edit Due" : "Add Due"}
            onClose={handleClearDueItem}
            size="large"
          >
            <DueEntry
              dueItem={dueItem}
              setDueItem={setDueItem}
              assets={assets}
              liabilities={liabilities}
              onSave={handleSaveDueItem}
              onClear={handleClearDueItem}
            />
          </EntryModal>
          <DueTable
            dueItems={monthFilteredDueItems}
            onEdit={handleEditDueItem}
            onDelete={handleDeleteDueItem}
            onSettle={handleStartDueSettlement}
          />
        </>
      )}

      {activeTab === "transactions" && (
        <>
          <div className="mt-6 rounded-lg border bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-end gap-3 justify-end">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600">
                  Transaction Month
                </label>

                <input
                  type="month"
                  value={transactionMonthFilter}
                  onChange={(e) => setTransactionMonthFilter(e.target.value)}
                  className="rounded border p-2 cursor-pointer"
                />
              </div>

              <button
                onClick={() => setTransactionMonthFilter(getCurrentMonth())}
                className={getPrimaryButtonClass("transactions")}
              >
                This Month
              </button>

              <button
                onClick={() => setTransactionMonthFilter("")}
                className="cursor-pointer rounded bg-gray-600 px-4 py-2 text-sm font-semibold text-white"
              >
                All
              </button>
            </div>
          </div>

          <TransactionSummary transactions={monthFilteredTransactions} />

          <div className="mt-4 flex justify-end">
            <button
              onClick={() => {
                setTransaction(DEFAULT_TRANSACTION);
                setShowTransactionEntry(true);
              }}
              className={getPrimaryButtonClass("transactions")}
            >
              + Add Transaction
            </button>
          </div>

          <EntryModal
            isOpen={showTransactionEntry}
            title={
              transaction.id
                ? "Edit Transaction"
                : "Add Transaction"
            }
            onClose={handleClearTransaction}
            size="large"
          >
            <TransactionEntry
              transaction={transaction}
              setTransaction={setTransaction}
              assets={assets}
              liabilities={liabilities}
              onSave={handleSaveTransaction}
              onClear={handleClearTransaction}
            />
          </EntryModal>

          <TransactionTable
            transactions={monthFilteredTransactions}
            onEdit={handleEditTransaction}
            onDelete={handleDeleteTransaction}
          />
        </>
      )}

      {activeTab === "ledger" && <LedgerView ledger={ledger} />}

      {activeTab === "reports" && (
        <ReportsView
          assets={assets}
          liabilities={liabilities}
          transactions={transactions}
          ledger={ledger}
          dueItems={dueItems}
        />
      )}
    </main>
  );
}
