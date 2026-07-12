import { createClient } from "@/lib/supabase/client";
import type { LedgerEntry } from "@/types/ledger";

type LedgerRow = {
  id: string;
  transaction_id: string;

  entry_date: string;

  asset_group: string | null;
  asset_type: string | null;
  asset_name: string;

  narration: string | null;

  debit: number | string;
  credit: number | string;
  balance: number | string;

  status: "Created" | "Edited" | "Deleted";

  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

const LEDGER_COLUMNS = `
  id,
  transaction_id,
  entry_date,
  asset_group,
  asset_type,
  asset_name,
  narration,
  debit,
  credit,
  balance,
  status,
  created_at,
  updated_at,
  deleted_at
`;

function mapLedgerRow(row: LedgerRow): LedgerEntry {
  return {
    id: row.id,
    transactionId: row.transaction_id,

    entryDate: row.entry_date,

    assetGroup: row.asset_group ?? "",
    assetType: row.asset_type ?? "",
    assetName: row.asset_name,

    narration: row.narration ?? "",

    debit: Number(row.debit),
    credit: Number(row.credit),
    balance: Number(row.balance),

    status: row.status,

    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at ?? "",
  };
}

export async function getLedgerFromSupabase(): Promise<
  LedgerEntry[]
> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("ledger_entries")
    .select(LEDGER_COLUMNS)
    .order("entry_date", { ascending: true })
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(
      `Unable to load Ledger: ${error.message}`,
    );
  }

  return ((data ?? []) as LedgerRow[]).map(
    mapLedgerRow,
  );
}
