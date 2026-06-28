/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import DashboardCard from "../components/DashboardCard";
import AssetEntry from "../components/Asset/AssetEntry";
import AssetSummary from "../components/Asset/AssetSummary";
import { Transaction } from "../types/transaction";
import TransactionEntry from "../components/Transaction/TransactionEntry";
import { LedgerEntry } from "../types/ledger";
import LedgerView from "../components/Ledger/LedgerView";
import { Business } from "../types/business";
import BusinessEntry from "../components/Business/BusinessEntry";
import {
  FaChartPie,
  FaWallet,
  FaExchangeAlt,
  FaHandHoldingUsd,
  FaChartLine,
} from "react-icons/fa";
import { useState, useEffect } from "react";
import { Asset } from "../types/asset";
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
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
    const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const savedAssets = localStorage.getItem("assets");
    const savedTransactions = localStorage.getItem("transactions");
    const savedLedger = localStorage.getItem("ledger");
    const savedBusinesses = localStorage.getItem("businesses");

    const assetsData = savedAssets ? JSON.parse(savedAssets) : [];
    const transactionData = savedTransactions
      ? JSON.parse(savedTransactions)
      : [];

    const ledgerData = savedLedger ? JSON.parse(savedLedger) : [];
    const businessData = savedBusinesses ? JSON.parse(savedBusinesses) : [];

    setBusinesses(businessData);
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

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("businesses", JSON.stringify(businesses));
  }, [businesses, loaded]);

  const totalAssets = calculateTotalAssets(assets);
  const personalAssets = calculatePersonalAssets(assets);
  const businessAssets = calculateBusinessAssets(assets);
  const investmentAssets = calculateInvestmentAssets(assets);
  const otherAssets = calculateOtherAssets(assets);
  const totalLiabilities = 0; // Placeholder for liabilities
  const netWorth = calculateNetWorth(assets, totalLiabilities);
  const [activeTab, setActiveTab] = useState("dashboard");
  const assetNames = assets.map((asset) => asset.assetName);

  if (!loaded) return null;

  return (
    <main>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Sudhan Wealth Manager</h1>

          <p className="text-gray-500">Personal Wealth Management Platform</p>
        </div>

        <div className="text-right">
          <p className="text-sm text-gray-500">Net Worth</p>

          <p className="text-2xl font-bold text-emerald-600">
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
          ? "bg-emerald-700 text-white shadow-lg scale-105"
          : "bg-emerald-100 text-gray-700 hover:bg-gray-200"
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
      </div>

      {activeTab === "dashboard" && (
        <>
          <div className="grid gap-4 mb-6">
            {/* Net Worth Card */}
            <div
              className="
    rounded-xl    bg-linear-to-r    from-emerald-600    to-emerald-800    text-white    p-6    shadow-lg  "
            >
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
          </div>
        </>
      )}

      {activeTab === "assets" && (
        <>
          <AssetEntry assets={assets} setAssets={setAssets} />

          <AssetSummary assets={assets} />
        </>
      )}

      {activeTab === "transactions" && (
        <>
          <TransactionEntry
            assets={assets}
            setAssets={setAssets}
            transactions={transactions}
            setTransactions={setTransactions}
            assetNames={assetNames}
            ledger={ledger}
            setLedger={setLedger}
          />
        </>
      )}

      {activeTab === "ledger" && <LedgerView ledger={ledger} />}

      {activeTab === "finance" && (
        <div className="rounded-lg border p-5">
          <h2 className="text-2xl font-bold">Finance Module</h2>

          <p className="mt-3">Loan Management Coming Soon...</p>
        </div>
      )}

      {activeTab === "business" && (
        <BusinessEntry businesses={businesses} setBusinesses={setBusinesses} />
      )}

      {activeTab === "investments" && (
        <div className="rounded-lg border p-5">
          <h2 className="text-2xl font-bold">Investments Module</h2>

          <p className="mt-3">Chit / FD / SIP Tracking Coming Soon...</p>
        </div>
      )}
    </main>
  );
}
