"use client";

import type { Dispatch, ReactNode, SetStateAction } from "react";
import { getPrimaryButtonClass } from "../../constants/theme";
import { Transaction } from "../../types/transaction";
import { Asset } from "../../types/asset";
import { Liability } from "../../types/liability";

import { transactionMasters } from "../../constants/transactionCatalog";
import {
  getAllowedAssetNames,
  getTransactionRule,
} from "../../utils/transactionRules";

type Props = {
  transaction: Transaction;
  setTransaction: Dispatch<SetStateAction<Transaction>>;

  assets: Asset[];
  liabilities: Liability[];

  onSave: () => void;
  onClear: () => void;
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-600">
        {label}
      </label>

      {children}
    </div>
  );
}

export default function TransactionEntry({
  transaction,
  setTransaction,
  assets,
  liabilities,
  onSave,
  onClear,
}: Props) {
  const activeAssets = assets.filter((asset) => asset.status === "Active");

  const activeLiabilities = liabilities.filter(
    (liability) => liability.status === "Active",
  );

  const businessTypes = transactionMasters.Business.businessTypes;
  const investmentTypes = transactionMasters.Investment.investmentTypes;
  const liabilityTypes = transactionMasters.Liability.liabilityTypes;

  const selectedRule = getTransactionRule(
    transaction.module,
    transaction.transactionType,
    transaction.businessType,
    transaction.investmentType,
    transaction.liabilityType,
  );

  const fromAssetNames = selectedRule
    ? getAllowedAssetNames(activeAssets, selectedRule.fromScopes)
    : activeAssets.map((asset) => asset.assetName);

  const toAssetNames = selectedRule
    ? getAllowedAssetNames(activeAssets, selectedRule.toScopes)
    : activeAssets.map((asset) => asset.assetName);

  const liabilityNames = activeLiabilities
    .filter((liability) => {
      if (!transaction.liabilityType) {
        return true;
      }

      return liability.liabilityType === transaction.liabilityType;
    })
    .map((liability) => liability.liabilityName);

  let transactionTypes: string[] = [];
  let categories: string[] = [];

  if (transaction.module === "Personal") {
    transactionTypes = Object.keys(
      transactionMasters.Personal.transactionTypes,
    );

    if (transaction.transactionType) {
      categories =
        transactionMasters.Personal.transactionTypes[
          transaction.transactionType as keyof typeof transactionMasters.Personal.transactionTypes
        ] || [];
    }
  }

  if (transaction.module === "Business" && transaction.businessType) {
    const business =
      transactionMasters.Business.transactionTypes[
        transaction.businessType as keyof typeof transactionMasters.Business.transactionTypes
      ];

    transactionTypes = Object.keys(business || {});

    if (transaction.transactionType) {
      categories =
        business?.[transaction.transactionType as keyof typeof business] || [];
    }
  }

  if (transaction.module === "Investment" && transaction.investmentType) {
    const investment =
      transactionMasters.Investment.transactionTypes[
        transaction.investmentType as keyof typeof transactionMasters.Investment.transactionTypes
      ];

    transactionTypes = Object.keys(investment || {});

    if (transaction.transactionType) {
      categories =
        investment?.[transaction.transactionType as keyof typeof investment] ||
        [];
    }
  }

  if (transaction.module === "Liability" && transaction.liabilityType) {
    const liability =
      transactionMasters.Liability.transactionTypes[
        transaction.liabilityType as keyof typeof transactionMasters.Liability.transactionTypes
      ];

    transactionTypes = Object.keys(liability || {});

    if (transaction.transactionType) {
      categories =
        liability?.[transaction.transactionType as keyof typeof liability] ||
        [];
    }
  }

  if (transaction.module === "Other") {
    transactionTypes = Object.keys(transactionMasters.Other.transactionTypes);

    if (transaction.transactionType) {
      categories =
        transactionMasters.Other.transactionTypes[
          transaction.transactionType as keyof typeof transactionMasters.Other.transactionTypes
        ] || [];
    }
  }

  const showFromAsset = selectedRule?.requireFrom;
  const showToAsset = selectedRule?.requireTo;
  const showLiability = selectedRule?.requireLiability;
  const showPrincipalInterest = selectedRule?.requirePrincipalInterestSplit;

  return (
    <div className="mt-8 rounded-lg border bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-2xl font-bold">Transaction Entry</h2>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <Field label="Transaction Date">
          <input
            type="date"
            value={transaction.transactionDate}
            onChange={(e) =>
              setTransaction({
                ...transaction,
                transactionDate: e.target.value,
              })
            }
            className="w-full cursor-pointer rounded border p-2"
          />
        </Field>

        <Field label="Module">
          <select
            value={transaction.module}
            onChange={(e) =>
              setTransaction({
                ...transaction,
                module: e.target.value as Transaction["module"],

                businessType: "",
                investmentType: "",
                liabilityType: "",
                liabilityName: "",

                transactionType: "",
                category: "",

                fromAssetName: "",
                toAssetName: "",

                amount: 0,
                principalAmount: 0,
                interestAmount: 0,
              })
            }
            className="w-full cursor-pointer rounded border p-2"
          >
            <option>Personal</option>
            <option>Business</option>
            <option>Investment</option>
            <option>Liability</option>
            <option>Other</option>
          </select>
        </Field>

        {transaction.module === "Business" && (
          <Field label="Business Type">
            <select
              value={transaction.businessType}
              onChange={(e) =>
                setTransaction({
                  ...transaction,
                  businessType: e.target.value,
                  transactionType: "",
                  category: "",
                  fromAssetName: "",
                  toAssetName: "",
                })
              }
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">Select Business Type</option>

              {businessTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </Field>
        )}

        {transaction.module === "Investment" && (
          <Field label="Investment Type">
            <select
              value={transaction.investmentType}
              onChange={(e) =>
                setTransaction({
                  ...transaction,
                  investmentType: e.target.value,
                  transactionType: "",
                  category: "",
                  fromAssetName: "",
                  toAssetName: "",
                })
              }
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">Select Investment Type</option>

              {investmentTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </Field>
        )}

        {transaction.module === "Liability" && (
          <Field label="Liability Type">
            <select
              value={transaction.liabilityType}
              onChange={(e) =>
                setTransaction({
                  ...transaction,
                  liabilityType: e.target.value,
                  liabilityName: "",
                  transactionType: "",
                  category: "",
                  fromAssetName: "",
                  toAssetName: "",
                  amount: 0,
                  principalAmount: 0,
                  interestAmount: 0,
                })
              }
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">Select Liability Type</option>

              {liabilityTypes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </Field>
        )}

        {showLiability && (
          <Field label="Liability Name">
            <select
              value={transaction.liabilityName}
              onChange={(e) =>
                setTransaction({
                  ...transaction,
                  liabilityName: e.target.value,
                })
              }
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">Select Liability</option>

              {liabilityNames.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </Field>
        )}

        <Field label="Transaction Type">
          <select
            value={transaction.transactionType}
            onChange={(e) =>
              setTransaction({
                ...transaction,
                transactionType: e.target.value,
                category: "",
                fromAssetName: "",
                toAssetName: "",
                amount: 0,
                principalAmount: 0,
                interestAmount: 0,
              })
            }
            className="w-full cursor-pointer rounded border p-2"
          >
            <option value="">Select Transaction Type</option>

            {transactionTypes.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Category">
          <select
            value={transaction.category}
            onChange={(e) =>
              setTransaction({
                ...transaction,
                category: e.target.value,
              })
            }
            className="w-full cursor-pointer rounded border p-2"
          >
            <option value="">Select Category</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>

        {showFromAsset && (
          <Field label="From Asset">
            <select
              value={transaction.fromAssetName}
              onChange={(e) =>
                setTransaction({
                  ...transaction,
                  fromAssetName: e.target.value,
                })
              }
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">Select From Asset</option>

              {fromAssetNames.map((assetName) => (
                <option key={assetName} value={assetName}>
                  {assetName}
                </option>
              ))}
            </select>
          </Field>
        )}

        {showToAsset && (
          <Field label="To Asset">
            <select
              value={transaction.toAssetName}
              onChange={(e) =>
                setTransaction({
                  ...transaction,
                  toAssetName: e.target.value,
                })
              }
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">Select To Asset</option>

              {toAssetNames.map((assetName) => (
                <option key={assetName} value={assetName}>
                  {assetName}
                </option>
              ))}
            </select>
          </Field>
        )}

        {showPrincipalInterest && (
          <>
            <Field label="Principal Amount">
              <input
                type="number"
                value={transaction.principalAmount || ""}
                onChange={(e) => {
                  const principalAmount = Number(e.target.value);
                  const amount = principalAmount + transaction.interestAmount;

                  setTransaction({
                    ...transaction,
                    principalAmount,
                    amount,
                  });
                }}
                className="w-full rounded border p-2"
              />
            </Field>

            <Field label="Interest Amount">
              <input
                type="number"
                value={transaction.interestAmount || ""}
                onChange={(e) => {
                  const interestAmount = Number(e.target.value);
                  const amount = transaction.principalAmount + interestAmount;

                  setTransaction({
                    ...transaction,
                    interestAmount,
                    amount,
                  });
                }}
                className="w-full rounded border p-2"
              />
            </Field>
          </>
        )}

        <Field label={showPrincipalInterest ? "Total EMI Amount" : "Amount"}>
          <input
            type="number"
            value={transaction.amount || ""}
            onChange={(e) =>
              setTransaction({
                ...transaction,
                amount: Number(e.target.value),
              })
            }
            className={`w-full rounded border p-2 ${
              showPrincipalInterest ? "cursor-not-allowed bg-gray-100" : ""
            }`}
            readOnly={showPrincipalInterest}
          />
        </Field>

        <div className="md:col-span-2">
          <Field label="Remarks">
            <input
              type="text"
              value={transaction.remarks}
              onChange={(e) =>
                setTransaction({
                  ...transaction,
                  remarks: e.target.value,
                })
              }
              className="w-full rounded border p-2"
            />
          </Field>
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        <button
          onClick={onSave}
          className={getPrimaryButtonClass("transactions")}
        >
          {transaction.id ? "Update Transaction" : "Add Transaction"}
        </button>

        <button
          onClick={onClear}
          className="cursor-pointer rounded-md bg-gray-600 px-5 py-2 font-semibold text-white shadow transition hover:bg-gray-700"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
