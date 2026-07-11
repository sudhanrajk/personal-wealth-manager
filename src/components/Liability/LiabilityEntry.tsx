"use client";

import { Liability } from "../../types/liability";
import { getPrimaryButtonClass } from "../../constants/theme";
import { LIABILITY_GROUPS, LIABILITY_TYPES } from "../../constants/liability";

type Props = {
  liability: Liability;
  setLiability: React.Dispatch<React.SetStateAction<Liability>>;
  onSave: () => void;
  onClear: () => void;
};

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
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

export default function LiabilityEntry({
  liability,
  setLiability,
  onSave,
  onClear,
}: Props) {
  const isEditing = liability.id !== "";

  return (
    <div className="mt-8 rounded-lg border bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-2xl font-bold">Liability Entry</h2>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <Field label="Liability Group">
          <select
            value={liability.liabilityGroup}
            onChange={(e) =>
              setLiability({
                ...liability,
                liabilityGroup: e.target.value as Liability["liabilityGroup"],
              })
            }
            className="w-full cursor-pointer rounded border p-2"
            disabled={isEditing}
          >
            {LIABILITY_GROUPS.map((group) => (
              <option key={group}>{group}</option>
            ))}
          </select>
        </Field>

        <Field label="Liability Type">
          <select
            value={liability.liabilityType}
            onChange={(e) =>
              setLiability({
                ...liability,
                liabilityType: e.target.value as Liability["liabilityType"],
              })
            }
            className="w-full cursor-pointer rounded border p-2"
            disabled={isEditing}
          >
            {LIABILITY_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </Field>

        <Field label="Liability Name">
          <input
            type="text"
            value={liability.liabilityName}
            onChange={(e) =>
              setLiability({
                ...liability,
                liabilityName: e.target.value,
              })
            }
            className="w-full rounded border p-2"
          />
        </Field>

        <Field label="Lender / Bank Name">
          <input
            type="text"
            value={liability.lenderName}
            onChange={(e) =>
              setLiability({
                ...liability,
                lenderName: e.target.value,
              })
            }
            className="w-full rounded border p-2"
          />
        </Field>

        <Field label="Opening Date">
          <input
            type="date"
            value={liability.openingDate}
            onChange={(e) =>
              setLiability({
                ...liability,
                openingDate: e.target.value,
              })
            }
            className="w-full cursor-pointer rounded border p-2"
          />
        </Field>

        <Field label="Opening Balance">
          <input
            type="number"
            value={liability.openingBalance || ""}
            onChange={(e) => {
              const openingBalance = Number(e.target.value);

              setLiability({
                ...liability,
                openingBalance,
                currentBalance: isEditing
                  ? liability.currentBalance
                  : openingBalance,
              });
            }}
            className="w-full rounded border p-2"
            disabled={isEditing}
          />
        </Field>

        <Field label="Current Balance">
          <input
            type="number"
            value={liability.currentBalance || ""}
            readOnly
            className="w-full cursor-not-allowed rounded border bg-gray-100 p-2"
          />
        </Field>

        <Field label="Interest Rate %">
          <input
            type="number"
            value={liability.interestRate || ""}
            onChange={(e) =>
              setLiability({
                ...liability,
                interestRate: Number(e.target.value),
              })
            }
            className="w-full rounded border p-2"
          />
        </Field>

        <Field label="EMI / Due Amount">
          <input
            type="number"
            value={liability.emiAmount || ""}
            onChange={(e) =>
              setLiability({
                ...liability,
                emiAmount: Number(e.target.value),
              })
            }
            className="w-full rounded border p-2"
          />
        </Field>

        <Field label="Due Date">
          <input
            type="date"
            value={liability.dueDate || ""}
            onChange={(e) =>
              setLiability({
                ...liability,
                dueDate: e.target.value,
              })
            }
            className="w-full cursor-pointer rounded border p-2"
          />
        </Field>

        <div className="md:col-span-2">
          <Field label="Remarks">
            <input
              type="text"
              value={liability.remarks}
              onChange={(e) =>
                setLiability({
                  ...liability,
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
          className={getPrimaryButtonClass("liabilities")}
        >
          {liability.id ? "Update Liability" : "Add Liability"}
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
