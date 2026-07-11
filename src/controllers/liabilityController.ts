import { Liability } from "../types/liability";

export function saveLiability(
  liability: Liability,
  liabilities: Liability[],
): Liability[] {
  const now = new Date().toISOString();

  if (!liability.id) {
    return [
      ...liabilities,
      {
        ...liability,
        id: crypto.randomUUID(),
        currentBalance: liability.openingBalance,
        status: "Active",
        createdAt: now,
        updatedAt: now,
        deletedAt: "",
      },
    ];
  }

  return liabilities.map((item) =>
    item.id === liability.id
      ? {
          ...liability,
          updatedAt: now,
        }
      : item,
  );
}

export function deleteLiability(
  id: string,
  liabilities: Liability[],
): Liability[] {
  const now = new Date().toISOString();

  return liabilities.map((item) =>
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
