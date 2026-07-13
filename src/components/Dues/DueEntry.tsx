"use client";

import type {
  Dispatch,
  ReactNode,
  SetStateAction,
} from "react";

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

  setDueItem: Dispatch<
    SetStateAction<DueItem>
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
  return `${asset.assetName} — ${asset.assetGroup} / ${asset.assetType}`;
}

export default function DueEntry({
  dueItem,
  setDueItem,
  assets,
  liabilities,
  onSave,
  onClear,
}: Props) {
  const isLiabilityModule =
    dueItem.module === "Liability";

  const linkedAssets = assets.filter(
    (asset) =>
      asset.status === "Active" &&
      asset.assetGroup ===
        dueItem.module,
  );

  const linkedLiabilities =
    liabilities.filter(
      (liability) =>
        liability.status === "Active",
    );

  const selectedAssetId =
    dueItem.linkedAssetId ||
    getUniqueIdByName(
      linkedAssets.map((asset) => ({
        id: asset.id,
        name: asset.assetName,
      })),
      dueItem.linkedAssetName,
    );

  const selectedLiabilityId =
    dueItem.linkedLiabilityId ||
    getUniqueIdByName(
      linkedLiabilities.map(
        (liability) => ({
          id: liability.id,
          name:
            liability.liabilityName,
        }),
      ),
      dueItem.linkedLiabilityName,
    );

  const selectedLiability =
    linkedLiabilities.find(
      (liability) =>
        liability.id ===
        selectedLiabilityId,
    );

  const titleSuggestions =
    getDueTitleSuggestions(
      dueItem.module,
      dueItem.dueType,
      selectedLiability?.liabilityType,
    );

  function handleDueDateChange(
    value: string,
  ) {
    const dueDay = value
      ? new Date(value).getDate()
      : new Date().getDate();

    setDueItem({
      ...dueItem,
      dueDate: value,
      startDate: value,
      dueDay,
    });
  }

  return (
    <div className="mt-8 rounded-lg border bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-2xl font-bold">
        Due / Reminder Entry
      </h2>

      <datalist id="due-title-suggestions">
        {titleSuggestions.map(
          (title) => (
            <option
              key={title}
              value={title}
            />
          ),
        )}
      </datalist>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <Field label="Due Type">
          <select
            value={dueItem.dueType}
            onChange={(event) => {
              const nextDueItem = {
                ...dueItem,

                dueType:
                  event.target
                    .value as DueItem["dueType"],
              };

              setDueItem({
                ...nextDueItem,

                title:
                  dueItem.title ||
                  getDefaultDueTitle(
                    nextDueItem.module,
                    nextDueItem.dueType,
                    selectedLiability
                      ?.liabilityType,
                  ),
              });
            }}
            className="w-full cursor-pointer rounded border p-2"
          >
            {DUE_TYPES.map((item) => (
              <option key={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Module">
          <select
            value={dueItem.module}
            onChange={(event) => {
              const nextDueItem = {
                ...dueItem,

                module:
                  event.target
                    .value as DueItem["module"],

                dueType:
                  event.target.value ===
                  "Liability"
                    ? "Payable"
                    : dueItem.dueType,

                linkedAssetId: "",
                linkedAssetName: "",

                linkedLiabilityId: "",
                linkedLiabilityName: "",
              };

              setDueItem({
                ...nextDueItem,

                title:
                  dueItem.title ||
                  getDefaultDueTitle(
                    nextDueItem.module,
                    nextDueItem.dueType,
                  ),
              });
            }}
            className="w-full cursor-pointer rounded border p-2"
          >
            {DUE_MODULES.map((item) => (
              <option key={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>

        {!isLiabilityModule && (
          <Field label="Linked Asset">
            <select
              value={selectedAssetId}
              onChange={(event) => {
                const selected =
                  linkedAssets.find(
                    (asset) =>
                      asset.id ===
                      event.target.value,
                  );

                setDueItem({
                  ...dueItem,

                  linkedAssetId:
                    selected?.id ?? "",

                  linkedAssetName:
                    selected
                      ?.assetName ?? "",
                });
              }}
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">
                Select Asset
              </option>

              {linkedAssets.map(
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

        {isLiabilityModule && (
          <Field label="Linked Liability">
            <select
              value={selectedLiabilityId}
              onChange={(event) => {
                const selected =
                  linkedLiabilities.find(
                    (liability) =>
                      liability.id ===
                      event.target.value,
                  );

                const nextDueItem: DueItem =
                  {
                    ...dueItem,

                    linkedLiabilityId:
                      selected?.id ?? "",

                    linkedLiabilityName:
                      selected
                        ?.liabilityName ??
                      "",

                    partyName:
                      selected
                        ?.lenderName ||
                      dueItem.partyName,

                    amount:
                      selected
                        ?.emiAmount ||
                      dueItem.amount,

                    dueDate:
                      selected
                        ?.dueDate ||
                      dueItem.dueDate,

                    startDate:
                      selected
                        ?.dueDate ||
                      dueItem.startDate,

                    dueDay:
                      selected?.dueDate
                        ? new Date(
                            selected.dueDate,
                          ).getDate()
                        : dueItem.dueDay,
                  };

                setDueItem({
                  ...nextDueItem,

                  title:
                    dueItem.title ||
                    getDefaultDueTitle(
                      nextDueItem.module,
                      nextDueItem.dueType,
                      selected
                        ?.liabilityType,
                    ),
                });
              }}
              className="w-full cursor-pointer rounded border p-2"
            >
              <option value="">
                Select Liability
              </option>

              {linkedLiabilities.map(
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

        <Field label="Party Name">
          <input
            type="text"
            value={dueItem.partyName}
            onChange={(event) =>
              setDueItem({
                ...dueItem,
                partyName:
                  event.target.value,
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
            onChange={(event) =>
              setDueItem({
                ...dueItem,
                title:
                  event.target.value,
              })
            }
            className="w-full rounded border p-2"
          />
        </Field>

        <Field label="Amount Type">
          <select
            value={dueItem.amountType}
            onChange={(event) =>
              setDueItem({
                ...dueItem,

                amountType:
                  event.target
                    .value as DueItem["amountType"],
              })
            }
            className="w-full cursor-pointer rounded border p-2"
          >
            {DUE_AMOUNT_TYPES.map(
              (item) => (
                <option key={item}>
                  {item}
                </option>
              ),
            )}
          </select>
        </Field>

        {dueItem.amountType ===
          "Fixed" && (
          <Field label="Amount">
            <input
              type="number"
              value={
                dueItem.amount || ""
              }
              onChange={(event) =>
                setDueItem({
                  ...dueItem,

                  amount: Number(
                    event.target.value,
                  ),
                })
              }
              className="w-full rounded border p-2"
            />
          </Field>
        )}

        {dueItem.amountType ===
          "Percentage" && (
          <>
            <Field label="Base Amount">
              <input
                type="number"
                value={
                  dueItem.baseAmount ||
                  ""
                }
                onChange={(event) =>
                  setDueItem({
                    ...dueItem,

                    baseAmount: Number(
                      event.target.value,
                    ),
                  })
                }
                className="w-full rounded border p-2"
              />
            </Field>

            <Field label="Percentage">
              <input
                type="number"
                value={
                  dueItem.percentage ||
                  ""
                }
                onChange={(event) =>
                  setDueItem({
                    ...dueItem,

                    percentage: Number(
                      event.target.value,
                    ),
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
            onChange={(event) =>
              setDueItem({
                ...dueItem,

                frequency:
                  event.target
                    .value as DueItem["frequency"],

                endDate:
                  event.target.value ===
                  "One Time"
                    ? ""
                    : dueItem.endDate,
              })
            }
            className="w-full cursor-pointer rounded border p-2"
          >
            {DUE_FREQUENCIES.map(
              (item) => (
                <option key={item}>
                  {item}
                </option>
              ),
            )}
          </select>
        </Field>

        <Field label="Due Date">
          <input
            type="date"
            value={
              dueItem.dueDate ||
              dueItem.startDate
            }
            onChange={(event) =>
              handleDueDateChange(
                event.target.value,
              )
            }
            className="w-full cursor-pointer rounded border p-2"
          />
        </Field>

        {dueItem.frequency !==
          "One Time" && (
          <Field label="End Date">
            <input
              type="date"
              value={dueItem.endDate}
              onChange={(event) =>
                setDueItem({
                  ...dueItem,

                  endDate:
                    event.target.value,
                })
              }
              className="w-full cursor-pointer rounded border p-2"
            />
          </Field>
        )}

        <Field label="Reminder Days Before">
          <input
            type="number"
            value={
              dueItem
                .reminderDaysBefore ||
              ""
            }
            onChange={(event) =>
              setDueItem({
                ...dueItem,

                reminderDaysBefore:
                  Number(
                    event.target.value,
                  ),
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
              onChange={(event) =>
                setDueItem({
                  ...dueItem,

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
          className="cursor-pointer rounded-md bg-orange-600 px-5 py-2 font-semibold text-white shadow transition hover:bg-orange-700"
        >
          {dueItem.id
            ? "Update Due"
            : "Add Due"}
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
