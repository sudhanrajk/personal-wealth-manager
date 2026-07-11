export type ModuleThemeKey =
  | "dashboard"
  | "assets"
  | "liabilities"
  | "business"
  | "investments"
  | "dues"
  | "transactions"
  | "ledger"
  | "reports"
  | "delete";

export const MODULE_THEME: Record<
  ModuleThemeKey,
  {
    activeTab: string;
    inactiveTab: string;
    button: string;
    buttonHover: string;
    summaryText: string;
  }
> = {
  dashboard: {
    activeTab: "bg-gray-600 text-white shadow-lg scale-105",
    inactiveTab: "bg-gray-100 text-gray-700 hover:bg-gray-200",
    button: "bg-gray-600",
    buttonHover: "hover:bg-gray-700",
    summaryText: "text-gray-600",
  },

  assets: {
    activeTab: "bg-fuchsia-600 text-white shadow-lg scale-105",
    inactiveTab: "bg-fuchsia-100 text-gray-700 hover:bg-gray-200",
    button: "bg-fuchsia-600",
    buttonHover: "hover:bg-fuchsia-700",
    summaryText: "text-fuchsia-600",
  },

  liabilities: {
    activeTab: "bg-red-600 text-white shadow-lg scale-105",
    inactiveTab: "bg-red-100 text-gray-700 hover:bg-gray-200",
    button: "bg-red-600",
    buttonHover: "hover:bg-red-700",
    summaryText: "text-red-600",
  },

  business: {
    activeTab: "bg-green-500 text-white shadow-lg scale-105",
    inactiveTab: "bg-green-100 text-gray-700 hover:bg-gray-200",
    button: "bg-green-600",
    buttonHover: "hover:bg-green-700",
    summaryText: "text-green-600",
  },

  investments: {
    activeTab: "bg-teal-500 text-white shadow-lg scale-105",
    inactiveTab: "bg-teal-100 text-gray-700 hover:bg-gray-200",
    button: "bg-teal-600",
    buttonHover: "hover:bg-teal-700",
    summaryText: "text-teal-600",
  },

  dues: {
    activeTab: "bg-amber-500 text-white shadow-lg scale-105",
    inactiveTab: "bg-amber-100 text-gray-700 hover:bg-gray-200",
    button: "bg-amber-600",
    buttonHover: "hover:bg-amber-700",
    summaryText: "text-amber-600",
  },

  transactions: {
    activeTab: "bg-lime-500 text-white shadow-lg scale-105",
    inactiveTab: "bg-lime-100 text-gray-700 hover:bg-gray-200",
    button: "bg-lime-600",
    buttonHover: "hover:bg-lime-700",
    summaryText: "text-lime-600",
  },

  ledger: {
    activeTab: "bg-orange-500 text-white shadow-lg scale-105",
    inactiveTab: "bg-orange-100 text-gray-700 hover:bg-gray-200",
    button: "bg-orange-600",
    buttonHover: "hover:bg-orange-700",
    summaryText: "text-orange-600",
  },

  reports: {
    activeTab: "bg-indigo-500 text-white shadow-lg scale-105",
    inactiveTab: "bg-indigo-100 text-gray-700 hover:bg-gray-200",
    button: "bg-indigo-600",
    buttonHover: "hover:bg-indigo-700",
    summaryText: "text-indigo-600",
  },
  delete: {
    activeTab: "bg-red-500 text-white shadow-lg scale-105",
    inactiveTab: "bg-red-100 text-gray-700 hover:bg-gray-200",
    button: "bg-red-600 px-3 py-1",
    buttonHover: "hover:bg-red-700 px-3 py-1",
    summaryText: "text-red-600",
  },
};

export function getTabClass(activeTab: string, tabName: ModuleThemeKey) {
  return `relative -ml-2 px-8 py-3 text-sm font-semibold transition-all cursor-pointer ${
    activeTab === tabName
      ? MODULE_THEME[tabName].activeTab
      : MODULE_THEME[tabName].inactiveTab
  }`;
}

export function getPrimaryButtonClass(module: ModuleThemeKey) {
  return `cursor-pointer rounded-md px-5 py-2 font-semibold text-white shadow transition ${MODULE_THEME[module].button} ${MODULE_THEME[module].buttonHover}`;
}

export function getSecondaryButtonClass(module: ModuleThemeKey) {
  return `cursor-pointer rounded-md px-3 py-1 text-sm text-white shadow transition ${MODULE_THEME[module].button} ${MODULE_THEME[module].buttonHover}`;
}
