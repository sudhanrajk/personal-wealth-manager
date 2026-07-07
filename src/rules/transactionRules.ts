import { Asset } from "../types/asset";
import { Transaction } from "../types/transaction";

type AssetGroupRule =
  | "Personal"
  | "Business"
  | "Investment"
  | "Other";

type AssetScope = {
  group: AssetGroupRule;
  assetType?: string | "selected";
};

type TransactionRule = {
  module: Transaction["module"];
  businessType?: string;
  investmentType?: string;
  transactionType: string;
  category?: string;
  requireFrom: boolean;
  requireTo: boolean;
  fromScopes: AssetScope[];
  toScopes: AssetScope[];
};

const DEFAULT_RULE: TransactionRule = {
  module: "Personal",
  transactionType: "",
  requireFrom: false,
  requireTo: false,
  fromScopes: [],
  toScopes: [],
};

export const TRANSACTION_RULES: TransactionRule[] = [
  {
    module: "Personal",
    transactionType: "Expense",
    requireFrom: true,
    requireTo: false,
    fromScopes: [{ group: "Personal" }],
    toScopes: [],
  },
  {
    module: "Personal",
    transactionType: "Income",
    requireFrom: false,
    requireTo: true,
    fromScopes: [],
    toScopes: [{ group: "Personal" }],
  },
  {
    module: "Personal",
    transactionType: "Transfer",
    requireFrom: true,
    requireTo: true,
    fromScopes: [{ group: "Personal" }],
    toScopes: [{ group: "Personal" }],
  },

  // Business - Solar
  {
    module: "Business",
    businessType: "Solar",
    transactionType: "Investment",
    requireFrom: true,
    requireTo: true,
    fromScopes: [{ group: "Personal" }],
    toScopes: [
      {
        group: "Business",
        assetType: "selected",
      },
    ],
  },
  {
    module: "Business",
    businessType: "Solar",
    transactionType: "Income",
    requireFrom: false,
    requireTo: true,
    fromScopes: [],
    toScopes: [{ group: "Personal" }],
  },

  // Business - Finance
  {
    module: "Business",
    businessType: "Finance",
    transactionType: "Loan Given",
    requireFrom: true,
    requireTo: true,
    fromScopes: [
      { group: "Personal" },
      {
        group: "Business",
        assetType: "Finance",
      },
    ],
    toScopes: [
      {
        group: "Business",
        assetType: "Finance",
      },
    ],
  },
  {
    module: "Business",
    businessType: "Finance",
    transactionType: "Principal Received",
    requireFrom: true,
    requireTo: true,
    fromScopes: [
      {
        group: "Business",
        assetType: "Finance",
      },
    ],
    toScopes: [
      { group: "Personal" },
      {
        group: "Business",
        assetType: "Finance",
      },
    ],
  },
  {
  module: "Business",
  businessType: "Finance",
  transactionType: "Interest Received",
  requireFrom: false,
  requireTo: true,
  fromScopes: [],
  toScopes: [
    { group: "Personal" },
    {
      group: "Business",
      assetType: "Finance",
    },
  ],
},
{
  module: "Business",
  businessType: "Finance",
  transactionType: "Interest recieved",
  requireFrom: false,
  requireTo: true,
  fromScopes: [],
  toScopes: [
    { group: "Personal" },
    {
      group: "Business",
      assetType: "Finance",
    },
  ],
},
  {
    module: "Business",
    businessType: "Finance",
    transactionType: "Principal recieved",
    requireFrom: true,
    requireTo: true,
    fromScopes: [
      {
        group: "Business",
        assetType: "Finance",
      },
    ],
    toScopes: [
      { group: "Personal" },
      {
        group: "Business",
        assetType: "Finance",
      },
    ],
  },

  // Investment Module
  {
    module: "Investment",
    transactionType: "Purchase",
    requireFrom: true,
    requireTo: true,
    fromScopes: [{ group: "Personal" }],
    toScopes: [
      {
        group: "Investment",
        assetType: "selected",
      },
    ],
  },
  {
    module: "Investment",
    transactionType: "Redemption",
    requireFrom: true,
    requireTo: true,
    fromScopes: [
      {
        group: "Investment",
        assetType: "selected",
      },
    ],
    toScopes: [{ group: "Personal" }],
  },
];

function ruleMatchesTransaction(
  rule: TransactionRule,
  transaction: Transaction,
): boolean {
  if (rule.module !== transaction.module) {
    return false;
  }

  if (rule.businessType && rule.businessType !== transaction.businessType) {
    return false;
  }

  if (
    rule.investmentType &&
    rule.investmentType !== transaction.investmentType
  ) {
    return false;
  }

  if (rule.transactionType !== transaction.transactionType) {
    return false;
  }

  if (rule.category && rule.category !== transaction.category) {
    return false;
  }

  return true;
}

export function getTransactionRule(
  transaction: Transaction,
): TransactionRule {
  return (
    TRANSACTION_RULES.find((rule) =>
      ruleMatchesTransaction(rule, transaction),
    ) ?? DEFAULT_RULE
  );
}

function scopeMatchesAsset(
  scope: AssetScope,
  asset: Asset,
  transaction: Transaction,
): boolean {
  if (asset.status !== "Active") {
    return false;
  }

  if (asset.assetGroup !== scope.group) {
    return false;
  }

  if (!scope.assetType) {
    return true;
  }

  if (scope.assetType === "selected") {
    if (scope.group === "Business") {
      return asset.assetType === transaction.businessType;
    }

    if (scope.group === "Investment") {
      return asset.assetType === transaction.investmentType;
    }

    return true;
  }

  return asset.assetType === scope.assetType;
}

export function getAllowedAssetNames(
  transaction: Transaction,
  assets: Asset[],
  side: "from" | "to",
): string[] {
  const rule = getTransactionRule(transaction);

  const scopes =
    side === "from" ? rule.fromScopes : rule.toScopes;

  return assets
    .filter((asset) =>
      scopes.some((scope) =>
        scopeMatchesAsset(scope, asset, transaction),
      ),
    )
    .map((asset) => asset.assetName);
}