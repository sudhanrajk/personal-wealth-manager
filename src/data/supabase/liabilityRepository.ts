import { createClient } from "@/lib/supabase/client";
import type { Liability } from "@/types/liability";

type LiabilityRow = {
  id: string;
  liability_group: Liability["liabilityGroup"];
  liability_type: Liability["liabilityType"];
  liability_name: string;
  lender_name: string | null;
  opening_date: string;
  opening_balance: number | string;
  current_balance: number | string;
  interest_rate: number | string;
  emi_amount: number | string;
  due_date: string | null;
  remarks: string | null;
  status: "Active" | "Closed";
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

const LIABILITY_COLUMNS = `
  id,
  liability_group,
  liability_type,
  liability_name,
  lender_name,
  opening_date,
  opening_balance,
  current_balance,
  interest_rate,
  emi_amount,
  due_date,
  remarks,
  status,
  created_at,
  updated_at,
  deleted_at
`;

function mapLiabilityRow(row: LiabilityRow): Liability {
  return {
    id: row.id,
    liabilityGroup: row.liability_group,
    liabilityType: row.liability_type,
    liabilityName: row.liability_name,
    lenderName: row.lender_name ?? "",
    openingDate: row.opening_date,
    openingBalance: Number(row.opening_balance),
    currentBalance: Number(row.current_balance),
    interestRate: Number(row.interest_rate),
    emiAmount: Number(row.emi_amount),
    dueDate: row.due_date ?? "",
    remarks: row.remarks ?? "",
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at ?? "",
  };
}

function getLiabilityErrorMessage(
  operation: string,
  error: {
    message: string;
    code?: string;
  },
) {
  if (error.code === "23505") {
    return "A Liability with the same name already exists.";
  }

  return `Unable to ${operation} Liability: ${error.message}`;
}

export async function getLiabilitiesFromSupabase(): Promise<Liability[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("liabilities")
    .select(LIABILITY_COLUMNS)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(getLiabilityErrorMessage("load", error));
  }

  return ((data ?? []) as LiabilityRow[]).map(mapLiabilityRow);
}

export async function saveLiabilityToSupabase(
  liability: Liability,
): Promise<Liability> {
  const supabase = createClient();

  const liabilityName = liability.liabilityName.trim();

  if (!liabilityName) {
    throw new Error("Liability name is required.");
  }

  if (!liability.liabilityGroup) {
    throw new Error("Liability group is required.");
  }

  if (!liability.liabilityType) {
    throw new Error("Liability type is required.");
  }

  if (!liability.openingDate) {
    throw new Error("Opening date is required.");
  }

  if (liability.openingBalance < 0) {
    throw new Error("Opening balance cannot be negative.");
  }

  /*
   * Create a new Liability.
   *
   * Supabase generates:
   * - id
   * - user_id
   * - created_at
   * - updated_at
   */
  if (!liability.id) {
    const { data, error } = await supabase
      .from("liabilities")
      .insert({
        liability_group: liability.liabilityGroup,
        liability_type: liability.liabilityType,
        liability_name: liabilityName,
        lender_name: liability.lenderName.trim() || null,
        opening_date: liability.openingDate,
        opening_balance: liability.openingBalance,
        current_balance: liability.openingBalance,
        interest_rate: liability.interestRate,
        emi_amount: liability.emiAmount,
        due_date: liability.dueDate || null,
        remarks: liability.remarks.trim() || null,
        status: "Active",
        deleted_at: null,
      })
      .select(LIABILITY_COLUMNS)
      .single();

    if (error) {
      throw new Error(getLiabilityErrorMessage("create", error));
    }

    return mapLiabilityRow(data as LiabilityRow);
  }

  /*
   * Edit an existing Liability.
   *
   * These are not changed here:
   * - Liability group
   * - Liability type
   * - Opening date
   * - Opening balance
   * - Current balance
   *
   * Current balance will later be changed only by
   * Liability Transactions.
   */
  const { data, error } = await supabase
    .from("liabilities")
    .update({
      liability_name: liabilityName,
      lender_name: liability.lenderName.trim() || null,
      interest_rate: liability.interestRate,
      emi_amount: liability.emiAmount,
      due_date: liability.dueDate || null,
      remarks: liability.remarks.trim() || null,
      status: liability.status,
      deleted_at:
        liability.status === "Closed"
          ? liability.deletedAt || new Date().toISOString()
          : null,
    })
    .eq("id", liability.id)
    .select(LIABILITY_COLUMNS)
    .single();

  if (error) {
    throw new Error(getLiabilityErrorMessage("update", error));
  }

  return mapLiabilityRow(data as LiabilityRow);
}

export async function closeLiabilityInSupabase(id: string): Promise<Liability> {
  const supabase = createClient();

  if (!id) {
    throw new Error("Liability ID is required.");
  }

  const { data, error } = await supabase
    .from("liabilities")
    .update({
      status: "Closed",
      deleted_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select(LIABILITY_COLUMNS)
    .single();

  if (error) {
    throw new Error(getLiabilityErrorMessage("close", error));
  }

  return mapLiabilityRow(data as LiabilityRow);
}
