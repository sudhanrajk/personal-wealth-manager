export type BaseEntity<TStatus extends string = string> = {
  id: string;
  status: TStatus;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
};

export function createRecord<T extends BaseEntity>(
  records: T[],
  record: T,
): T[] {
  return [...records, record];
}

export function updateRecord<T extends BaseEntity>(
  records: T[],
  record: T,
): T[] {
  return records.map((item) => (item.id === record.id ? record : item));
}

export function softDeleteRecord<T extends BaseEntity>(
  records: T[],
  id: string,
  status: T["status"],
): T[] {
  return records.map((item) => {
    if (item.id !== id) {
      return item;
    }

    return {
      ...item,
      status,
      updatedAt: new Date().toISOString(),
      deletedAt: new Date().toISOString(),
    } as T;
  });
}

export function restoreRecord<T extends BaseEntity>(
  records: T[],
  id: string,
): T[] {
  return records.map((item) =>
    item.id === id
      ? ({
          ...item,
          status: "Active",
          updatedAt: new Date().toISOString(),
          deletedAt: "",
        } as T)
      : item,
  );
}
