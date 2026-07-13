import { createClient } from "../../lib/supabase/client";

import type { Asset } from "../../types/asset";
import type { DueItem } from "../../types/due";
import type { Liability } from "../../types/liability";
import type { Transaction } from "../../types/transaction";

import { validateTransaction } from "../../postingEngine/validateTransaction";

import {
  getTransactionRule,
  type LiabilityEffect,
} from "../../utils/transactionRules";

type DueRow = {
  id: string;

  due_type:
    | "Receivable"
    | "Payable";

  module: DueItem["module"];

  linked_asset_id: string | null;
  linked_asset_name: string | null;

  linked_liability_id:
    | string
    | null;

  linked_liability_name:
    | string
    | null;

  party_name: string | null;
  title: string;

  amount_type:
    | "Fixed"
    | "Percentage";

  amount: number | string;
  percentage: number | string;
  base_amount: number | string;

  frequency:
    DueItem["frequency"];

  due_day:
    | number
    | string
    | null;

  due_date: string;
  start_date: string;
  end_date: string | null;

  reminder_days_before:
    | number
    | string;

  status: "Active" | "Closed";

  last_generated_month:
    | string
    | null;

  last_settled_due_date:
    | string
    | null;

  last_settlement_transaction_id:
    | string
    | null;

  remarks: string | null;

  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

const DUE_COLUMNS = `
  id,
  due_type,
  module,
  linked_asset_id,
  linked_asset_name,
  linked_liability_id,
  linked_liability_name,
  party_name,
  title,
  amount_type,
  amount,
  percentage,
  base_amount,
  frequency,
  due_day,
  due_date,
  start_date,
  end_date,
  reminder_days_before,
  status,
  last_generated_month,
  last_settled_due_date,
  last_settlement_transaction_id,
  remarks,
  created_at,
  updated_at,
  deleted_at
`;

function mapDueRow(
  row: DueRow,
): DueItem {
  return {
    id: row.id,

    dueType: row.due_type,
    module: row.module,

    linkedAssetId:
      row.linked_asset_id ?? "",

    linkedAssetName:
      row.linked_asset_name ?? "",

    linkedLiabilityId:
      row.linked_liability_id ?? "",

    linkedLiabilityName:
      row.linked_liability_name ?? "",

    partyName:
      row.party_name ?? "",

    title: row.title,

    amountType:
      row.amount_type,

    amount: Number(row.amount),

    percentage: Number(
      row.percentage,
    ),

    baseAmount: Number(
      row.base_amount,
    ),

    frequency: row.frequency,

    dueDay: Number(
      row.due_day ?? 0,
    ),

    dueDate: row.due_date,
    startDate: row.start_date,

    endDate:
      row.end_date ?? "",

    reminderDaysBefore:
      Number(
        row.reminder_days_before,
      ),

    status: row.status,

    lastGeneratedMonth:
      row.last_generated_month ?? "",

    lastSettledDueDate:
      row.last_settled_due_date ?? "",

    lastSettlementTransactionId:
      row.last_settlement_transaction_id ??
      "",

    remarks:
      row.remarks ?? "",

    createdAt: row.created_at,
    updatedAt: row.updated_at,

    deletedAt:
      row.deleted_at ?? "",
  };
}

function getRpcDueRow(
  data: unknown,
): DueRow {
  const row = Array.isArray(data)
    ? data[0]
    : data;

  if (
    !row ||
    typeof row !== "object"
  ) {
    throw new Error(
      "Supabase completed the request but did not return the Due.",
    );
  }

  return row as DueRow;
}

function resolveAsset(
  assets: Asset[],
  assetId: string,
  assetName: string,
  module?: DueItem["module"],
) {
  const activeAssets = assets.filter(
    (asset) =>
      asset.status === "Active" &&
      (!module ||
        module === "Liability" ||
        asset.assetGroup === module),
  );

  if (assetId) {
    const selected =
      activeAssets.find(
        (asset) =>
          asset.id === assetId,
      );

    if (!selected) {
      throw new Error(
        "Linked Asset is invalid or inactive.",
      );
    }

    return selected;
  }

  if (!assetName) {
    return undefined;
  }

  const matches = activeAssets.filter(
    (asset) =>
      asset.assetName === assetName,
  );

  if (matches.length === 1) {
    return matches[0];
  }

  if (matches.length > 1) {
    throw new Error(
      "Linked Asset name is ambiguous. Select the Asset again so PWM can save its UUID.",
    );
  }

  throw new Error(
    "Linked Asset is invalid or inactive.",
  );
}

function resolveLiability(
  liabilities: Liability[],
  liabilityId: string,
  liabilityName: string,
) {
  const activeLiabilities =
    liabilities.filter(
      (liability) =>
        liability.status === "Active",
    );

  if (liabilityId) {
    const selected =
      activeLiabilities.find(
        (liability) =>
          liability.id === liabilityId,
      );

    if (!selected) {
      throw new Error(
        "Linked Liability is invalid or inactive.",
      );
    }

    return selected;
  }

  if (!liabilityName) {
    return undefined;
  }

  const matches =
    activeLiabilities.filter(
      (liability) =>
        liability.liabilityName ===
        liabilityName,
    );

  if (matches.length === 1) {
    return matches[0];
  }

  if (matches.length > 1) {
    throw new Error(
      "Linked Liability name is ambiguous. Select the Liability again.",
    );
  }

  throw new Error(
    "Linked Liability is invalid or inactive.",
  );
}

function validateDue(
  dueItem: DueItem,
) {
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

  if (
    dueItem.module === "Liability" &&
    !dueItem.linkedLiabilityId &&
    !dueItem.linkedLiabilityName
  ) {
    return "Linked Liability is required.";
  }

  if (
    dueItem.module !== "Liability" &&
    dueItem.dueType ===
      "Receivable" &&
    !dueItem.linkedAssetId &&
    !dueItem.linkedAssetName
  ) {
    return "Linked Asset is required for Receivable Dues.";
  }

  if (!dueItem.frequency) {
    return "Frequency is required.";
  }

  const dueDate =
    dueItem.dueDate ||
    dueItem.startDate;

  if (!dueDate) {
    return "Due date is required.";
  }

  if (
    dueItem.amountType ===
      "Fixed" &&
    dueItem.amount <= 0
  ) {
    return "Amount should be greater than zero.";
  }

  if (
    dueItem.amountType ===
    "Percentage"
  ) {
    if (
      dueItem.baseAmount <= 0
    ) {
      return "Base amount should be greater than zero.";
    }

    if (
      dueItem.percentage <= 0
    ) {
      return "Percentage should be greater than zero.";
    }
  }

  if (
    dueItem.frequency !==
      "One Time" &&
    dueItem.endDate &&
    dueItem.endDate < dueDate
  ) {
    return "End date cannot be before Due date.";
  }

  return null;
}

function getLiabilityPosting(
  transaction: Transaction,
): {
  effect: LiabilityEffect;
  amount: number;
} {
  const rule = getTransactionRule(
    transaction.module,
    transaction.transactionType,
    transaction.businessType,
    transaction.investmentType,
    transaction.liabilityType,
  );

  const effect =
    rule?.liabilityEffect ?? "none";

  if (effect === "none") {
    return {
      effect,
      amount: 0,
    };
  }

  if (
    effect === "decrease" &&
    transaction.transactionType ===
      "EMI Payment"
  ) {
    return {
      effect,
      amount:
        transaction.principalAmount,
    };
  }

  return {
    effect,
    amount: transaction.amount,
  };
}

function getDueErrorMessage(
  operation: string,
  error: {
    message: string;
    details?: string;
    hint?: string;
  },
) {
  const details = error.details
    ? ` ${error.details}`
    : "";

  const hint = error.hint
    ? ` ${error.hint}`
    : "";

  return `Unable to ${operation} Due: ${error.message}${details}${hint}`;
}

export async function getDuesFromSupabase(): Promise<
  DueItem[]
> {
  const supabase = createClient();

  const { data, error } =
    await supabase
      .from("dues")
      .select(DUE_COLUMNS)
      .order("due_date", {
        ascending: true,
      })
      .order("created_at", {
        ascending: true,
      });

  if (error) {
    throw new Error(
      getDueErrorMessage(
        "load",
        error,
      ),
    );
  }

  return (
    (data ?? []) as DueRow[]
  ).map(mapDueRow);
}

export async function saveDueToSupabase(
  dueItem: DueItem,
  assets: Asset[],
  liabilities: Liability[],
): Promise<DueItem> {
  const validationError =
    validateDue(dueItem);

  if (validationError) {
    throw new Error(
      validationError,
    );
  }

  const linkedAsset =
    resolveAsset(
      assets,
      dueItem.linkedAssetId,
      dueItem.linkedAssetName,
      dueItem.module,
    );

  const linkedLiability =
    resolveLiability(
      liabilities,
      dueItem.linkedLiabilityId,
      dueItem.linkedLiabilityName,
    );

  const dueDate =
    dueItem.dueDate ||
    dueItem.startDate;

  const supabase = createClient();

  const { data, error } =
    await supabase.rpc(
      "save_pwm_due",
      {
        p_due_type:
          dueItem.dueType,

        p_module:
          dueItem.module,

        p_linked_asset_id:
          linkedAsset?.id ?? null,

        p_linked_liability_id:
          linkedLiability?.id ??
          null,

        p_party_name:
          dueItem.partyName,

        p_title: dueItem.title,

        p_amount_type:
          dueItem.amountType,

        p_amount: dueItem.amount,

        p_percentage:
          dueItem.percentage,

        p_base_amount:
          dueItem.baseAmount,

        p_frequency:
          dueItem.frequency,

        p_due_date: dueDate,

        p_end_date:
          dueItem.frequency ===
          "One Time"
            ? null
            : dueItem.endDate ||
              null,

        p_reminder_days_before:
          dueItem
            .reminderDaysBefore,

        p_remarks:
          dueItem.remarks || "",

        p_last_generated_month:
          dueItem
            .lastGeneratedMonth ||
          "",

        p_due_id:
          dueItem.id || null,
      },
    );

  if (error) {
    throw new Error(
      getDueErrorMessage(
        dueItem.id
          ? "update"
          : "create",
        error,
      ),
    );
  }

  return mapDueRow(
    getRpcDueRow(data),
  );
}

export async function closeDueInSupabase(
  id: string,
): Promise<DueItem> {
  if (!id) {
    throw new Error(
      "Due ID is required.",
    );
  }

  const supabase = createClient();

  const { data, error } =
    await supabase.rpc(
      "close_pwm_due",
      {
        p_due_id: id,
      },
    );

  if (error) {
    throw new Error(
      getDueErrorMessage(
        "close",
        error,
      ),
    );
  }

  return mapDueRow(
    getRpcDueRow(data),
  );
}

export async function settleDueInSupabase(
  dueItem: DueItem,
  transaction: Transaction,
  nextDueDate: string,
  assets: Asset[],
  liabilities: Liability[],
): Promise<DueItem> {
  if (!dueItem.id) {
    throw new Error(
      "Due ID is required.",
    );
  }

  const validationError =
    validateTransaction(
      transaction,
      assets,
      liabilities,
    );

  if (validationError) {
    throw new Error(
      validationError,
    );
  }

  const fromAsset =
    resolveAsset(
      assets,
      transaction.fromAssetId,
      transaction.fromAssetName,
    );

  const toAsset =
    resolveAsset(
      assets,
      transaction.toAssetId,
      transaction.toAssetName,
    );

  const liability =
    resolveLiability(
      liabilities,
      transaction.liabilityId,
      transaction.liabilityName,
    );

  const liabilityPosting =
    getLiabilityPosting(transaction);

  const supabase = createClient();

  const { data, error } =
    await supabase.rpc(
      "settle_pwm_due",
      {
        p_due_id: dueItem.id,

        p_next_due_date:
          dueItem.frequency ===
          "One Time"
            ? null
            : nextDueDate,

        p_transaction_date:
          transaction
            .transactionDate,

        p_module:
          transaction.module,

        p_business_type:
          transaction.businessType ||
          "",

        p_investment_type:
          transaction.investmentType ||
          "",

        p_liability_type:
          transaction.liabilityType ||
          "",

        p_category:
          transaction.category,

        p_transaction_type:
          transaction.transactionType,

        p_from_asset_id:
          fromAsset?.id ?? null,

        p_to_asset_id:
          toAsset?.id ?? null,

        p_liability_id:
          liability?.id ?? null,

        p_amount:
          transaction.amount,

        p_principal_amount:
          transaction.principalAmount ||
          0,

        p_interest_amount:
          transaction.interestAmount ||
          0,

        p_remarks:
          transaction.remarks || "",

        p_liability_effect:
          liabilityPosting.effect,

        p_liability_posting_amount:
          liabilityPosting.amount,
      },
    );

  if (error) {
    throw new Error(
      getDueErrorMessage(
        "settle",
        error,
      ),
    );
  }

  return mapDueRow(
    getRpcDueRow(data),
  );
}
