/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import DashboardCard from "../components/Dashboard/DashboardCard";

import { Asset } from "../types/asset";
import AssetEntry from "../components/Asset/AssetEntry";
import AssetSummary from "../components/Asset/AssetSummary";
import AssetTable from "../components/Asset/AssetTable";
import { DEFAULT_ASSET } from "../constants/asset";
import {
  saveAssetMaster,
  deleteAsset,
} from "../controllers/assetMasterController";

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
import {
  saveTransaction,
  deleteTransactionController,
} from "../controllers/transactionController";
import { LedgerEntry } from "../types/ledger";
import LedgerView from "../components/Ledger/LedgerView";

import {
  FaChartPie,
  FaWallet,
  FaExchangeAlt,
  FaHandHoldingUsd,
  FaChartLine,
} from "react-icons/fa";
import { useState, useEffect } from "react";
import {
  calculateTotalAssets,
  calculateBusinessAssets,
  calculateInvestmentAssets,
  calculateNetWorth,
  calculateOtherAssets,
  calculatePersonalAssets,
} from "../utils/calculations";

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
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transaction, setTransaction] =
    useState<Transaction>(DEFAULT_TRANSACTION);
  const [showTransactionEntry, setShowTransactionEntry] = useState(false);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const savedAssets = localStorage.getItem("assets");
    const savedTransactions = localStorage.getItem("transactions");
    const savedLedger = localStorage.getItem("ledger");

    const assetsData = savedAssets ? JSON.parse(savedAssets) : [];
    const transactionData = savedTransactions
      ? JSON.parse(savedTransactions)
      : [];
    const ledgerData = savedLedger ? JSON.parse(savedLedger) : [];

    setAssets(assetsData);
    setTransactions(transactionData);
    setLedger(ledgerData);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("assets", JSON.stringify(assets));
  }, [assets, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions, loaded]);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("ledger", JSON.stringify(ledger));
  }, [ledger, loaded]);

  const totalAssets = calculateTotalAssets(assets);
  const personalAssets = calculatePersonalAssets(assets);
  const businessAssets = calculateBusinessAssets(assets);
  const investmentAssets = calculateInvestmentAssets(assets);
  const otherAssets = calculateOtherAssets(assets);
  const totalLiabilities = 0; // Placeholder for liabilities
  const netWorth = calculateNetWorth(assets, totalLiabilities);
  const [activeTab, setActiveTab] = useState("dashboard");
  if (!loaded) return null;

  function resetPWM() {
    // Assets
    setAsset(DEFAULT_ASSET);
    setAssets([]);

    // Transactions
    setTransaction(DEFAULT_TRANSACTION);
    setTransactions([]);

    // Ledger
    setLedger([]);

    // UI
    setShowAssetEntry(false);
    setShowBusinessEntry(false);
    setShowInvestmentEntry(false);
    setShowTransactionEntry(false);
  }

  function handleSaveAsset() {
    setAssets(saveAssetMaster(asset, assets));

    handleClearAsset();

    setShowAssetEntry(false);
  }

  function handleEditAsset(asset: Asset) {
    setAsset(asset);
    setShowAssetEntry(true);
  }

  function handleDeleteAsset(id: string) {
    if (!window.confirm("Are you sure you want to delete this asset?")) return;

    setAssets(deleteAsset(id, assets));
  }

  function handleClearAsset() {
    setAsset(DEFAULT_ASSET);
    setShowAssetEntry(false);
  }

  function handleSaveTransaction() {
    try {
      const result = saveTransaction(transaction, transactions, assets);

      setTransactions(result.transactions);
      setAssets(result.assets);

      setLedger(result.ledger);

      handleClearTransaction();
      setShowTransactionEntry(false);
    } catch (error) {
      alert((error as Error).message);
    }
  }

  function handleEditTransaction(transactionToEdit: Transaction) {
    setTransaction(transactionToEdit);
    setShowTransactionEntry(true);
  }

  function handleDeleteTransaction(id: string) {
    if (!window.confirm("Are you sure you want to delete this transaction?"))
      return;

    try {
      const result = deleteTransactionController(id, transactions, assets);

      setTransactions(result.transactions);
      setAssets(result.assets);

      setLedger(result.ledger);
    } catch (error) {
      alert((error as Error).message);
    }
  }

  function handleClearTransaction() {
    setTransaction(DEFAULT_TRANSACTION);
    setShowTransactionEntry(false);
  }

  return (
    <main>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-purple-700">
            Personal Wealth Management Platform
          </h1>
          <p className="text-gray-500"></p>
        </div>

        <div className="text-right">
          <p className="text-sm text-gray-500">Net Worth</p>

          <p className="text-2xl font-bold text-teal-600">
            ₹{totalAssets.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <div className="sticky top-0 z-50 flex bg-white border-b shadow-sm">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`relative px-8 py-3 text-sm font-semibold transition-all cursor-pointer
      ${
        activeTab === "dashboard"
          ? "bg-black text-white shadow-lg scale-105"
          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
      }`}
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
          className={`relative -ml-2 px-8 py-3 text-sm font-semibold transition-all cursor-pointer
      ${
        activeTab === "assets"
          ? "bg-purple-700 text-white shadow-lg scale-105"
          : "bg-purple-100 text-gray-700 hover:bg-gray-200"
      }`}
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
          onClick={() => setActiveTab("business")}
          className={`relative -ml-2 px-8 py-3 text-sm font-semibold transition-all cursor-pointer
      ${
        activeTab === "business"
          ? "bg-green-700 text-white shadow-lg scale-105"
          : "bg-green-100 text-gray-700 hover:bg-gray-200"
      }`}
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
          className={`relative -ml-2 px-8 py-3 text-sm font-semibold transition-all cursor-pointer
      ${
        activeTab === "investments"
          ? "bg-teal-700 text-white shadow-lg scale-105"
          : "bg-teal-100 text-gray-700 hover:bg-gray-200"
      }`}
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
          onClick={() => setActiveTab("transactions")}
          className={`relative -ml-2 px-8 py-3 text-sm font-semibold transition-all cursor-pointer
      ${
        activeTab === "transactions"
          ? "bg-blue-700 text-white shadow-lg scale-105"
          : "bg-blue-100 text-gray-700 hover:bg-gray-200"
      }`}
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
          className={`relative -ml-2 px-8 py-3 text-sm font-semibold transition-all cursor-pointer
    ${
      activeTab === "ledger"
        ? "bg-orange-700 text-white shadow-lg scale-105"
        : "bg-orange-100 text-gray-700 hover:bg-gray-200"
    }`}
          style={{
            clipPath: "polygon(12% 0%,100% 0%,88% 100%,0% 100%)",
          }}
        >
          LEDGER
        </button>
      </div>

      {activeTab === "dashboard" && (
        <>
          <div className="grid gap-4 mb-6">
            {/* Net Worth Card */}
            <div className="rounded-xl bg-linear-to-r from-emerald-600 to-emerald-800 text-white p-6 shadow-lg">
              <p className="text-sm uppercase tracking-wide">Net Worth</p>

              <h2 className="text-4xl font-bold mt-2">
                {`₹ ${netWorth.toLocaleString("en-IN")}`}
              </h2>
            </div>

            {/* Remaining Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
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
            <button
              onClick={resetPWM}
              className="rounded bg-red-600 px-4 py-2 text-white"
            >
              Reset All
            </button>
          </div>
        </>
      )}

      {activeTab === "assets" && (
        <>
          <AssetSummary assets={assets} />

          <AssetTable
            assets={assets}
            onEdit={handleEditAsset}
            onDelete={handleDeleteAsset}
          />
          <div className="flex justify-end mt-4">
            <button
              onClick={() => setShowAssetEntry(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-5 py-2 rounded-md shadow transition"
            >
              + Add Asset
            </button>
          </div>

          {showAssetEntry && (
            <AssetEntry
              asset={asset}
              setAsset={setAsset}
              onSave={handleSaveAsset}
              onClear={handleClearAsset}
            />
          )}
        </>
      )}

      {activeTab === "business" && (
        <>
          <BusinessSummary assets={assets} />

          <BusinessTable
            assets={assets}
            onEdit={(asset) => {
              setBusinessAsset(asset);
              setShowBusinessEntry(true);
            }}
            onDelete={handleDeleteAsset}
          />

          <div className="mt-4 flex justify-end">
            <button
              onClick={() => {
                setBusinessAsset({
                  ...DEFAULT_ASSET,
                  assetGroup: "Business",
                });

                setShowBusinessEntry(true);
              }}
              className="rounded-md bg-green-600 px-5 py-2 font-semibold text-white shadow transition hover:bg-green-700"
            >
              + Add Business
            </button>
          </div>

          {showBusinessEntry && (
            <BusinessEntry
              asset={businessAsset}
              setAsset={setBusinessAsset}
              onSave={() => {
                setAssets(saveAssetMaster(businessAsset, assets));

                setBusinessAsset({
                  ...DEFAULT_ASSET,
                  assetGroup: "Business",
                });

                setShowBusinessEntry(false);
              }}
              onClear={() => {
                setBusinessAsset({
                  ...DEFAULT_ASSET,
                  assetGroup: "Business",
                });

                setShowBusinessEntry(false);
              }}
            />
          )}
        </>
      )}

      {activeTab === "investments" && (
        <>
          <InvestmentSummary assets={assets} />

          <InvestmentTable
            assets={assets}
            onEdit={(asset) => {
              setInvestmentAsset(asset);
              setShowInvestmentEntry(true);
            }}
            onDelete={handleDeleteAsset}
          />

          <div className="mt-4 flex justify-end">
            <button
              onClick={() => {
                setInvestmentAsset({
                  ...DEFAULT_ASSET,
                  assetGroup: "Investment",
                });

                setShowInvestmentEntry(true);
              }}
              className="rounded-md bg-teal-600 px-5 py-2 font-semibold text-white shadow transition hover:bg-teal-700"
            >
              + Add Investment
            </button>
          </div>

          {showInvestmentEntry && (
            <InvestmentEntry
              asset={investmentAsset}
              setAsset={setInvestmentAsset}
              onSave={() => {
                setAssets(saveAssetMaster(investmentAsset, assets));

                setInvestmentAsset({
                  ...DEFAULT_ASSET,
                  assetGroup: "Investment",
                });

                setShowInvestmentEntry(false);
              }}
              onClear={() => {
                setInvestmentAsset({
                  ...DEFAULT_ASSET,
                  assetGroup: "Investment",
                });

                setShowInvestmentEntry(false);
              }}
            />
          )}
        </>
      )}

      {activeTab === "transactions" && (
        <>
          <TransactionSummary transactions={transactions} />

          <TransactionTable
            transactions={transactions}
            onEdit={handleEditTransaction}
            onDelete={handleDeleteTransaction}
          />

          <div className="mt-4 flex justify-end">
            <button
              onClick={() => setShowTransactionEntry(true)}
              className="rounded-md bg-blue-600 px-5 py-2 font-semibold text-white shadow transition hover:bg-blue-700"
            >
              + Add Transaction
            </button>
          </div>

          {showTransactionEntry && (
            <TransactionEntry
              transaction={transaction}
              setTransaction={setTransaction}
              assets={assets}
              onSave={handleSaveTransaction}
              onClear={handleClearTransaction}
            />
          )}
        </>
      )}

      {activeTab === "ledger" && <LedgerView ledger={ledger} />}

      {activeTab === "finance" && (
        <div className="rounded-lg border p-5">
          <h2 className="text-2xl font-bold">Finance Module</h2>

          <p className="mt-3">Loan Management Coming Soon...</p>
        </div>
      )}
    </main>
  );
}
