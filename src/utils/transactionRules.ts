export const transactionRules = {
  Expense: {
    requireFrom: true,
    requireTo: false,
    affectAssets: true,
  },

  Income: {
    requireFrom: false,
    requireTo: true,
    affectAssets: true,
  },

  Transfer: {
    requireFrom: true,
    requireTo: true,
    affectAssets: true,
  },

  Purchase: {
    requireFrom: true,
    requireTo: true,
    affectAssets: true,
  },

  Sale: {
    requireFrom: true,
    requireTo: true,
    affectAssets: true,
  },

  "Loan Given": {
    requireFrom: true,
    requireTo: true,
    affectAssets: true,
  },

  "Principal Received": {
    requireFrom: true,
    requireTo: true,
    affectAssets: true,
  },

  "Interest Received": {
    requireFrom: true,
    requireTo: true,
    affectAssets: true,
  },

  Deposit: {
    requireFrom: true,
    requireTo: true,
    affectAssets: true,
  },

  Redemption: {
    requireFrom: true,
    requireTo: true,
    affectAssets: true,
  },

  Buy: {
    requireFrom: true,
    requireTo:true,
    affectAssets:true,
  },

  Sell:{
    requireFrom:true,
    requireTo:true,
    affectAssets:true,
  },

  Dividend:{
    requireFrom:false,
    requireTo:true,
    affectAssets:true,
  }
};