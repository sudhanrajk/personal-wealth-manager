import { DueItem } from "../../types/due";
import { calculateDueAmount, getDueAlert } from "../../utils/dueCalculations";

type Props = {
  dueItems: DueItem[];
};

export default function DueSummary({ dueItems }: Props) {
  const activeDues = dueItems.filter((dueItem) => dueItem.status === "Active");

  const receivables = activeDues.filter(
    (dueItem) => dueItem.dueType === "Receivable",
  );

  const payables = activeDues.filter(
    (dueItem) => dueItem.dueType === "Payable",
  );

  const overdue = activeDues.filter(
    (dueItem) => getDueAlert(dueItem).status === "Overdue",
  );

  const receivableAmount = receivables.reduce(
    (sum, dueItem) => sum + calculateDueAmount(dueItem),
    0,
  );

  const payableAmount = payables.reduce(
    (sum, dueItem) => sum + calculateDueAmount(dueItem),
    0,
  );

  const overdueAmount = overdue.reduce(
    (sum, dueItem) => sum + calculateDueAmount(dueItem),
    0,
  );

  return (
    <div className="mt-6 grid gap-4 md:grid-cols-4">
      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Active Dues</p>
        <h2 className="text-2xl font-bold">{activeDues.length}</h2>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Receivables</p>
        <h2 className="text-2xl font-bold text-green-600">
          ₹{receivableAmount.toLocaleString("en-IN")}
        </h2>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Payables</p>
        <h2 className="text-2xl font-bold text-red-600">
          ₹{payableAmount.toLocaleString("en-IN")}
        </h2>
      </div>

      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-500">Overdue</p>
        <h2 className="text-2xl font-bold text-orange-600">
          ₹{overdueAmount.toLocaleString("en-IN")}
        </h2>
      </div>
    </div>
  );
}
