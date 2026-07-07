"use client";

import { Transaction } from "../../types/transaction";
import { Asset } from "../../types/asset";
import { transactionMasters } from "../../constants/transactionCatalog";
import {
  getAllowedAssetNames,
  getTransactionRule,
} from "../../rules/transactionRules";

type Props = {
  transaction: Transaction;
  setTransaction: React.Dispatch<React.SetStateAction<Transaction>>;
  assets: Asset[];
  onSave: () => void;
  onClear: () => void;
};

export default function TransactionEntry({
  transaction,
  setTransaction,
  assets,
  onSave,
  onClear,
}: Props) {
  const activeAssets = assets.filter(
  (asset) => asset.status === "Active",
);

  const businessTypes = [
    ...new Set(
      activeAssets
        .filter((asset) => asset.assetGroup === "Business")
        .map((asset) => asset.assetType),
    ),
  ];

  const investmentTypes = [
    ...new Set(
      activeAssets
        .filter((asset) => asset.assetGroup === "Investment")
        .map((asset) => asset.assetType),
    ),
  ];

  let transactionTypes: string[] = [];
  let categories: string[] = [];

  const rule = getTransactionRule(transaction);

const fromAssetNames = getAllowedAssetNames(
  transaction,
  assets,
  "from",
);

const toAssetNames = getAllowedAssetNames(
  transaction,
  assets,
  "to",
);

  if (transaction.module === "Personal") {
    transactionTypes = Object.keys(
      transactionMasters.Personal.transactionTypes,
    );

    if (transaction.transactionType) {
      categories =
        transactionMasters.Personal.transactionTypes[
          transaction.transactionType as keyof typeof transactionMasters.Personal.transactionTypes
        ];
    }
  }

  if (transaction.module === "Business" && transaction.businessType) {
    const business =
      transactionMasters.Business.transactionTypes[
        transaction.businessType as keyof typeof transactionMasters.Business.transactionTypes
      ];

    transactionTypes = Object.keys(business);

    if (transaction.transactionType) {
      categories =
        business[transaction.transactionType as keyof typeof business] || [];
    }
  }

  if (transaction.module === "Investment" && transaction.investmentType) {
    const investment =
      transactionMasters.Investment.transactionTypes[
        transaction.investmentType as keyof typeof transactionMasters.Investment.transactionTypes
      ];

    transactionTypes = Object.keys(investment);

    if (transaction.transactionType) {
      categories =
        investment[transaction.transactionType as keyof typeof investment] ||
        [];
    }
  }

  if (transaction.module === "Other") {
    transactionTypes = Object.keys(transactionMasters.Other.transactionTypes);

    if (transaction.transactionType) {
      categories =
        transactionMasters.Other.transactionTypes[
          transaction.transactionType as keyof typeof transactionMasters.Other.transactionTypes
        ];
    }
  }

  return (
    <div className="mt-8 rounded-lg border p-5">
      <h2 className="mb-4 text-2xl font-bold">Transaction Entry</h2>

      <div className="grid grid-cols-7 gap-3">
        <input
          type="date"
          value={transaction.transactionDate}
          onChange={(e) =>
            setTransaction({
              ...transaction,
              transactionDate: e.target.value,
            })
          }
          className="border p-2"
        />

        <select
          value={transaction.module}
          onChange={(e) =>
            setTransaction({
              ...transaction,
              module: e.target.value as Transaction["module"],
              businessType: "",
              investmentType: "",
              transactionType: "",
              category: "",
              fromAssetName: "",
              toAssetName: "",
            })
          }
          className="border p-2"
        >
          <option>Personal</option>
          <option>Business</option>
          <option>Investment</option>
          <option>Other</option>
        </select>

        {transaction.module === "Business" && (
          <select
            value={transaction.businessType}
            onChange={(e) =>
              setTransaction({
                ...transaction,
                businessType: e.target.value,
                transactionType: "",
                category: "",
              })
            }
            className="border p-2"
          >
            <option value="">Business Type</option>

            {businessTypes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        )}

        {transaction.module === "Investment" && (
          <select
            value={transaction.investmentType}
            onChange={(e) =>
              setTransaction({
                ...transaction,
                investmentType: e.target.value,
                transactionType: "",
                category: "",
              })
            }
            className="border p-2"
          >
            <option value="">Investment Type</option>

            {investmentTypes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        )}

        <select
          value={transaction.transactionType}
          onChange={(e) =>
            setTransaction({
              ...transaction,
              transactionType: e.target.value,
              category: "",
              fromAssetName: "",
              toAssetName: "",
            })
          }
          className="border p-2"
        >
          <option value="">Transaction Type</option>

          {transactionTypes.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={transaction.category}
          onChange={(e) =>
            setTransaction({
              ...transaction,
              category: e.target.value,
            })
          }
          className="border p-2"
        >
          <option value="">Category</option>

          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        {rule.requireFrom && (
          <select
            value={transaction.fromAssetName}
            onChange={(e) =>
              setTransaction({
                ...transaction,
                fromAssetName: e.target.value,
              })
            }
            className="border p-2"
          >
            <option value="">From Asset</option>

            {fromAssetNames.map((assetName) => (
              <option key={assetName} value={assetName}>
                {assetName}
              </option>
            ))}
          </select>
        )}

        {rule.requireTo && (
          <select
            value={transaction.toAssetName}
            onChange={(e) =>
              setTransaction({
                ...transaction,
                toAssetName: e.target.value,
              })
            }
            className="border p-2"
          >
            <option value="">To Asset</option>

            {toAssetNames.map((assetName) => (
              <option key={assetName} value={assetName}>
                {assetName}
              </option>
            ))}
          </select>
        )}

        <input
          type="number"
          placeholder="Amount"
          value={transaction.amount || ""}
          onChange={(e) =>
            setTransaction({
              ...transaction,
              amount: Number(e.target.value),
            })
          }
          className="border p-2"
        />

        <input
          type="text"
          placeholder="Remarks"
          value={transaction.remarks}
          onChange={(e) =>
            setTransaction({
              ...transaction,
              remarks: e.target.value,
            })
          }
          className="border p-2"
        />
      </div>

      <div className="mt-6 flex gap-3">
        <button
          onClick={onSave}
          className="rounded-md bg-blue-600 px-5 py-2 font-semibold text-white shadow transition hover:bg-blue-700"
        >
          {transaction.id ? "Update Transaction" : "Add Transaction"}
        </button>

        <button
          onClick={onClear}
          className="rounded-md bg-gray-600 px-5 py-2 font-semibold text-white shadow transition hover:bg-gray-700"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
