import { createClient } from "../../lib/supabase/client";

import type { Asset } from "../../types/asset";
import type { Liability } from "../../types/liability";
import type { Transaction } from "../../types/transaction";

import { validateTransaction } from "../../postingEngine/validateTransaction";

import {
  type AssetScope,
  getTransactionRule,
  type LiabilityEffect,
} from "../../utils/transactionRules";

type TransactionRow = {
  id: string;
  transaction_date: string;

  module: string;

  business_type: string | null;
  investment_type: string | null;
  liability_type: string | null;

  category: string;
  transaction_type: string;

  liability_id: string | null;
  liability_name: string | null;

  from_asset_id: string | null;
  from_asset_name: string | null;

  to_asset_id: string | null;
  to_asset_name: string | null;

  amount: number | string;
  principal_amount: number | string;
  interest_amount: number | string;

  liability_effect: LiabilityEffect;
  liability_posting_amount:
    | number
    | string;

  remarks: string | null;

  status: "Active" | "Deleted";

  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

const TRANSACTION_COLUMNS = `
  id,
  transaction_date,
  module,
  business_type,
  investment_type,
  liability_type,
  category,
  transaction_type,
  liability_id,
  liability_name,
  from_asset_id,
  from_asset_name,
  to_asset_id,
  to_asset_name,
  amount,
  principal_amount,
  interest_amount,
  liability_effect,
  liability_posting_amount,
  remarks,
  status,
  created_at,
  updated_at,
  deleted_at
`;

function mapTransactionRow(
  row: TransactionRow,
): Transaction {
  return {
    id: row.id,

    module:
      row.module as Transaction["module"],

    businessType:
      row.business_type ?? "",

    investmentType:
      row.investment_type ?? "",

    liabilityType:
      row.liability_type ?? "",

    liabilityId:
      row.liability_id ?? "",

    liabilityName:
      row.liability_name ?? "",

    transactionDate:
      row.transaction_date,

    transactionType:
      row.transaction_type,

    category: row.category,

    fromAssetId:
      row.from_asset_id ?? "",

    fromAssetName:
      row.from_asset_name ?? "",

    toAssetId:
      row.to_asset_id ?? "",

    toAssetName:
      row.to_asset_name ?? "",

    amount: Number(row.amount),

    principalAmount: Number(
      row.principal_amount,
    ),

    interestAmount: Number(
      row.interest_amount,
    ),

    remarks: row.remarks ?? "",

    status: row.status,

    createdAt: row.created_at,
    updatedAt: row.updated_at,

    deletedAt:
      row.deleted_at ?? "",
  };
}

function getRpcRow(
  data: unknown,
): TransactionRow {
  const row = Array.isArray(data)
    ? data[0]
    : data;

  if (
    !row ||
    typeof row !== "object"
  ) {
    throw new Error(
      "Supabase completed the request but did not return the Transaction.",
    );
  }

  return row as TransactionRow;
}

function matchesScope(
  asset: Asset,
  scope: AssetScope,
) {
  if (
    scope.group !== "Any" &&
    asset.assetGroup !== scope.group
  ) {
    return false;
  }

  if (
    scope.assetType &&
    scope.assetType !== "selected" &&
    asset.assetType !== scope.assetType
  ) {
    return false;
  }

  return true;
}

function getAllowedAssets(
  assets: Asset[],
  scopes: AssetScope[],
) {
  return assets
    .filter(
      (asset) =>
        asset.status === "Active",
    )
    .filter((asset) =>
      scopes.some((scope) =>
        matchesScope(asset, scope),
      ),
    );
}

function resolveAsset(
  assets: Asset[],
  assetId: string,
  assetName: string,
  label: string,
) {
  if (assetId) {
    const selected = assets.find(
      (asset) => asset.id === assetId,
    );

    if (!selected) {
      throw new Error(
        `${label} Asset is invalid or inactive.`,
      );
    }

    return selected;
  }

  if (!assetName) {
    return undefined;
  }

  const matches = assets.filter(
    (asset) =>
      asset.assetName === assetName,
  );

  if (matches.length === 1) {
    return matches[0];
  }

  if (matches.length > 1) {
    throw new Error(
      `${label} Asset name is ambiguous. Select the Asset again so PWM can save its UUID.`,
    );
  }

  throw new Error(
    `${label} Asset is invalid or inactive.`,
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
        "Selected Liability is invalid or inactive.",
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
      "Liability name is ambiguous. Select the Liability again.",
    );
  }

  throw new Error(
    "Selected Liability is invalid or inactive.",
  );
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

function getTransactionErrorMessage(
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

  return `Unable to ${operation} Transaction: ${error.message}${details}${hint}`;
}

export async function getTransactionsFromSupabase(): Promise<
  Transaction[]
> {
  const supabase = createClient();

  const { data, error } =
    await supabase
      .from("transactions")
      .select(TRANSACTION_COLUMNS)
      .order(
        "transaction_date",
        {
          ascending: false,
        },
      )
      .order("created_at", {
        ascending: false,
      });

  if (error) {
    throw new Error(
      getTransactionErrorMessage(
        "load",
        error,
      ),
    );
  }

  return (
    (data ?? []) as TransactionRow[]
  ).map(mapTransactionRow);
}

export async function saveTransactionToSupabase(
  transaction: Transaction,
  assets: Asset[],
  liabilities: Liability[],
): Promise<Transaction> {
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

  const rule = getTransactionRule(
    transaction.module,
    transaction.transactionType,
    transaction.businessType,
    transaction.investmentType,
    transaction.liabilityType,
  );

  const activeAssets =
    assets.filter(
      (asset) =>
        asset.status === "Active",
    );

  const fromAssets = rule
    ? getAllowedAssets(
        activeAssets,
        rule.fromScopes,
      )
    : activeAssets;

  const toAssets = rule
    ? getAllowedAssets(
        activeAssets,
        rule.toScopes,
      )
    : activeAssets;

  const fromAsset = resolveAsset(
    fromAssets,
    transaction.fromAssetId,
    transaction.fromAssetName,
    "From",
  );

  const toAsset = resolveAsset(
    toAssets,
    transaction.toAssetId,
    transaction.toAssetName,
    "To",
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
      "save_pwm_transaction",
      {
        p_transaction_date:
          transaction.transactionDate,

        p_module:
          transaction.module,

        p_business_type:
          transaction.businessType || "",

        p_investment_type:
          transaction.investmentType ||
          "",

        p_liability_type:
          transaction.liabilityType || "",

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

        p_transaction_id:
          transaction.id || null,
      },
    );

  if (error) {
    throw new Error(
      getTransactionErrorMessage(
        transaction.id
          ? "update"
          : "create",
        error,
      ),
    );
  }

  return mapTransactionRow(
    getRpcRow(data),
  );
}

export async function softDeleteTransactionInSupabase(
  id: string,
): Promise<Transaction> {
  if (!id) {
    throw new Error(
      "Transaction ID is required.",
    );
  }

  const supabase = createClient();

  const { data, error } =
    await supabase.rpc(
      "soft_delete_pwm_transaction",
      {
        p_transaction_id: id,
      },
    );

  if (error) {
    throw new Error(
      getTransactionErrorMessage(
        "delete",
        error,
      ),
    );
  }

  return mapTransactionRow(
    getRpcRow(data),
  );
}
