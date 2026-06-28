"use client";

import { LedgerEntry } from "../../constants/ledger";

type Props = {
  ledger: LedgerEntry[];
};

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
            </tr>
          </thead>

          <tbody>
            {ledger.map((entry) => (
              <tr key={entry.id}>
                <td className="border p-2">{entry.date}</td>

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
                  ₹{entry.balance.toLocaleString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}