import { DueItem } from "../types/due";

function validateDueItem(dueItem: DueItem): string | null {
  if (!dueItem.dueType) {
    return "Due type is required.";
  }

  if (!dueItem.module) {
    return "Module is required.";
  }

  if (!dueItem.title.trim()) {
    return "Title is required.";
  }

  if (!dueItem.partyName.trim()) {
    return "Party name is required.";
  }

  if (dueItem.module === "Liability" && !dueItem.linkedLiabilityName) {
    return "Linked liability is required.";
  }

  if (
    dueItem.module !== "Liability" &&
    dueItem.dueType === "Receivable" &&
    !dueItem.linkedAssetName
  ) {
    return "Linked asset is required for receivable dues.";
  }

  if (!dueItem.frequency) {
    return "Frequency is required.";
  }

  if (!dueItem.dueDate) {
    return "Due date is required.";
  }

  if (dueItem.amountType === "Fixed" && dueItem.amount <= 0) {
    return "Amount should be greater than zero.";
  }

  if (dueItem.amountType === "Percentage") {
    if (dueItem.baseAmount <= 0) {
      return "Base amount should be greater than zero.";
    }

    if (dueItem.percentage <= 0) {
      return "Percentage should be greater than zero.";
    }
  }

  if (
    dueItem.frequency !== "One Time" &&
    dueItem.endDate &&
    dueItem.endDate < dueItem.dueDate
  ) {
    return "End date cannot be before due date.";
  }

  return null;
}

export function saveDueItem(dueItem: DueItem, dueItems: DueItem[]): DueItem[] {
  const error = validateDueItem(dueItem);

  if (error) {
    throw new Error(error);
  }

  const now = new Date().toISOString();

  const dueDate = dueItem.dueDate || dueItem.startDate;
  const dueDay = new Date(dueDate).getDate();

  const cleanedDueItem: DueItem = {
    ...dueItem,
    dueDate,
    startDate: dueDate,
    dueDay,
    endDate: dueItem.frequency === "One Time" ? "" : dueItem.endDate,
  };

  if (!dueItem.id) {
    return [
      ...dueItems,
      {
        ...cleanedDueItem,
        id: crypto.randomUUID(),
        status: "Active",
        createdAt: now,
        updatedAt: now,
        deletedAt: "",
      },
    ];
  }

  return dueItems.map((item) =>
    item.id === dueItem.id
      ? {
          ...cleanedDueItem,
          updatedAt: now,
        }
      : item,
  );
}

export function deleteDueItem(id: string, dueItems: DueItem[]): DueItem[] {
  const now = new Date().toISOString();

  return dueItems.map((item) =>
    item.id === id
      ? {
          ...item,
          status: "Closed",
          updatedAt: now,
          deletedAt: now,
        }
      : item,
  );
}

export function settleDueItem(
  id: string,
  dueItems: DueItem[],
  nextDueDate: string,
  settlementTransactionId: string,
): DueItem[] {
  const now = new Date().toISOString();

  return dueItems.map((item) => {
    if (item.id !== id) {
      return item;
    }

    if (item.frequency === "One Time") {
      return {
        ...item,
        status: "Closed",
        lastSettledDueDate: item.dueDate,
        lastSettlementTransactionId: settlementTransactionId,
        updatedAt: now,
        deletedAt: now,
      };
    }

    return {
      ...item,
      dueDate: nextDueDate,
      startDate: nextDueDate,
      dueDay: new Date(nextDueDate).getDate(),
      lastSettledDueDate: item.dueDate,
      lastSettlementTransactionId: settlementTransactionId,
      updatedAt: now,
    };
  });
}
