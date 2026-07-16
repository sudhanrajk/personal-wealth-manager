"use client";

import type {
  Dispatch,
  ReactNode,
  SetStateAction,
} from "react";

import { Transaction } from "../../types/transaction";
import { Asset } from "../../types/asset";
import { Liability } from "../../types/liability";

import { transactionMasters } from "../../constants/transactionCatalog";

import {
  type AssetScope,
  getTransactionRule,
} from "../../utils/transactionRules";

type Props = {
  transaction: Transaction;
  setTransaction: Dispatch<
    SetStateAction<Transaction>
  >;

  assets: Asset[];
  liabilities: Liability[];

  onSave: () => void;
  onClear: () => void;
};

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-600">
        {label}
      </label>

      {children}
    </div>
  );
}

function matchesScope(
  asset: Asset,
  scope: AssetScope,
) {
  if (
    scope.group !== "Any" &&
    asset.assetGroup !== scope.group
  ) {
    return false;
  }

  if (
    scope.assetType &&
    scope.assetType !== "selected" &&
    asset.assetType !== scope.assetType
  ) {
    return false;
  }

  return true;
}

function getAllowedAssets(
  assets: Asset[],
  scopes: AssetScope[],
) {
  return assets.filter((asset) =>
    scopes.some((scope) =>
      matchesScope(asset, scope),
    ),
  );
}

function getUniqueIdByName(
  records: {
    id: string;
    name: string;
  }[],
  name: string,
) {
  if (!name) {
    return "";
  }

  const matches = records.filter(
    (record) => record.name === name,
  );

  return matches.length === 1
    ? matches[0].id
    : "";
}

function getAssetLabel(asset: Asset) {
  const balance = asset.currentValue.toLocaleString(
    "en-IN",
  );

  const negativeRule =
    asset.allowNegativeBalance
      ? " • Negative allowed"
      : "";

  return `${asset.assetName} — ${asset.assetGroup} / ${asset.assetType} — ₹${balance}${negativeRule}`;
}

export default function TransactionEntry({
  transaction,
  setTransaction,
  assets,
  liabilities,
  onSave,
  onClear,
}: Props) {
  const activeAssets = assets.filter(
    (asset) => asset.status === "Active",
  );

  const activeLiabilities =
    liabilities.filter(
      (liability) =>
        liability.status === "Active",
    );

  const businessTypes =
    transactionMasters.Business.businessTypes;

  const investmentTypes =
    transactionMasters.Investment
      .investmentTypes;

  const liabilityTypes =
    transactionMasters.Liability
      .liabilityTypes;

  const selectedRule =
    getTransactionRule(
      transaction.module,
      transaction.transactionType,
      transaction.businessType,
      transaction.investmentType,
      transaction.liabilityType,
    );

  const fromAssets = selectedRule
    ? getAllowedAssets(
        activeAssets,
        selectedRule.fromScopes,
      )
    : activeAssets;

  const toAssets = selectedRule
    ? getAllowedAssets(
        activeAssets,
        selectedRule.toScopes,
      )
    : activeAssets;

  const liabilityOptions =
    activeLiabilities.filter(
      (liability) => {
        if (
          !transaction.liabilityType
        ) {
          return true;
        }

        return (
          liability.liabilityType ===
          transaction.liabilityType
        );
      },
    );

  const selectedFromAssetId =
    transaction.fromAssetId ||
    getUniqueIdByName(
      fromAssets.map((asset) => ({
        id: asset.id,
        name: asset.assetName,
      })),
      transaction.fromAssetName,
    );

  const selectedToAssetId =
    transaction.toAssetId ||
    getUniqueIdByName(
      toAssets.map((asset) => ({
        id: asset.id,
        name: asset.assetName,
      })),
      transaction.toAssetName,
    );

  const selectedLiabilityId =
    transaction.liabilityId ||
    getUniqueIdByName(
      liabilityOptions.map(
        (liability) => ({
          id: liability.id,
          name: liability.liabilityName,
        }),
      ),
      transaction.liabilityName,
    );

  let transactionTypes: string[] = [];
  let categories: string[] = [];

  if (
    transaction.module === "Personal"
  ) {
    transactionTypes = Object.keys(
      transactionMasters.Personal
        .transactionTypes,
    );

    if (transaction.transactionType) {
      categories =
        transactionMasters.Personal
          .transactionTypes[
          transaction.transactionType as keyof typeof transactionMasters.Personal.transactionTypes
        ] || [];
    }
  }

  if (
    transaction.module === "Business" &&
    transaction.businessType
  ) {
    const business =
      transactionMasters.Business
        .transactionTypes[
        transaction.businessType as keyof typeof transactionMasters.Business.transactionTypes
      ];

    transactionTypes = Object.keys(
      business || {},
    );

    if (transaction.transactionType) {
      categories =
        business?.[
          transaction.transactionType as keyof typeof business
        ] || [];
    }
  }

  if (
    transaction.module ===
      "Investment" &&
    transaction.investmentType
  ) {
    const investment =
      transactionMasters.Investment
        .transactionTypes[
        transaction.investmentType as keyof typeof transactionMasters.Investment.transactionTypes
      ];

    transactionTypes = Object.keys(
      investment || {},
    );

    if (transaction.transactionType) {
      categories =
        investment?.[
          transaction.transactionType as keyof typeof investment
        ] || [];
    }
  }

  if (
    transaction.module ===
      "Liability" &&
    transaction.liabilityType
  ) {
    const liability =
      transactionMasters.Liability
        .transactionTypes[
        transaction.liabilityType as keyof typeof transactionMasters.Liability.transactionTypes
      ];

    transactionTypes = Object.keys(
      liability || {},
    );

    if (transaction.transactionType) {
      categories =
        liability?.[
          transaction.transactionType as keyof typeof liability
        ] || [];
    }
  }

  if (
    transaction.module === "Other"
  ) {
    transactionTypes = Object.keys(
      transactionMasters.Other
        .transactionTypes,
    );

    if (transaction.transactionType) {
      categories =
        transactionMasters.Other
          .transactionTypes[
          transaction.transactionType as keyof typeof transactionMasters.Other.transactionTypes
        ] || [];
    }
  }

  const showFromAsset =
    selectedRule?.requireFrom;

  const showToAsset =
    selectedRule?.requireTo;

  const showLiability =
    selectedRule?.requireLiability;

  const showPrincipalInterest =
    selectedRule
      ?.requirePrincipalInterestSplit;

  return (
    <div className="mt-8 rounded-lg border bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-2xl font-bold">
        Transaction Entry
      </h2>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <Field label="Transaction Date">
          <input
            type="date"
            value={
              transaction.transactionDate
            }
            onChange={(event) =>
              setTransaction({
                ...transaction,
                transactionDate:
                  event.target.value,
              })
            }
            className="w-full cursor-pointer rounded border p-2"
          />
        </Field>

        <Field label="Module">
          <select
            value={transaction.module}
            onChange={(event) =>
              setTransaction({
                ...transaction,
                module:
                  event.target
                    .value as Transaction["module"],

                businessType: "",
                investmentType: "",

                liabilityType: "",
                liabilityId: "",
                liabilityName: "",

                transactionType: "",
                category: "",

                fromAssetId: "",
                fromAssetName: "",

                toAssetId: "",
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

        {transaction.module ===
          "Business" && (
          <Field label="Business Type">
            <select
              value={
                transaction.businessType
              }
              onChange={(event) =>
                setTransaction({
                  ...transaction,
                  businessType:
                    event.target.value,

                  transactionType: "",
                  category: "",

                  fromAssetId: "",
                  fromAssetName: "",

                  toAssetId: "",
                  toAssetName: "",
                })
              }
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">
                Select Business Type
              </option>

              {businessTypes.map(
                (item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                ),
              )}
            </select>
          </Field>
        )}

        {transaction.module ===
          "Investment" && (
          <Field label="Investment Type">
            <select
              value={
                transaction.investmentType
              }
              onChange={(event) =>
                setTransaction({
                  ...transaction,
                  investmentType:
                    event.target.value,

                  transactionType: "",
                  category: "",

                  fromAssetId: "",
                  fromAssetName: "",

                  toAssetId: "",
                  toAssetName: "",
                })
              }
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">
                Select Investment Type
              </option>

              {investmentTypes.map(
                (item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                ),
              )}
            </select>
          </Field>
        )}

        {transaction.module ===
          "Liability" && (
          <Field label="Liability Type">
            <select
              value={
                transaction.liabilityType
              }
              onChange={(event) =>
                setTransaction({
                  ...transaction,
                  liabilityType:
                    event.target.value,

                  liabilityId: "",
                  liabilityName: "",

                  transactionType: "",
                  category: "",

                  fromAssetId: "",
                  fromAssetName: "",

                  toAssetId: "",
                  toAssetName: "",

                  amount: 0,
                  principalAmount: 0,
                  interestAmount: 0,
                })
              }
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">
                Select Liability Type
              </option>

              {liabilityTypes.map(
                (item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                ),
              )}
            </select>
          </Field>
        )}

        {showLiability && (
          <Field label="Liability Name">
            <select
              value={selectedLiabilityId}
              onChange={(event) => {
                const selected =
                  liabilityOptions.find(
                    (liability) =>
                      liability.id ===
                      event.target.value,
                  );

                setTransaction({
                  ...transaction,
                  liabilityId:
                    selected?.id ?? "",
                  liabilityName:
                    selected
                      ?.liabilityName ?? "",
                });
              }}
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">
                Select Liability
              </option>

              {liabilityOptions.map(
                (liability) => (
                  <option
                    key={liability.id}
                    value={liability.id}
                  >
                    {
                      liability.liabilityName
                    }{" "}
                    — {
                      liability.liabilityType
                    }
                  </option>
                ),
              )}
            </select>
          </Field>
        )}

        <Field label="Transaction Type">
          <select
            value={
              transaction.transactionType
            }
            onChange={(event) =>
              setTransaction({
                ...transaction,
                transactionType:
                  event.target.value,

                category: "",

                fromAssetId: "",
                fromAssetName: "",

                toAssetId: "",
                toAssetName: "",

                amount: 0,
                principalAmount: 0,
                interestAmount: 0,
              })
            }
            className="w-full cursor-pointer rounded border p-2"
          >
            <option value="">
              Select Transaction Type
            </option>

            {transactionTypes.map(
              (item) => (
                <option
                  key={item}
                  value={item}
                >
                  {item}
                </option>
              ),
            )}
          </select>
        </Field>

        <Field label="Category">
          <select
            value={transaction.category}
            onChange={(event) =>
              setTransaction({
                ...transaction,
                category:
                  event.target.value,
              })
            }
            className="w-full cursor-pointer rounded border p-2"
          >
            <option value="">
              Select Category
            </option>

            {categories.map((item) => (
              <option
                key={item}
                value={item}
              >
                {item}
              </option>
            ))}
          </select>
        </Field>

        {showFromAsset && (
          <Field label="From Asset">
            <select
              value={selectedFromAssetId}
              onChange={(event) => {
                const selected =
                  fromAssets.find(
                    (asset) =>
                      asset.id ===
                      event.target.value,
                  );

                setTransaction({
                  ...transaction,
                  fromAssetId:
                    selected?.id ?? "",
                  fromAssetName:
                    selected
                      ?.assetName ?? "",
                });
              }}
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">
                Select From Asset
              </option>

              {fromAssets.map((asset) => (
                <option
                  key={asset.id}
                  value={asset.id}
                >
                  {getAssetLabel(asset)}
                </option>
              ))}
            </select>
          </Field>
        )}

        {showToAsset && (
          <Field label="To Asset">
            <select
              value={selectedToAssetId}
              onChange={(event) => {
                const selected =
                  toAssets.find(
                    (asset) =>
                      asset.id ===
                      event.target.value,
                  );

                setTransaction({
                  ...transaction,
                  toAssetId:
                    selected?.id ?? "",
                  toAssetName:
                    selected
                      ?.assetName ?? "",
                });
              }}
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">
                Select To Asset
              </option>

              {toAssets.map((asset) => (
                <option
                  key={asset.id}
                  value={asset.id}
                >
                  {getAssetLabel(asset)}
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
                value={
                  transaction
                    .principalAmount || ""
                }
                onChange={(event) => {
                  const principalAmount =
                    Number(
                      event.target.value,
                    );

                  const amount =
                    principalAmount +
                    transaction
                      .interestAmount;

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
                value={
                  transaction
                    .interestAmount || ""
                }
                onChange={(event) => {
                  const interestAmount =
                    Number(
                      event.target.value,
                    );

                  const amount =
                    transaction
                      .principalAmount +
                    interestAmount;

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

        <Field
          label={
            showPrincipalInterest
              ? "Total EMI Amount"
              : "Amount"
          }
        >
          <input
            type="number"
            value={
              transaction.amount || ""
            }
            onChange={(event) =>
              setTransaction({
                ...transaction,
                amount: Number(
                  event.target.value,
                ),
              })
            }
            className={`w-full rounded border p-2 ${
              showPrincipalInterest
                ? "cursor-not-allowed bg-gray-100"
                : ""
            }`}
            readOnly={
              showPrincipalInterest
            }
          />
        </Field>

        <div className="md:col-span-2">
          <Field label="Remarks">
            <input
              type="text"
              value={transaction.remarks}
              onChange={(event) =>
                setTransaction({
                  ...transaction,
                  remarks:
                    event.target.value,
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
          className="cursor-pointer rounded-md bg-blue-600 px-5 py-2 font-semibold text-white shadow transition hover:bg-blue-700"
        >
          {transaction.id
            ? "Update Transaction"
            : "Add Transaction"}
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
