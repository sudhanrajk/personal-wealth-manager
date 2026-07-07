export const transactionMasters = {
  Personal: {
    transactionTypes: {
      Income: [
        "Salary",
        "Rental Income",
        "Interest",
        "Misc Income",
      ],

      Expense: [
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

      Transfer: [
        "Internal Transfer",
      ],

      Purchase: [
        "Gold",
        "Vehicle",
        "Household",
      ],
    },
  },

  Business: {
    businessTypes: [
      "Finance",
      "Solar",
      "Real Estate",
      "Velspire",
    ],

    transactionTypes: {
      Finance: {
        "Loan Given": [
          "New Loan",
          "Additional Loan",
          "Renewal",
        ],

        "Principal Received": [
          "Part Payment",
          "Full Settlement",
        ],

        "Interest Received": [
          "Monthly Interest",
          "Advance Interest",
          "Penalty Interest",
          "Settlement Interest",
        ],

        "Write Off": [
          "Bad Debt",
        ],
      },

      Solar: {
        Investment: [
          "Capital",
        ],

        Income: [
          "EB Income",
        ],

        Expense: [
          "Maintenance",
          "Insurance",
        ],
      },

      "Real Estate": {
        Purchase: [
          "Land Purchase",
        ],

        Expense: [
          "Development",
          "Registration",
          "Commission",
        ],

        Sale: [
          "Plot Sale",
        ],
      },

      Velspire: {},
    },
  },

  Investment: {
    investmentTypes: [
      "SIP",
      "Mutual Fund",
      "Shares",
      "FD",
      "Chit",
    ],

    transactionTypes: {
      SIP: {
        Purchase: [
          "Monthly SIP",
        ],

        Redemption: [
          "Redemption",
        ],
      },

      "Mutual Fund": {
        Purchase: [
          "Lumpsum",
        ],

        Redemption: [
          "Redemption",
        ],
      },

      Shares: {
        Buy: [
          "Delivery",
          "Intraday",
        ],

        Sell: [
          "Delivery",
          "Intraday",
        ],

        Dividend: [
          "Dividend",
        ],
      },

      FD: {
        Deposit: [
          "New FD",
        ],

        Interest: [
          "Interest Credit",
        ],

        Closure: [
          "FD Closed",
        ],
      },

      Chit: {
        Subscription: [
          "Monthly Payment",
        ],

        Auction: [
          "Auction Amount",
        ],

        Maturity: [
          "Chit Closed",
        ],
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
