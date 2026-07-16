"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import { Asset } from "../../types/asset";
import { Liability } from "../../types/liability";
import { DueItem } from "../../types/due";

import {
  calculateDueAmount,
  getNextDueDate,
} from "../../utils/dueCalculations";

export type DueSettlementData = {
  paymentDate: string;

  fromAssetId: string;
  fromAssetName: string;

  toAssetId: string;
  toAssetName: string;

  toLiabilityId: string;
  toLiabilityName: string;

  amount: number;

  principalAmount: number;
  interestAmount: number;

  remarks: string;
};

type Props = {
  dueItem: DueItem;

  assets: Asset[];
  liabilities: Liability[];

  onSettle: (
    data: DueSettlementData,
  ) => void;

  onCancel: () => void;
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

export default function DueSettlementEntry({
  dueItem,
  assets,
  liabilities,
  onSettle,
  onCancel,
}: Props) {
  const activeAssets = assets.filter(
    (asset) => asset.status === "Active",
  );

  const personalAssets =
    activeAssets.filter(
      (asset) =>
        asset.assetGroup === "Personal",
    );

  const activeLiabilities =
    liabilities.filter(
      (liability) =>
        liability.status === "Active",
    );

  const legacyLiabilityId =
    getUniqueIdByName(
      activeLiabilities.map(
        (liability) => ({
          id: liability.id,
          name:
            liability.liabilityName,
        }),
      ),
      dueItem.linkedLiabilityName ||
        dueItem.linkedAssetName,
    );

  const initialLiabilityId =
    dueItem.linkedLiabilityId ||
    legacyLiabilityId;

  const existingLinkedLiability =
    activeLiabilities.find(
      (liability) =>
        liability.id ===
        initialLiabilityId,
    );

  const isLiabilityDue =
    dueItem.module === "Liability" ||
    Boolean(existingLinkedLiability);

  const isPersonalPayable =
    dueItem.module === "Personal" &&
    dueItem.dueType === "Payable";

  const isPersonalReceivable =
    dueItem.module === "Personal" &&
    dueItem.dueType === "Receivable";

  const dueAmount =
    calculateDueAmount(dueItem);

  const dueDate =
    getNextDueDate(dueItem);

  const [
    toLiabilityId,
    setToLiabilityId,
  ] = useState(
    initialLiabilityId,
  );

  const selectedLiability =
    activeLiabilities.find(
      (liability) =>
        liability.id ===
        toLiabilityId,
    );

  const isCreditCard =
    selectedLiability
      ?.liabilityType ===
    "Credit Card";

  const liabilityOptions =
    isCreditCard
      ? activeLiabilities.filter(
          (liability) =>
            liability.liabilityType ===
            "Credit Card",
        )
      : activeLiabilities;

  const needsPrincipalInterest =
    Boolean(
      isLiabilityDue &&
        selectedLiability &&
        !isCreditCard,
    );

  const showFromAsset =
    isLiabilityDue ||
    isPersonalPayable ||
    dueItem.dueType === "Payable" ||
    dueItem.title
      .toLowerCase()
      .includes("principal");

  const showToAsset =
    !isLiabilityDue &&
    !isPersonalPayable &&
    (isPersonalReceivable ||
      dueItem.dueType ===
        "Receivable");

  const linkedAssetId =
    dueItem.linkedAssetId ||
    getUniqueIdByName(
      activeAssets
        .filter(
          (asset) =>
            asset.assetGroup ===
            dueItem.module,
        )
        .map((asset) => ({
          id: asset.id,
          name: asset.assetName,
        })),
      dueItem.linkedAssetName,
    );

  const [paymentDate, setPaymentDate] =
    useState(
      new Date()
        .toISOString()
        .slice(0, 10),
    );

  const [
    fromAssetId,
    setFromAssetId,
  ] = useState(
    dueItem.dueType ===
        "Receivable" &&
      !isLiabilityDue &&
      dueItem.title
        .toLowerCase()
        .includes("principal")
      ? linkedAssetId
      : "",
  );

  const [toAssetId, setToAssetId] =
    useState("");

  const [
    principalAmount,
    setPrincipalAmount,
  ] = useState(
    needsPrincipalInterest
      ? dueAmount
      : 0,
  );

  const [
    interestAmount,
    setInterestAmount,
  ] = useState(0);

  const [amount, setAmount] =
    useState(dueAmount);

  const [remarks, setRemarks] =
    useState(
      `${dueItem.title} settlement for ${
        dueItem.partyName ||
        dueItem.linkedLiabilityName ||
        dueItem.linkedAssetName
      }`,
    );

  function handlePrincipalChange(
    value: number,
  ) {
    setPrincipalAmount(value);

    setAmount(
      value + interestAmount,
    );
  }

  function handleInterestChange(
    value: number,
  ) {
    setInterestAmount(value);

    setAmount(
      principalAmount + value,
    );
  }

  function handleSubmit() {
    if (!paymentDate) {
      alert(
        "Please select payment date.",
      );
      return;
    }

    if (
      isLiabilityDue &&
      !toLiabilityId
    ) {
      alert(
        "Please select To Liability.",
      );
      return;
    }

    if (
      showFromAsset &&
      !fromAssetId
    ) {
      alert(
        "Please select From Asset.",
      );
      return;
    }

    if (
      showToAsset &&
      !toAssetId
    ) {
      alert(
        "Please select To Asset.",
      );
      return;
    }

    if (
      fromAssetId &&
      toAssetId &&
      fromAssetId === toAssetId
    ) {
      alert(
        "From Asset and To Asset cannot be same.",
      );
      return;
    }

    if (amount <= 0) {
      alert(
        "Amount should be greater than zero.",
      );
      return;
    }

    if (needsPrincipalInterest) {
      if (principalAmount <= 0) {
        alert(
          "Principal amount is required.",
        );
        return;
      }

      if (interestAmount < 0) {
        alert(
          "Interest amount cannot be negative.",
        );
        return;
      }

      if (
        principalAmount +
          interestAmount !==
        amount
      ) {
        alert(
          "Principal + Interest should match total amount.",
        );
        return;
      }
    }

    const fromAsset =
      activeAssets.find(
        (asset) =>
          asset.id === fromAssetId,
      );

    const toAsset =
      activeAssets.find(
        (asset) =>
          asset.id === toAssetId,
      );

    const toLiability =
      activeLiabilities.find(
        (liability) =>
          liability.id ===
          toLiabilityId,
      );

    onSettle({
      paymentDate,

      fromAssetId:
        fromAsset?.id ?? "",

      fromAssetName:
        fromAsset?.assetName ?? "",

      toAssetId:
        toAsset?.id ?? "",

      toAssetName:
        toAsset?.assetName ?? "",

      toLiabilityId:
        toLiability?.id ?? "",

      toLiabilityName:
        toLiability
          ?.liabilityName ?? "",

      amount,

      principalAmount:
        needsPrincipalInterest
          ? principalAmount
          : 0,

      interestAmount:
        needsPrincipalInterest
          ? interestAmount
          : 0,

      remarks,
    });
  }

  return (
    <div className="mt-6 rounded-lg border bg-orange-50 p-5 shadow-sm">
      <h2 className="mb-4 text-2xl font-bold text-orange-700">
        Record Payment / Settle Due
      </h2>

      <div className="mb-5 grid gap-3 md:grid-cols-5">
        <div className="rounded border bg-white p-3">
          <p className="text-sm text-gray-500">
            Due Title
          </p>

          <p className="font-semibold">
            {dueItem.title || "-"}
          </p>
        </div>

        <div className="rounded border bg-white p-3">
          <p className="text-sm text-gray-500">
            Party
          </p>

          <p className="font-semibold">
            {dueItem.partyName || "-"}
          </p>
        </div>

        <div className="rounded border bg-white p-3">
          <p className="text-sm text-gray-500">
            {isLiabilityDue
              ? "Linked Liability"
              : "Linked Asset"}
          </p>

          <p className="font-semibold">
            {isLiabilityDue
              ? selectedLiability
                  ?.liabilityName ||
                dueItem
                  .linkedLiabilityName ||
                "-"
              : dueItem
                  .linkedAssetName ||
                "-"}
          </p>
        </div>

        <div className="rounded border bg-white p-3">
          <p className="text-sm text-gray-500">
            Due Date
          </p>

          <p className="font-semibold">
            {dueDate || "-"}
          </p>
        </div>

        <div className="rounded border bg-white p-3">
          <p className="text-sm text-gray-500">
            Due Amount
          </p>

          <p className="font-semibold">
            ₹
            {dueAmount.toLocaleString(
              "en-IN",
            )}
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        <Field label="Payment Date">
          <input
            type="date"
            value={paymentDate}
            onChange={(event) =>
              setPaymentDate(
                event.target.value,
              )
            }
            className="w-full cursor-pointer rounded border p-2"
          />
        </Field>

        {showFromAsset && (
          <Field label="From Asset">
            <select
              value={fromAssetId}
              onChange={(event) =>
                setFromAssetId(
                  event.target.value,
                )
              }
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">
                Select From Asset
              </option>

              {(isLiabilityDue ||
              isPersonalPayable
                ? personalAssets
                : activeAssets
              ).map((asset) => (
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

        {isLiabilityDue && (
          <Field label="To Liability">
            <select
              value={toLiabilityId}
              onChange={(event) => {
                const selected =
                  activeLiabilities.find(
                    (liability) =>
                      liability.id ===
                      event.target.value,
                  );

                setToLiabilityId(
                  event.target.value,
                );

                if (
                  selected
                    ?.liabilityType ===
                  "Credit Card"
                ) {
                  setPrincipalAmount(0);
                  setInterestAmount(0);
                }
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

        {showToAsset && (
          <Field label="To Asset">
            <select
              value={toAssetId}
              onChange={(event) =>
                setToAssetId(
                  event.target.value,
                )
              }
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">
                Select To Asset
              </option>

              {activeAssets.map(
                (asset) => (
                  <option
                    key={asset.id}
                    value={asset.id}
                  >
                    {getAssetLabel(asset)}
                  </option>
                ),
              )}
            </select>
          </Field>
        )}

        {needsPrincipalInterest && (
          <>
            <Field label="Principal Amount">
              <input
                type="number"
                value={
                  principalAmount || ""
                }
                onChange={(event) =>
                  handlePrincipalChange(
                    Number(
                      event.target.value,
                    ),
                  )
                }
                className="w-full rounded border p-2"
              />
            </Field>

            <Field label="Interest Amount">
              <input
                type="number"
                value={
                  interestAmount || ""
                }
                onChange={(event) =>
                  handleInterestChange(
                    Number(
                      event.target.value,
                    ),
                  )
                }
                className="w-full rounded border p-2"
              />
            </Field>
          </>
        )}

        <Field
          label={
            needsPrincipalInterest
              ? "Total EMI Amount"
              : "Amount"
          }
        >
          <input
            type="number"
            value={amount || ""}
            onChange={(event) =>
              setAmount(
                Number(
                  event.target.value,
                ),
              )
            }
            readOnly={
              needsPrincipalInterest
            }
            className={`w-full rounded border p-2 ${
              needsPrincipalInterest
                ? "cursor-not-allowed bg-gray-100"
                : ""
            }`}
          />
        </Field>

        <div className="md:col-span-2">
          <Field label="Remarks">
            <input
              type="text"
              value={remarks}
              onChange={(event) =>
                setRemarks(
                  event.target.value,
                )
              }
              className="w-full rounded border p-2"
            />
          </Field>
        </div>
      </div>

      <div className="mt-5 flex gap-3">
        <button
          onClick={handleSubmit}
          className="cursor-pointer rounded bg-orange-600 px-5 py-2 font-semibold text-white hover:bg-orange-700"
        >
          Save Payment
        </button>

        <button
          onClick={onCancel}
          className="cursor-pointer rounded bg-gray-600 px-5 py-2 font-semibold text-white hover:bg-gray-700"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
