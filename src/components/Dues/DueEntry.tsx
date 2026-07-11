"use client";

import type { Dispatch, ReactNode, SetStateAction } from "react";
import { getPrimaryButtonClass } from "../../constants/theme";
import { Asset } from "../../types/asset";
import { DueItem } from "../../types/due";
import { Liability } from "../../types/liability";
import {
  DUE_AMOUNT_TYPES,
  DUE_FREQUENCIES,
  DUE_MODULES,
  DUE_TYPES,
} from "../../constants/due";
import {
  getDefaultDueTitle,
  getDueTitleSuggestions,
} from "../../constants/dueCatalog";

type Props = {
  dueItem: DueItem;
  setDueItem: Dispatch<SetStateAction<DueItem>>;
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

export default function DueEntry({
  dueItem,
  setDueItem,
  assets,
  liabilities,
  onSave,
  onClear,
}: Props) {
  const isLiabilityModule = dueItem.module === "Liability";

  const linkedAssets = assets.filter(
    (asset) => asset.status === "Active" && asset.assetGroup === dueItem.module,
  );

  const linkedLiabilities = liabilities.filter(
    (liability) => liability.status === "Active",
  );

  const selectedLiability = linkedLiabilities.find(
    (liability) => liability.liabilityName === dueItem.linkedLiabilityName,
  );

  const titleSuggestions = getDueTitleSuggestions(
    dueItem.module,
    dueItem.dueType,
    selectedLiability?.liabilityType,
  );

  function handleDueDateChange(value: string) {
    const dueDay = value ? new Date(value).getDate() : new Date().getDate();

    setDueItem({
      ...dueItem,
      dueDate: value,
      startDate: value,
      dueDay,
    });
  }

  return (
    <div className="mt-8 rounded-lg border bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-2xl font-bold">Due / Reminder Entry</h2>

      <datalist id="due-title-suggestions">
        {titleSuggestions.map((title) => (
          <option key={title} value={title} />
        ))}
      </datalist>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <Field label="Due Type">
          <select
            value={dueItem.dueType}
            onChange={(e) => {
              const nextDueItem = {
                ...dueItem,
                dueType: e.target.value as DueItem["dueType"],
              };

              setDueItem({
                ...nextDueItem,
                title:
                  dueItem.title ||
                  getDefaultDueTitle(
                    nextDueItem.module,
                    nextDueItem.dueType,
                    selectedLiability?.liabilityType,
                  ),
              });
            }}
            className="w-full cursor-pointer rounded border p-2"
          >
            {DUE_TYPES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </Field>

        <Field label="Module">
          <select
            value={dueItem.module}
            onChange={(e) => {
              const nextDueItem = {
                ...dueItem,
                module: e.target.value as DueItem["module"],
                dueType:
                  e.target.value === "Liability" ? "Payable" : dueItem.dueType,
                linkedAssetName: "",
                linkedLiabilityName: "",
              };

              setDueItem({
                ...nextDueItem,
                title:
                  dueItem.title ||
                  getDefaultDueTitle(nextDueItem.module, nextDueItem.dueType),
              });
            }}
            className="w-full cursor-pointer rounded border p-2"
          >
            {DUE_MODULES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </Field>

        {!isLiabilityModule && (
          <Field label="Linked Asset">
            <select
              value={dueItem.linkedAssetName || ""}
              onChange={(e) =>
                setDueItem({
                  ...dueItem,
                  linkedAssetName: e.target.value,
                })
              }
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">Select Asset</option>

              {linkedAssets.map((asset) => (
                <option key={asset.id} value={asset.assetName}>
                  {asset.assetName}
                </option>
              ))}
            </select>
          </Field>
        )}

        {isLiabilityModule && (
          <Field label="Linked Liability">
            <select
              value={dueItem.linkedLiabilityName || ""}
              onChange={(e) => {
                const selected = linkedLiabilities.find(
                  (liability) => liability.liabilityName === e.target.value,
                );

                const nextDueItem: DueItem = {
                  ...dueItem,
                  linkedLiabilityName: e.target.value,
                  partyName: selected?.lenderName || dueItem.partyName,
                  amount: selected?.emiAmount || dueItem.amount,
                  dueDate: selected?.dueDate || dueItem.dueDate,
                  startDate: selected?.dueDate || dueItem.startDate,
                  dueDay: selected?.dueDate
                    ? new Date(selected.dueDate).getDate()
                    : dueItem.dueDay,
                };

                setDueItem({
                  ...nextDueItem,
                  title:
                    dueItem.title ||
                    getDefaultDueTitle(
                      nextDueItem.module,
                      nextDueItem.dueType,
                      selected?.liabilityType,
                    ),
                });
              }}
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">Select Liability</option>

              {linkedLiabilities.map((liability) => (
                <option key={liability.id} value={liability.liabilityName}>
                  {liability.liabilityName}
                </option>
              ))}
            </select>
          </Field>
        )}

        <Field label="Party Name">
          <input
            type="text"
            value={dueItem.partyName}
            onChange={(e) =>
              setDueItem({
                ...dueItem,
                partyName: e.target.value,
              })
            }
            className="w-full rounded border p-2"
          />
        </Field>

        <Field label="Title">
          <input
            type="text"
            list="due-title-suggestions"
            value={dueItem.title}
            onChange={(e) =>
              setDueItem({
                ...dueItem,
                title: e.target.value,
              })
            }
            className="w-full rounded border p-2"
          />
        </Field>

        <Field label="Amount Type">
          <select
            value={dueItem.amountType}
            onChange={(e) =>
              setDueItem({
                ...dueItem,
                amountType: e.target.value as DueItem["amountType"],
              })
            }
            className="w-full cursor-pointer rounded border p-2"
          >
            {DUE_AMOUNT_TYPES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </Field>

        {dueItem.amountType === "Fixed" && (
          <Field label="Amount">
            <input
              type="number"
              value={dueItem.amount || ""}
              onChange={(e) =>
                setDueItem({
                  ...dueItem,
                  amount: Number(e.target.value),
                })
              }
              className="w-full rounded border p-2"
            />
          </Field>
        )}

        {dueItem.amountType === "Percentage" && (
          <>
            <Field label="Base Amount">
              <input
                type="number"
                value={dueItem.baseAmount || ""}
                onChange={(e) =>
                  setDueItem({
                    ...dueItem,
                    baseAmount: Number(e.target.value),
                  })
                }
                className="w-full rounded border p-2"
              />
            </Field>

            <Field label="Percentage">
              <input
                type="number"
                value={dueItem.percentage || ""}
                onChange={(e) =>
                  setDueItem({
                    ...dueItem,
                    percentage: Number(e.target.value),
                  })
                }
                className="w-full rounded border p-2"
              />
            </Field>
          </>
        )}

        <Field label="Frequency">
          <select
            value={dueItem.frequency}
            onChange={(e) =>
              setDueItem({
                ...dueItem,
                frequency: e.target.value as DueItem["frequency"],
                endDate: e.target.value === "One Time" ? "" : dueItem.endDate,
              })
            }
            className="w-full cursor-pointer rounded border p-2"
          >
            {DUE_FREQUENCIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </Field>

        <Field label="Due Date">
          <input
            type="date"
            value={dueItem.dueDate || dueItem.startDate}
            onChange={(e) => handleDueDateChange(e.target.value)}
            className="w-full cursor-pointer rounded border p-2"
          />
        </Field>

        {dueItem.frequency !== "One Time" && (
          <Field label="End Date">
            <input
              type="date"
              value={dueItem.endDate}
              onChange={(e) =>
                setDueItem({
                  ...dueItem,
                  endDate: e.target.value,
                })
              }
              className="w-full cursor-pointer rounded border p-2"
            />
          </Field>
        )}

        <Field label="Reminder Days Before">
          <input
            type="number"
            value={dueItem.reminderDaysBefore || ""}
            onChange={(e) =>
              setDueItem({
                ...dueItem,
                reminderDaysBefore: Number(e.target.value),
              })
            }
            className="w-full rounded border p-2"
          />
        </Field>

        <div className="md:col-span-2">
          <Field label="Remarks">
            <input
              type="text"
              value={dueItem.remarks}
              onChange={(e) =>
                setDueItem({
                  ...dueItem,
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
          className={getPrimaryButtonClass("dues")}
        >
          {dueItem.id ? "Update Due" : "Add Due"}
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
