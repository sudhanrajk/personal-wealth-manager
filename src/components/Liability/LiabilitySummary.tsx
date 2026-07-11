import { Liability } from "../../types/liability";

type Props = {
  liabilities: Liability[];
};

export default function LiabilitySummary({ liabilities }: Props) {
  const activeLiabilities = liabilities.filter(
    (liability) => liability.status === "Active",
  );

  const closedLiabilities = liabilities.filter(
    (liability) => liability.status === "Closed",
  );

  const totalOpeningBalance = activeLiabilities.reduce(
    (sum, liability) => sum + liability.openingBalance,
    0,
  );

  const totalCurrentBalance = activeLiabilities.reduce(
    (sum, liability) => sum + liability.currentBalance,
    0,
  );

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-5">
      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Total Liabilities</p>
        <h2 className="text-2xl font-bold">{liabilities.length}</h2>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Active</p>
        <h2 className="text-2xl font-bold text-red-600">
          {activeLiabilities.length}
        </h2>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Closed</p>
        <h2 className="text-2xl font-bold">{closedLiabilities.length}</h2>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Opening Balance</p>
        <h2 className="text-2xl font-bold">
          ₹{totalOpeningBalance.toLocaleString("en-IN")}
        </h2>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Current Balance</p>
        <h2 className="text-2xl font-bold text-red-600">
          ₹{totalCurrentBalance.toLocaleString("en-IN")}
        </h2>
      </div>
    </div>
  );
}
