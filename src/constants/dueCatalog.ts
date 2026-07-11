import type { DueItem } from "../types/due";
import type { Liability } from "../types/liability";

type DueModule = DueItem["module"];
type DueType = DueItem["dueType"];
type LiabilityType = Liability["liabilityType"];

export const DUE_TITLE_CATALOG = {
  Personal: {
    Receivable: [
      "Rent Receivable",
      "Personal Receivable",
      "Refund Receivable",
      "Advance Receivable",
      "Other Receivable",
    ],

    Payable: [
      "Phone Bill",
      "Electricity Bill",
      "Internet Bill",
      "School Fees",
      "Insurance Premium",
      "Medical Bill",
      "Tax Payment",
      "Other Bill",
    ],
  },

  Business: {
    Receivable: [
      "Monthly Interest",
      "Principal Receivable",
      "Rent Receivable",
      "Business Collection",
      "Client Payment",
      "Sale Amount Receivable",
      "Commission Receivable",
    ],

    Payable: [
      "Vendor Payment",
      "Business Expense",
      "Commission Payable",
      "Tax Payment",
      "Salary Payable",
      "Rent Payable",
    ],
  },

  Investment: {
    Receivable: [
      "FD Interest Receivable",
      "Dividend Receivable",
      "Chit Amount Receivable",
      "Redemption Receivable",
      "Maturity Receivable",
    ],

    Payable: [
      "Chit Payment",
      "SIP Payment",
      "Investment Payment",
      "Subscription Payment",
    ],
  },

  Liability: {
    Default: [
      "EMI Payment",
      "Loan EMI",
      "Loan Principal Payment",
      "Loan Interest Payment",
      "Credit Card Bill",
    ],

    "Credit Card": [
      "Credit Card Bill",
      "Credit Card Minimum Payment",
      "Credit Card Full Payment",
      "Credit Card Part Payment",
      "Credit Card Late Fee",
    ],

    "Personal Loan": [
      "EMI Payment",
      "Loan EMI",
      "Loan Principal Payment",
      "Loan Interest Payment",
      "Prepayment",
      "Loan Closure Payment",
    ],

    "Vehicle Loan": [
      "EMI Payment",
      "Vehicle Loan EMI",
      "Loan Principal Payment",
      "Loan Interest Payment",
      "Prepayment",
      "Loan Closure Payment",
    ],

    "Home Loan": [
      "EMI Payment",
      "Home Loan EMI",
      "Loan Principal Payment",
      "Loan Interest Payment",
      "Prepayment",
      "Loan Closure Payment",
    ],

    "Business Loan": [
      "EMI Payment",
      "Business Loan EMI",
      "Loan Principal Payment",
      "Loan Interest Payment",
      "Prepayment",
      "Loan Closure Payment",
    ],

    "Chit Payable": [
      "Chit Payment",
      "Monthly Chit Payment",
      "Chit Principal Payment",
      "Chit Settlement",
    ],

    "Other Liability": [
      "Liability Payment",
      "Principal Payment",
      "Interest Payment",
      "Settlement Payment",
    ],
  },

  Other: {
    Receivable: ["Other Receivable", "Advance Receivable", "Refund Receivable"],

    Payable: ["Other Payable", "Advance Payable", "Misc Payment"],
  },
} as const;

export function getDueTitleSuggestions(
  module: DueModule,
  dueType: DueType,
  liabilityType?: LiabilityType | string,
): string[] {
  if (module === "Liability") {
    const liabilityCatalog = DUE_TITLE_CATALOG.Liability;

    if (liabilityType && liabilityType in liabilityCatalog) {
      return [
        ...liabilityCatalog[liabilityType as keyof typeof liabilityCatalog],
      ];
    }

    return [...liabilityCatalog.Default];
  }

  if (module === "Personal") {
    return [...DUE_TITLE_CATALOG.Personal[dueType]];
  }

  if (module === "Business") {
    return [...DUE_TITLE_CATALOG.Business[dueType]];
  }

  if (module === "Investment") {
    return [...DUE_TITLE_CATALOG.Investment[dueType]];
  }

  return [...DUE_TITLE_CATALOG.Other[dueType]];
}

export function getDefaultDueTitle(
  module: DueModule,
  dueType: DueType,
  liabilityType?: LiabilityType | string,
): string {
  return getDueTitleSuggestions(module, dueType, liabilityType)[0] ?? "";
}
