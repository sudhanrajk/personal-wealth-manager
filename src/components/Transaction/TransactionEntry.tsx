"use client";

import { useState } from "react";
import { Transaction } from "../../contsants/transaction";
import { transactionMasters } from "../../contsants/transactionCatalog";
import { transactionRules } from "../../utils/transactionRules";
import { postTransaction } from "../../utils/postTransaction";
import { Asset } from "../../contsants/asset";
import { LedgerEntry } from "../../contsants/ledger";

type Props = {
  assets: Asset[];
  setAssets: React.Dispatch<React.SetStateAction<Asset[]>>;

  transactions: Transaction[];
  setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;

  assetNames: string[];

  ledger: LedgerEntry[];

  setLedger: React.Dispatch<React.SetStateAction<LedgerEntry[]>>;
};

export default function TransactionEntry({
  assets,
  setAssets,
  transactions,
  setTransactions,
  assetNames,
  ledger,
  setLedger,
}: Props) {
  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  const [module, setModule] = useState<
    "Personal" | "Business" | "Investment" | "Other"
  >("Personal");

  const [businessType, setBusinessType] = useState("");

  const [investmentType, setInvestmentType] = useState("");

  const [transactionType, setTransactionType] = useState("");

  const [category, setCategory] = useState("");

  const [fromAssetName, setFromAssetName] = useState("");

  const [toAssetName, setToAssetName] = useState("");

  const [amount, setAmount] = useState("");

  const [remarks, setRemarks] = useState("");

  const addTransaction = () => {
    if (!transactionDate || !amount) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),

      module,

      transactionDate,

      transactionType,

      fromAssetName,

      toAssetName,

      category,

      amount: Number(amount),

      remarks,

      createdAt: new Date().toISOString(),
    };

    const result = postTransaction(newTransaction, assets, transactions, ledger);

    setAssets(result.assets);

    setTransactions(result.transactions);

    setLedger(result.ledger);

    setTransactionDate(new Date().toISOString().split("T")[0]);
    setTransactionType("Expense");
    setFromAssetName("");
    setToAssetName("");
    setCategory("");
    setAmount("");
    setRemarks("");
  };

  let transactionTypes: string[] = [];
  let categories: string[] = [];
  const rule =
    transactionRules[transactionType as keyof typeof transactionRules];
  if (module === "Personal") {
    transactionTypes = Object.keys(
      transactionMasters.Personal.transactionTypes,
    );

    if (transactionType) {
      categories =
        transactionMasters.Personal.transactionTypes[
          transactionType as keyof typeof transactionMasters.Personal.transactionTypes
        ];
    }
  }

  if (module === "Business" && businessType) {
    const business =
      transactionMasters.Business.transactionTypes[
        businessType as keyof typeof transactionMasters.Business.transactionTypes
      ];

    transactionTypes = Object.keys(business);

    if (transactionType) {
      categories = business[transactionType as keyof typeof business] || [];
    }
  }

  if (module === "Investment" && investmentType) {
    const investment =
      transactionMasters.Investment.transactionTypes[
        investmentType as keyof typeof transactionMasters.Investment.transactionTypes
      ];

    transactionTypes = Object.keys(investment);

    if (transactionType) {
      categories = investment[transactionType as keyof typeof investment] || [];
    }
  }

  if (module === "Other") {
    transactionTypes = Object.keys(transactionMasters.Other.transactionTypes);

    if (transactionType) {
      categories =
        transactionMasters.Other.transactionTypes[
          transactionType as keyof typeof transactionMasters.Other.transactionTypes
        ];
    }
  }

  return (
    <div className="mt-8 rounded-lg border p-5">
      <h2 className="mb-4 text-2xl font-bold">Transaction Entry</h2>

      <div className="grid grid-cols-7 gap-3">
        <input
          type="date"
          value={transactionDate}
          onChange={(e) => setTransactionDate(e.target.value)}
          className="border p-2"
        />

        <select
          value={module}
          onChange={(e) => {
            setModule(
              e.target.value as
                | "Personal"
                | "Business"
                | "Investment"
                | "Other",
            );

            setBusinessType("");
            setInvestmentType("");
            setTransactionType("");
            setCategory("");
          }}
          className="border p-2"
        >
          <option>Personal</option>
          <option>Business</option>
          <option>Investment</option>
          <option>Other</option>
        </select>

        {module === "Business" && (
          <select
            value={businessType}
            onChange={(e) => {
              setBusinessType(e.target.value);
              setTransactionType("");
            }}
            className="border p-2"
          >
            <option value="">Business Type</option>

            {transactionMasters.Business.businessTypes.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        )}

        {module === "Investment" && (
          <select
            value={investmentType}
            onChange={(e) => {
              setInvestmentType(e.target.value);
              setTransactionType("");
            }}
            className="border p-2"
          >
            <option value="">Investment Type</option>

            {transactionMasters.Investment.investmentTypes.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        )}

        <select
          value={transactionType}
          onChange={(e) => {
            setTransactionType(e.target.value);
            setCategory("");
          }}
          className="border p-2"
        >
          <option value="">Transaction Type</option>

          {transactionTypes.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border p-2"
        >
          <option value="">Category</option>

          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        {rule?.requireFrom && (
          <select
            value={fromAssetName}
            onChange={(e) => setFromAssetName(e.target.value)}
            className="border p-2"
          >
            <option value="">From Asset</option>

            {assetNames.map((asset) => (
              <option key={asset} value={asset}>
                {asset}
              </option>
            ))}
          </select>
        )}

        {rule?.requireTo && (
          <select
            value={toAssetName}
            onChange={(e) => setToAssetName(e.target.value)}
            className="border p-2"
          >
            <option value="">To Asset</option>

            {assetNames.map((asset) => (
              <option key={asset} value={asset}>
                {asset}
              </option>
            ))}
          </select>
        )}

        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="border p-2"
        />

        <input
          type="text"
          placeholder="Remarks"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          className="border p-2"
        />
      </div>
      <button
        onClick={addTransaction}
        className="mt-4 rounded bg-blue-600 px-4 py-2 text-white"
      >
        Add Transaction
      </button>

      <div className="mt-6">
        <h3 className="mb-3 text-xl font-bold">Transactions</h3>

        <table className="w-full border-collapse border">
          <thead>
            <tr>
              <th>Date</th>
              <th>Type</th>
              <th>From</th>
              <th>To</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Remarks</th>
            </tr>
          </thead>

          <tbody>
            {transactions.map((txn) => (
              <tr key={txn.id}>
                <td className="border p-2">{txn.transactionDate}</td>

                <td className="border p-2">{txn.transactionType}</td>

                <td className="border p-2">{txn.fromAssetName}</td>

                <td className="border p-2">{txn.toAssetName}</td>

                <td className="border p-2">{txn.category}</td>

                <td className="border p-2">
                  ₹{txn.amount.toLocaleString("en-IN")}
                </td>

                <td className="border p-2">{txn.remarks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
