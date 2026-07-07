"use client";

import { LedgerEntry } from "../../types/ledger";

type Props = {
  ledger: LedgerEntry[];
};

function formatDateTime(value: string) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function LedgerView({ ledger }: Props) {
  return (
    <div className="mt-8 rounded-lg border p-5">
      <h2 className="mb-4 text-2xl font-bold">Ledger</h2>

      {ledger.length === 0 ? (
        <p className="text-gray-500">No ledger entries found.</p>
      ) : (
        <table className="w-full border-collapse border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-2">Date</th>
              <th className="border p-2">Asset</th>
              <th className="border p-2">Narration</th>
              <th className="border p-2">Debit</th>
              <th className="border p-2">Credit</th>
              <th className="border p-2">Balance</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Last Updated</th>
            </tr>
          </thead>

          <tbody>
            {ledger.map((entry) => (
              <tr
                key={entry.id}
                className={
                  entry.status === "Edited"
                    ? "bg-green-50"
                    : entry.status === "Deleted"
                      ? "bg-red-50 text-red-700"
                      : ""
                }
              >
                <td className="border p-2">{entry.entryDate}</td>

                <td className="border p-2">{entry.assetName}</td>

                <td className="border p-2">{entry.narration}</td>

                <td className="border p-2 text-red-600">
                  {entry.debit > 0
                    ? `₹${entry.debit.toLocaleString("en-IN")}`
                    : ""}
                </td>

                <td className="border p-2 text-green-600">
                  {entry.credit > 0
                    ? `₹${entry.credit.toLocaleString("en-IN")}`
                    : ""}
                </td>

                <td className="border p-2 font-semibold">
                  {entry.status === "Deleted"
                    ? "-"
                    : `₹${entry.balance.toLocaleString("en-IN")}`}
                </td>

                <td
                  className={`border p-2 font-semibold ${
                    entry.status === "Edited"
                      ? "text-green-700"
                      : entry.status === "Deleted"
                        ? "text-red-700"
                        : ""
                  }`}
                >
                  {entry.status}
                </td>

                <td className="border p-2 text-sm text-gray-600">
                  {formatDateTime(entry.updatedAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
