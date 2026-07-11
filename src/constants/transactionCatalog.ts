import { ASSET_TYPES } from "./asset";

const commonBusinessTransactionTypes = {
  Investment: ["Capital Investment", "Additional Capital"],

  Income: [
    "Business Income",
    "Rental Income",
    "Service Income",
    "Sales Collection",
    "Other Income",
  ],

  Expense: [
    "Maintenance",
    "Salary",
    "Rent",
    "Electricity",
    "Fuel",
    "Registration",
    "Commission",
    "Tax",
    "Insurance",
    "Others",
  ],

  Sale: ["Asset Sale", "Business Sale", "Stock Sale"],
};

export const transactionMasters = {
  Personal: {
    transactionTypes: {
      Income: ["Salary", "Rental Income", "Interest", "Misc Income"],

      Expense: [
        "Food",
        "Fuel",
        "Shopping",
        "Travel",
        "Medical",
        "Electricity",
        "Education",
        "Internet",
        "Credit Card Expense",
        "Loan Interest",
        "Others",
      ],

      Transfer: ["Internal Transfer"],

      Purchase: [
        "Real Estate",
        "Vehicle",
        "Gold / Jewellery",
        "Household Asset",
        "Other Personal Asset",
      ],

      Sale: [
        "Real Estate",
        "Vehicle",
        "Gold / Jewellery",
        "Household Asset",
        "Other Personal Asset",
      ],
    },
  },

  Business: {
    businessTypes: [...ASSET_TYPES.Business],

    transactionTypes: {
      Finance: {
        "Loan Given": ["New Loan", "Additional Loan", "Renewal"],

        "Principal Received": ["Part Payment", "Full Settlement"],

        "Interest Received": [
          "Monthly Interest",
          "Advance Interest",
          "Penalty Interest",
          "Settlement Interest",
        ],

        "Write Off": ["Bad Debt"],
      },

      "Real Estate": {
        Purchase: ["Land Purchase", "Plot Purchase"],

        Investment: ["Development Capital", "Additional Capital"],

        Expense: [
          "Development",
          "Registration",
          "Commission",
          "Approval",
          "Survey",
          "Others",
        ],

        Income: ["Rental Income", "Other Income"],

        Sale: ["Plot Sale", "Land Sale", "Project Sale"],
      },

      Solar: {
        Investment: ["Capital", "Additional Capital"],

        Income: ["EB Income", "Subsidy", "Other Income"],

        Expense: ["Maintenance", "Insurance", "Cleaning", "Others"],

        Sale: ["Asset Sale"],
      },

      Rental: commonBusinessTransactionTypes,

      Transport: commonBusinessTransactionTypes,

      Retail: commonBusinessTransactionTypes,

      Mining: commonBusinessTransactionTypes,

      Others: commonBusinessTransactionTypes,
    },
  },

  Investment: {
    investmentTypes: [...ASSET_TYPES.Investment],

    transactionTypes: {
      Chit: {
        Subscription: ["Monthly Payment"],

        Auction: ["Auction Amount"],

        Maturity: ["Chit Closed"],
      },

      "Mutual Fund": {
        Purchase: ["Lumpsum"],

        Redemption: ["Redemption"],

        Dividend: ["Dividend"],
      },

      SIP: {
        Purchase: ["Monthly SIP"],

        Redemption: ["Redemption"],
      },

      Stocks: {
        Buy: ["Delivery", "Intraday"],

        Sell: ["Delivery", "Intraday"],

        Dividend: ["Dividend"],
      },

      "Fixed Deposit": {
        Deposit: ["New FD"],

        Interest: ["Interest Credit"],

        Closure: ["FD Closed"],
      },

      "Gold ETF": {
        Purchase: ["Buy"],

        Redemption: ["Sell"],

        Dividend: ["Dividend"],
      },
    },
  },

  Liability: {
    liabilityTypes: [
      "Credit Card",
      "Personal Loan",
      "Vehicle Loan",
      "Home Loan",
      "Business Loan",
      "Chit Payable",
      "Other Liability",
    ],

    transactionTypes: {
      "Credit Card": {
        "Credit Card Spend": [
          "Food",
          "Fuel",
          "Shopping",
          "Travel",
          "Medical",
          "Electricity",
          "Education",
          "Internet",
          "Others",
        ],

        "Credit Card Payment": [
          "Bill Payment",
          "Part Payment",
          "Full Payment",
          "Late Fee Payment",
        ],

        "Liability Adjustment": [
          "Opening Balance",
          "Correction",
          "Reversal",
          "Waiver",
        ],
      },

      "Personal Loan": {
        "Loan Received": ["New Loan", "Top Up"],

        "EMI Payment": ["Monthly EMI"],

        "Loan Principal Payment": [
          "Part Payment",
          "Pre Closure",
          "Full Settlement",
        ],

        "Loan Interest Payment": ["Interest", "Penalty Interest"],

        "Liability Adjustment": ["Opening Balance", "Correction", "Waiver"],
      },

      "Vehicle Loan": {
        "Loan Received": ["New Loan", "Top Up"],

        "EMI Payment": ["Monthly EMI"],

        "Loan Principal Payment": [
          "Part Payment",
          "Pre Closure",
          "Full Settlement",
        ],

        "Loan Interest Payment": ["Interest", "Penalty Interest"],

        "Liability Adjustment": ["Opening Balance", "Correction", "Waiver"],
      },

      "Home Loan": {
        "Loan Received": ["New Loan", "Top Up"],

        "EMI Payment": ["Monthly EMI"],

        "Loan Principal Payment": [
          "Part Payment",
          "Pre Closure",
          "Full Settlement",
        ],

        "Loan Interest Payment": ["Interest", "Penalty Interest"],

        "Liability Adjustment": ["Opening Balance", "Correction", "Waiver"],
      },

      "Business Loan": {
        "Loan Received": ["New Loan", "Top Up"],

        "EMI Payment": ["Monthly EMI"],

        "Loan Principal Payment": [
          "Part Payment",
          "Pre Closure",
          "Full Settlement",
        ],

        "Loan Interest Payment": ["Interest", "Penalty Interest"],

        "Liability Adjustment": ["Opening Balance", "Correction", "Waiver"],
      },

      "Chit Payable": {
        "EMI Payment": ["Monthly Chit Payment"],

        "Loan Principal Payment": ["Part Payment", "Full Settlement"],

        "Liability Adjustment": ["Opening Balance", "Correction"],
      },

      "Other Liability": {
        "Loan Received": ["Borrowing", "Advance Received"],

        "Loan Principal Payment": ["Part Payment", "Full Settlement"],

        "Loan Interest Payment": ["Interest", "Penalty Interest"],

        "Liability Adjustment": ["Opening Balance", "Correction", "Waiver"],
      },
    },
  },

  Other: {
    transactionTypes: {
      Adjustment: [
        "Opening Balance",
        "Correction",
        "Receivable",
        "Payable",
        "Tax",
      ],
    },
  },
};
