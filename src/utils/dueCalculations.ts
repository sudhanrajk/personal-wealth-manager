import { DueItem } from "../types/due";

export type DueAlertStatus = "Overdue" | "Due Today" | "Upcoming" | "Not Due";

export type DueAlert = {
  dueItem: DueItem;
  dueDate: string;
  amount: number;
  daysRemaining: number;
  status: DueAlertStatus;
};

export function calculateDueAmount(dueItem: DueItem): number {
  if (dueItem.amountType === "Fixed") {
    return dueItem.amount;
  }

  return (dueItem.baseAmount * dueItem.percentage) / 100;
}

function addMonths(date: Date, months: number) {
  const newDate = new Date(date);
  const originalDay = newDate.getDate();

  newDate.setMonth(newDate.getMonth() + months);

  if (newDate.getDate() !== originalDay) {
    newDate.setDate(0);
  }

  return newDate;
}

function toDateString(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function getNextDueDate(dueItem: DueItem): string {
  return dueItem.dueDate || dueItem.startDate;
}

export function getFollowingDueDate(dueItem: DueItem): string {
  const currentDueDate = new Date(getNextDueDate(dueItem));

  if (dueItem.frequency === "Monthly") {
    return toDateString(addMonths(currentDueDate, 1));
  }

  if (dueItem.frequency === "Quarterly") {
    return toDateString(addMonths(currentDueDate, 3));
  }

  if (dueItem.frequency === "Yearly") {
    return toDateString(addMonths(currentDueDate, 12));
  }

  return getNextDueDate(dueItem);
}

export function getDueAlert(
  dueItem: DueItem,
  referenceDate = new Date(),
): DueAlert {
  const dueDate = getNextDueDate(dueItem);
  const dueAmount = calculateDueAmount(dueItem);

  const due = new Date(dueDate);
  const reference = new Date(referenceDate.toISOString().slice(0, 10));

  const diffTime = due.getTime() - reference.getTime();
  const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  let status: DueAlertStatus = "Not Due";

  if (daysRemaining < 0) {
    status = "Overdue";
  } else if (daysRemaining === 0) {
    status = "Due Today";
  } else if (daysRemaining <= dueItem.reminderDaysBefore) {
    status = "Upcoming";
  }

  return {
    dueItem,
    dueDate,
    amount: dueAmount,
    daysRemaining,
    status,
  };
}

export function getDueAlerts(dueItems: DueItem[]): DueAlert[] {
  return dueItems
    .filter((dueItem) => dueItem.status === "Active")
    .map((dueItem) => getDueAlert(dueItem))
    .filter((alert) => alert.status !== "Not Due")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export function getUpcomingReceivables(dueItems: DueItem[]) {
  return getDueAlerts(dueItems).filter(
    (alert) => alert.dueItem.dueType === "Receivable",
  );
}

export function getUpcomingPayables(dueItems: DueItem[]) {
  return getDueAlerts(dueItems).filter(
    (alert) => alert.dueItem.dueType === "Payable",
  );
}

export function getOverdueDues(dueItems: DueItem[]) {
  return getDueAlerts(dueItems).filter((alert) => alert.status === "Overdue");
}
