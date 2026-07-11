import { ASSET_TYPES } from "../constants/asset";
import { Asset } from "../types/asset";

export type AssetScope = {
  group: "Personal" | "Business" | "Investment" | "Other" | "Any";

  assetType?: string;
};

export type LiabilityEffect = "increase" | "decrease" | "none";

export type TransactionRule = {
  module: "Personal" | "Business" | "Investment" | "Liability" | "Other";

  businessType?: string;

  investmentType?: string;

  liabilityType?: string;

  transactionType: string;

  category?: string;

  requireFrom: boolean;

  requireTo: boolean;

  requireLiability: boolean;

  requirePrincipalInterestSplit?: boolean;

  fromScopes: AssetScope[];

  toScopes: AssetScope[];

  liabilityEffect: LiabilityEffect;

  assetEffect: boolean;
};

const businessTypes = ASSET_TYPES.Business.filter((type) => type !== "Finance");

const investmentTypes = ASSET_TYPES.Investment;

const businessRules: TransactionRule[] = businessTypes.flatMap(
  (businessType) => [
    {
      module: "Business",
      businessType,
      transactionType: "Investment",
      requireFrom: true,
      requireTo: true,
      requireLiability: false,
      fromScopes: [{ group: "Personal" }, { group: "Business" }],
      toScopes: [{ group: "Business", assetType: businessType }],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Business",
      businessType,
      transactionType: "Purchase",
      requireFrom: true,
      requireTo: true,
      requireLiability: false,
      fromScopes: [{ group: "Personal" }, { group: "Business" }],
      toScopes: [{ group: "Business", assetType: businessType }],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Business",
      businessType,
      transactionType: "Income",
      requireFrom: false,
      requireTo: true,
      requireLiability: false,
      fromScopes: [],
      toScopes: [
        { group: "Personal" },
        { group: "Business", assetType: businessType },
      ],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Business",
      businessType,
      transactionType: "Expense",
      requireFrom: true,
      requireTo: false,
      requireLiability: false,
      fromScopes: [
        { group: "Personal" },
        { group: "Business", assetType: businessType },
      ],
      toScopes: [],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Business",
      businessType,
      transactionType: "Sale",
      requireFrom: true,
      requireTo: true,
      requireLiability: false,
      fromScopes: [{ group: "Business", assetType: businessType }],
      toScopes: [{ group: "Personal" }, { group: "Business" }],
      liabilityEffect: "none",
      assetEffect: true,
    },
  ],
);

const investmentRules: TransactionRule[] = investmentTypes.flatMap(
  (investmentType) => [
    {
      module: "Investment",
      investmentType,
      transactionType: "Purchase",
      requireFrom: true,
      requireTo: true,
      requireLiability: false,
      fromScopes: [{ group: "Personal" }],
      toScopes: [{ group: "Investment", assetType: investmentType }],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Investment",
      investmentType,
      transactionType: "Buy",
      requireFrom: true,
      requireTo: true,
      requireLiability: false,
      fromScopes: [{ group: "Personal" }],
      toScopes: [{ group: "Investment", assetType: investmentType }],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Investment",
      investmentType,
      transactionType: "Deposit",
      requireFrom: true,
      requireTo: true,
      requireLiability: false,
      fromScopes: [{ group: "Personal" }],
      toScopes: [{ group: "Investment", assetType: investmentType }],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Investment",
      investmentType,
      transactionType: "Subscription",
      requireFrom: true,
      requireTo: true,
      requireLiability: false,
      fromScopes: [{ group: "Personal" }],
      toScopes: [{ group: "Investment", assetType: investmentType }],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Investment",
      investmentType,
      transactionType: "Redemption",
      requireFrom: true,
      requireTo: true,
      requireLiability: false,
      fromScopes: [{ group: "Investment", assetType: investmentType }],
      toScopes: [{ group: "Personal" }],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Investment",
      investmentType,
      transactionType: "Sell",
      requireFrom: true,
      requireTo: true,
      requireLiability: false,
      fromScopes: [{ group: "Investment", assetType: investmentType }],
      toScopes: [{ group: "Personal" }],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Investment",
      investmentType,
      transactionType: "Closure",
      requireFrom: true,
      requireTo: true,
      requireLiability: false,
      fromScopes: [{ group: "Investment", assetType: investmentType }],
      toScopes: [{ group: "Personal" }],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Investment",
      investmentType,
      transactionType: "Maturity",
      requireFrom: true,
      requireTo: true,
      requireLiability: false,
      fromScopes: [{ group: "Investment", assetType: investmentType }],
      toScopes: [{ group: "Personal" }],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Investment",
      investmentType,
      transactionType: "Auction",
      requireFrom: true,
      requireTo: true,
      requireLiability: false,
      fromScopes: [{ group: "Investment", assetType: investmentType }],
      toScopes: [{ group: "Personal" }],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Investment",
      investmentType,
      transactionType: "Dividend",
      requireFrom: false,
      requireTo: true,
      requireLiability: false,
      fromScopes: [],
      toScopes: [{ group: "Personal" }],
      liabilityEffect: "none",
      assetEffect: true,
    },
    {
      module: "Investment",
      investmentType,
      transactionType: "Interest",
      requireFrom: false,
      requireTo: true,
      requireLiability: false,
      fromScopes: [],
      toScopes: [{ group: "Personal" }],
      liabilityEffect: "none",
      assetEffect: true,
    },
  ],
);

export const TRANSACTION_RULES: TransactionRule[] = [
  {
    module: "Personal",
    transactionType: "Expense",
    requireFrom: true,
    requireTo: false,
    requireLiability: false,
    fromScopes: [{ group: "Personal" }],
    toScopes: [],
    liabilityEffect: "none",
    assetEffect: true,
  },
  {
    module: "Personal",
    transactionType: "Income",
    requireFrom: false,
    requireTo: true,
    requireLiability: false,
    fromScopes: [],
    toScopes: [{ group: "Personal" }],
    liabilityEffect: "none",
    assetEffect: true,
  },
  {
    module: "Personal",
    transactionType: "Transfer",
    requireFrom: true,
    requireTo: true,
    requireLiability: false,
    fromScopes: [{ group: "Personal" }],
    toScopes: [{ group: "Personal" }],
    liabilityEffect: "none",
    assetEffect: true,
  },
  {
    module: "Personal",
    transactionType: "Purchase",
    requireFrom: true,
    requireTo: true,
    requireLiability: false,
    fromScopes: [{ group: "Personal" }],
    toScopes: [{ group: "Personal" }],
    liabilityEffect: "none",
    assetEffect: true,
  },
  {
    module: "Personal",
    transactionType: "Sale",
    requireFrom: true,
    requireTo: true,
    requireLiability: false,
    fromScopes: [{ group: "Personal" }],
    toScopes: [{ group: "Personal" }],
    liabilityEffect: "none",
    assetEffect: true,
  },

  {
    module: "Business",
    businessType: "Finance",
    transactionType: "Loan Given",
    requireFrom: true,
    requireTo: true,
    requireLiability: false,
    fromScopes: [
      { group: "Personal" },
      { group: "Business", assetType: "Finance" },
    ],
    toScopes: [{ group: "Business", assetType: "Finance" }],
    liabilityEffect: "none",
    assetEffect: true,
  },
  {
    module: "Business",
    businessType: "Finance",
    transactionType: "Principal Received",
    requireFrom: true,
    requireTo: true,
    requireLiability: false,
    fromScopes: [{ group: "Business", assetType: "Finance" }],
    toScopes: [
      { group: "Personal" },
      { group: "Business", assetType: "Finance" },
    ],
    liabilityEffect: "none",
    assetEffect: true,
  },
  {
    module: "Business",
    businessType: "Finance",
    transactionType: "Interest Received",
    requireFrom: false,
    requireTo: true,
    requireLiability: false,
    fromScopes: [],
    toScopes: [
      { group: "Personal" },
      { group: "Business", assetType: "Finance" },
    ],
    liabilityEffect: "none",
    assetEffect: true,
  },
  {
    module: "Business",
    businessType: "Finance",
    transactionType: "Write Off",
    requireFrom: true,
    requireTo: false,
    requireLiability: false,
    fromScopes: [{ group: "Business", assetType: "Finance" }],
    toScopes: [],
    liabilityEffect: "none",
    assetEffect: true,
  },

  ...businessRules,

  ...investmentRules,

  {
    module: "Liability",
    transactionType: "Credit Card Spend",
    requireFrom: false,
    requireTo: false,
    requireLiability: true,
    fromScopes: [],
    toScopes: [],
    liabilityEffect: "increase",
    assetEffect: false,
  },
  {
    module: "Liability",
    transactionType: "Credit Card Payment",
    requireFrom: true,
    requireTo: false,
    requireLiability: true,
    fromScopes: [{ group: "Personal" }],
    toScopes: [],
    liabilityEffect: "decrease",
    assetEffect: true,
  },
  {
    module: "Liability",
    transactionType: "Loan Received",
    requireFrom: false,
    requireTo: true,
    requireLiability: true,
    fromScopes: [],
    toScopes: [{ group: "Personal" }],
    liabilityEffect: "increase",
    assetEffect: true,
  },
  {
    module: "Liability",
    transactionType: "EMI Payment",
    requireFrom: true,
    requireTo: false,
    requireLiability: true,
    requirePrincipalInterestSplit: true,
    fromScopes: [{ group: "Personal" }],
    toScopes: [],
    liabilityEffect: "decrease",
    assetEffect: true,
  },
  {
    module: "Liability",
    transactionType: "Loan Principal Payment",
    requireFrom: true,
    requireTo: false,
    requireLiability: true,
    fromScopes: [{ group: "Personal" }],
    toScopes: [],
    liabilityEffect: "decrease",
    assetEffect: true,
  },
  {
    module: "Liability",
    transactionType: "Loan Interest Payment",
    requireFrom: true,
    requireTo: false,
    requireLiability: true,
    fromScopes: [{ group: "Personal" }],
    toScopes: [],
    liabilityEffect: "none",
    assetEffect: true,
  },
  {
    module: "Liability",
    transactionType: "Liability Adjustment",
    requireFrom: false,
    requireTo: false,
    requireLiability: true,
    fromScopes: [],
    toScopes: [],
    liabilityEffect: "increase",
    assetEffect: false,
  },
  {
    module: "Other",
    transactionType: "Adjustment",
    requireFrom: false,
    requireTo: false,
    requireLiability: false,
    fromScopes: [],
    toScopes: [],
    liabilityEffect: "none",
    assetEffect: false,
  },
];

export function getTransactionRule(
  module: TransactionRule["module"],
  transactionType: string,
  businessType = "",
  investmentType = "",
  liabilityType = "",
) {
  return TRANSACTION_RULES.find((rule) => {
    if (rule.module !== module) return false;
    if (rule.transactionType !== transactionType) return false;

    if (rule.businessType && rule.businessType !== businessType) {
      return false;
    }

    if (rule.investmentType && rule.investmentType !== investmentType) {
      return false;
    }

    if (rule.liabilityType && rule.liabilityType !== liabilityType) {
      return false;
    }

    return true;
  });
}

function matchesScope(asset: Asset, scope: AssetScope) {
  if (scope.group !== "Any" && asset.assetGroup !== scope.group) {
    return false;
  }

  if (scope.assetType && asset.assetType !== scope.assetType) {
    return false;
  }

  return true;
}

export function getAllowedAssetNames(assets: Asset[], scopes: AssetScope[]) {
  return assets
    .filter((asset) => asset.status === "Active")
    .filter((asset) => scopes.some((scope) => matchesScope(asset, scope)))
    .map((asset) => asset.assetName);
}
