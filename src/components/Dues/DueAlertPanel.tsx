import { DueItem } from "../../types/due";
import { getDueAlerts } from "../../utils/dueCalculations";

type Props = {
  dueItems: DueItem[];
  onOpenDue: (dueItem: DueItem) => void;
};

function formatDate(value: string) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleDateString(
    "en-IN",
    {
      dateStyle: "medium",
    },
  );
}

function getLinkedName(dueItem: DueItem) {
  if (dueItem.module === "Liability") {
    return (
      dueItem.linkedLiabilityName || "-"
    );
  }

  return dueItem.linkedAssetName || "-";
}

export default function DueAlertPanel({
  dueItems,
  onOpenDue,
}: Props) {
  const alerts = getDueAlerts(dueItems);

  if (alerts.length === 0) {
    return null;
  }

  return (
    <div className="mt-6 rounded-xl border bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold text-orange-700">
          Upcoming Dues & Reminders
        </h2>

        <p className="text-sm text-gray-500">
          {alerts.length} alert(s)
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {alerts.map((alert) => (
          <button
            type="button"
            key={alert.dueItem.id}
            onClick={() =>
              onOpenDue(alert.dueItem)
            }
            className={`cursor-pointer rounded-lg border p-4 text-left transition hover:shadow-md ${
              alert.status === "Overdue"
                ? "border-red-300 bg-red-50"
                : alert.status === "Due Today"
                  ? "border-orange-300 bg-orange-50"
                  : "border-yellow-300 bg-yellow-50"
            }`}
          >
            <div className="mb-2 flex items-center justify-between">
              <span
                className={`rounded px-2 py-1 text-xs font-semibold ${
                  alert.dueItem.dueType ===
                  "Receivable"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {alert.dueItem.dueType}
              </span>

              <span
                className={`text-sm font-semibold ${
                  alert.status === "Overdue"
                    ? "text-red-700"
                    : alert.status === "Due Today"
                      ? "text-orange-700"
                      : "text-yellow-700"
                }`}
              >
                {alert.status}
              </span>
            </div>

            <h3 className="font-bold">
              {alert.dueItem.title}
            </h3>

            <p className="text-sm text-gray-600">
              {alert.dueItem.partyName || "-"} /{" "}
              {getLinkedName(alert.dueItem)}
            </p>

            <div className="mt-3 flex items-end justify-between">
              <div>
                <p className="text-xs text-gray-500">
                  Due Date
                </p>

                <p className="font-semibold">
                  {formatDate(alert.dueDate)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-gray-500">
                  Amount
                </p>

                <p className="text-lg font-bold">
                  ₹
                  {alert.amount.toLocaleString(
                    "en-IN",
                  )}
                </p>
              </div>
            </div>

            <p className="mt-2 text-sm text-gray-600">
              {alert.daysRemaining < 0
                ? `${Math.abs(
                    alert.daysRemaining,
                  )} day(s) overdue`
                : alert.daysRemaining === 0
                  ? "Due today"
                  : `Due in ${alert.daysRemaining} day(s)`}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
