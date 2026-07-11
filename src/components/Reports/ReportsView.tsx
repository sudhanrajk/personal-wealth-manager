"use client";

import { useMemo, useState } from "react";

import { Asset } from "../../types/asset";
import { DueItem } from "../../types/due";
import { LedgerEntry } from "../../types/ledger";
import { Liability } from "../../types/liability";
import { Transaction } from "../../types/transaction";
import { calculateDueAmount } from "../../utils/dueCalculations";

type Props = {
  assets: Asset[];
  liabilities: Liability[];
  transactions: Transaction[];
  ledger: LedgerEntry[];
  dueItems: DueItem[];
};

type ReportType =
  | "Overview"
  | "Monthly Transaction Statement"
  | "Ledger Report"
  | "EMI Report"
  | "Credit Card Report"
  | "Business Finance Report"
  | "Due Report"
  | "Cash Flow Report";

type CsvValue = string | number | null | undefined;

function getCurrentMonth() {
  return new Date().toISOString().slice(0, 7);
}

function formatCurrency(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function formatDate(value: string) {
  if (!value) return "-";

  return new Date(value).toLocaleDateString("en-IN", {
    dateStyle: "medium",
  });
}

function getLinkedDueName(dueItem: DueItem) {
  if (dueItem.module === "Liability") {
    return dueItem.linkedLiabilityName || "-";
  }

  return dueItem.linkedAssetName || "-";
}

function isReceipt(transaction: Transaction) {
  return [
    "Income",
    "Receipt",
    "Dividend",
    "Sale",
    "Redemption",
    "Interest Received",
    "Interest recieved",
    "Principal Received",
    "Principal recieved",
    "Loan Received",
    "Sell",
    "Interest",
    "Closure",
    "Maturity",
    "Auction",
  ].includes(transaction.transactionType);
}

function isPayment(transaction: Transaction) {
  return [
    "Expense",
    "Payment",
    "Credit Card Payment",
    "EMI Payment",
    "Loan Principal Payment",
    "Loan Interest Payment",
  ].includes(transaction.transactionType);
}

function isLoanOrInvestment(transaction: Transaction) {
  return [
    "Loan Given",
    "Investment",
    "Purchase",
    "Buy",
    "Deposit",
    "Subscription",
  ].includes(transaction.transactionType);
}

function csvEscape(value: CsvValue) {
  const text = String(value ?? "");

  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replaceAll('"', '""')}"`;
  }

  return text;
}

function exportCsv(fileName: string, rows: CsvValue[][]) {
  const csvContent = rows.map((row) => row.map(csvEscape).join(",")).join("\n");

  const blob = new Blob([csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.click();

  URL.revokeObjectURL(url);
}

export default function ReportsView({
  assets,
  liabilities,
  transactions,
  ledger,
  dueItems,
}: Props) {
  const [reportType, setReportType] = useState<ReportType>("Overview");

  const [monthFilter, setMonthFilter] = useState(getCurrentMonth());

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      if (transaction.status === "Deleted") return false;
      if (!monthFilter) return true;

      return transaction.transactionDate.startsWith(monthFilter);
    });
  }, [transactions, monthFilter]);

  const filteredLedger = useMemo(() => {
    return ledger.filter((entry) => {
      if (!monthFilter) return true;

      return entry.entryDate.startsWith(monthFilter);
    });
  }, [ledger, monthFilter]);

  const filteredDues = useMemo(() => {
    return dueItems.filter((dueItem) => {
      if (!monthFilter) return true;

      const dueDate = dueItem.dueDate || dueItem.startDate;

      return dueDate.startsWith(monthFilter);
    });
  }, [dueItems, monthFilter]);

  const activeAssets = assets.filter((asset) => asset.status === "Active");

  const activeLiabilities = liabilities.filter(
    (liability) => liability.status === "Active",
  );

  const totalAssets = activeAssets.reduce(
    (sum, asset) => sum + asset.currentValue,
    0,
  );

  const totalLiabilities = activeLiabilities.reduce(
    (sum, liability) => sum + liability.currentBalance,
    0,
  );

  const totalReceipts = filteredTransactions
    .filter(isReceipt)
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const totalPayments = filteredTransactions
    .filter(isPayment)
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const totalLoansOrInvestments = filteredTransactions
    .filter(isLoanOrInvestment)
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const totalCreditCardSpend = filteredTransactions
    .filter(
      (transaction) => transaction.transactionType === "Credit Card Spend",
    )
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const emiTransactions = filteredTransactions.filter(
    (transaction) =>
      transaction.module === "Liability" &&
      transaction.transactionType === "EMI Payment",
  );

  const creditCardTransactions = filteredTransactions.filter(
    (transaction) =>
      transaction.module === "Liability" &&
      ["Credit Card Spend", "Credit Card Payment"].includes(
        transaction.transactionType,
      ),
  );

  const businessFinanceTransactions = filteredTransactions.filter(
    (transaction) =>
      transaction.module === "Business" &&
      transaction.businessType === "Finance",
  );

  function handleExport() {
    const monthText = monthFilter || "all";

    if (reportType === "Overview") {
      exportCsv(`overview-${monthText}.csv`, [
        ["Particulars", "Amount"],
        ["Total Assets", totalAssets],
        ["Total Liabilities", totalLiabilities],
        ["Net Worth", totalAssets - totalLiabilities],
        ["Receipts", totalReceipts],
        ["Payments", totalPayments],
        ["Loans / Investments", totalLoansOrInvestments],
        ["Credit Card Spend", totalCreditCardSpend],
      ]);

      return;
    }

    if (reportType === "Monthly Transaction Statement") {
      exportCsv(`transactions-${monthText}.csv`, [
        [
          "Date",
          "Module",
          "Type",
          "Category",
          "From",
          "To",
          "Amount",
          "Remarks",
        ],
        ...filteredTransactions.map((transaction) => [
          transaction.transactionDate,
          transaction.module,
          transaction.transactionType,
          transaction.category,
          transaction.fromAssetName,
          transaction.toAssetName,
          transaction.amount,
          transaction.remarks,
        ]),
      ]);

      return;
    }

    if (reportType === "Ledger Report") {
      exportCsv(`ledger-${monthText}.csv`, [
        [
          "Date",
          "Asset",
          "Asset Group",
          "Asset Type",
          "Narration",
          "Debit",
          "Credit",
          "Balance",
          "Status",
          "Last Updated",
        ],
        ...filteredLedger.map((entry) => [
          entry.entryDate,
          entry.assetName,
          entry.assetGroup,
          entry.assetType,
          entry.narration,
          entry.debit,
          entry.credit,
          entry.balance,
          entry.status,
          entry.updatedAt,
        ]),
      ]);

      return;
    }

    if (reportType === "EMI Report") {
      exportCsv(`emi-report-${monthText}.csv`, [
        [
          "Date",
          "Liability",
          "From Asset",
          "EMI",
          "Principal",
          "Interest",
          "Remarks",
        ],
        ...emiTransactions.map((transaction) => [
          transaction.transactionDate,
          transaction.liabilityName,
          transaction.fromAssetName,
          transaction.amount,
          transaction.principalAmount,
          transaction.interestAmount,
          transaction.remarks,
        ]),
      ]);

      return;
    }

    if (reportType === "Credit Card Report") {
      exportCsv(`credit-card-report-${monthText}.csv`, [
        ["Date", "Card", "Type", "Category", "From Asset", "Amount", "Remarks"],
        ...creditCardTransactions.map((transaction) => [
          transaction.transactionDate,
          transaction.liabilityName,
          transaction.transactionType,
          transaction.category,
          transaction.fromAssetName,
          transaction.amount,
          transaction.remarks,
        ]),
      ]);

      return;
    }

    if (reportType === "Business Finance Report") {
      exportCsv(`business-finance-report-${monthText}.csv`, [
        ["Date", "Type", "Category", "From", "To", "Amount", "Remarks"],
        ...businessFinanceTransactions.map((transaction) => [
          transaction.transactionDate,
          transaction.transactionType,
          transaction.category,
          transaction.fromAssetName,
          transaction.toAssetName,
          transaction.amount,
          transaction.remarks,
        ]),
      ]);

      return;
    }

    if (reportType === "Due Report") {
      exportCsv(`due-report-${monthText}.csv`, [
        [
          "Status",
          "Type",
          "Module",
          "Linked",
          "Party",
          "Title",
          "Amount",
          "Frequency",
          "Due Date",
          "Last Settled",
        ],
        ...filteredDues.map((dueItem) => [
          dueItem.status,
          dueItem.dueType,
          dueItem.module,
          getLinkedDueName(dueItem),
          dueItem.partyName,
          dueItem.title,
          calculateDueAmount(dueItem),
          dueItem.frequency,
          dueItem.dueDate,
          dueItem.lastSettledDueDate,
        ]),
      ]);

      return;
    }

    exportCsv(`cash-flow-report-${monthText}.csv`, [
      ["Particulars", "Amount"],
      ["Receipts", totalReceipts],
      ["Payments", totalPayments],
      ["Loans / Investments", totalLoansOrInvestments],
      ["Credit Card Spend", totalCreditCardSpend],
    ]);
  }

  return (
    <div className="mt-6">
      <div className="rounded-lg border bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-2xl font-bold">Reports</h2>

        <div className="flex w-full flex-wrap items-end gap-3">
          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium text-gray-600">
              Report Type
            </label>

            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as ReportType)}
              className="w-full cursor-pointer rounded border p-2"
            >
              <option>Overview</option>
              <option>Monthly Transaction Statement</option>
              <option>Ledger Report</option>
              <option>EMI Report</option>
              <option>Credit Card Report</option>
              <option>Business Finance Report</option>
              <option>Due Report</option>
              <option>Cash Flow Report</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600">
              Report Month
            </label>

            <input
              type="month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="cursor-pointer rounded border p-2"
            />
          </div>

          <button
            onClick={() => setMonthFilter(getCurrentMonth())}
            className="cursor-pointer rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
          >
            This Month
          </button>

          <button
            onClick={() => setMonthFilter("")}
            className="cursor-pointer rounded bg-gray-600 px-4 py-2 text-sm font-semibold text-white"
          >
            All
          </button>

          <button
            onClick={handleExport}
            className="cursor-pointer rounded bg-orange-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Export CSV
          </button>
        </div>
      </div>

      {reportType === "Overview" && (
        <div className="mt-6 grid gap-4 md:grid-cols-6">
          <SummaryCard title="Total Assets" value={totalAssets} color="green" />
          <SummaryCard
            title="Total Liabilities"
            value={totalLiabilities}
            color="red"
          />
          <SummaryCard
            title="Net Worth"
            value={totalAssets - totalLiabilities}
            color="teal"
          />
          <SummaryCard title="Receipts" value={totalReceipts} color="green" />
          <SummaryCard title="Payments" value={totalPayments} color="red" />
          <SummaryCard
            title="Credit Card Spend"
            value={totalCreditCardSpend}
            color="orange"
          />
        </div>
      )}

      {reportType === "Monthly Transaction Statement" && (
        <ReportTable title="Monthly Transaction Statement">
          <thead className="bg-gray-100">
            <tr>
              <TableHead>Date</TableHead>
              <TableHead>Module</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>From</TableHead>
              <TableHead>To</TableHead>
              <TableHead align="right">Amount</TableHead>
              <TableHead>Remarks</TableHead>
            </tr>
          </thead>

          <tbody>
            {filteredTransactions.map((transaction) => (
              <tr key={transaction.id}>
                <TableCell>{formatDate(transaction.transactionDate)}</TableCell>
                <TableCell>{transaction.module}</TableCell>
                <TableCell>{transaction.transactionType}</TableCell>
                <TableCell>{transaction.category}</TableCell>
                <TableCell>{transaction.fromAssetName || "-"}</TableCell>
                <TableCell>{transaction.toAssetName || "-"}</TableCell>
                <TableCell align="right">
                  {formatCurrency(transaction.amount)}
                </TableCell>
                <TableCell>{transaction.remarks}</TableCell>
              </tr>
            ))}
          </tbody>
        </ReportTable>
      )}

      {reportType === "Ledger Report" && (
        <ReportTable title="Ledger Report">
          <thead className="bg-gray-100">
            <tr>
              <TableHead>Date</TableHead>
              <TableHead>Asset</TableHead>
              <TableHead>Narration</TableHead>
              <TableHead align="right">Debit</TableHead>
              <TableHead align="right">Credit</TableHead>
              <TableHead align="right">Balance</TableHead>
              <TableHead>Status</TableHead>
            </tr>
          </thead>

          <tbody>
            {filteredLedger.map((entry) => (
              <tr key={entry.id}>
                <TableCell>{formatDate(entry.entryDate)}</TableCell>
                <TableCell>{entry.assetName}</TableCell>
                <TableCell>{entry.narration}</TableCell>
                <TableCell align="right">
                  {formatCurrency(entry.debit)}
                </TableCell>
                <TableCell align="right">
                  {formatCurrency(entry.credit)}
                </TableCell>
                <TableCell align="right">
                  {formatCurrency(entry.balance)}
                </TableCell>
                <TableCell>{entry.status}</TableCell>
              </tr>
            ))}
          </tbody>
        </ReportTable>
      )}

      {reportType === "EMI Report" && (
        <ReportTable title="EMI Report">
          <thead className="bg-gray-100">
            <tr>
              <TableHead>Date</TableHead>
              <TableHead>Liability</TableHead>
              <TableHead>From Asset</TableHead>
              <TableHead align="right">EMI</TableHead>
              <TableHead align="right">Principal</TableHead>
              <TableHead align="right">Interest</TableHead>
              <TableHead>Remarks</TableHead>
            </tr>
          </thead>

          <tbody>
            {emiTransactions.map((transaction) => (
              <tr key={transaction.id}>
                <TableCell>{formatDate(transaction.transactionDate)}</TableCell>
                <TableCell>{transaction.liabilityName}</TableCell>
                <TableCell>{transaction.fromAssetName}</TableCell>
                <TableCell align="right">
                  {formatCurrency(transaction.amount)}
                </TableCell>
                <TableCell align="right">
                  {formatCurrency(transaction.principalAmount)}
                </TableCell>
                <TableCell align="right">
                  {formatCurrency(transaction.interestAmount)}
                </TableCell>
                <TableCell>{transaction.remarks}</TableCell>
              </tr>
            ))}
          </tbody>
        </ReportTable>
      )}

      {reportType === "Credit Card Report" && (
        <ReportTable title="Credit Card Report">
          <thead className="bg-gray-100">
            <tr>
              <TableHead>Date</TableHead>
              <TableHead>Card</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>From Asset</TableHead>
              <TableHead align="right">Amount</TableHead>
              <TableHead>Remarks</TableHead>
            </tr>
          </thead>

          <tbody>
            {creditCardTransactions.map((transaction) => (
              <tr key={transaction.id}>
                <TableCell>{formatDate(transaction.transactionDate)}</TableCell>
                <TableCell>{transaction.liabilityName}</TableCell>
                <TableCell>{transaction.transactionType}</TableCell>
                <TableCell>{transaction.category}</TableCell>
                <TableCell>{transaction.fromAssetName || "-"}</TableCell>
                <TableCell align="right">
                  {formatCurrency(transaction.amount)}
                </TableCell>
                <TableCell>{transaction.remarks}</TableCell>
              </tr>
            ))}
          </tbody>
        </ReportTable>
      )}

      {reportType === "Business Finance Report" && (
        <ReportTable title="Business Finance Report">
          <thead className="bg-gray-100">
            <tr>
              <TableHead>Date</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>From</TableHead>
              <TableHead>To</TableHead>
              <TableHead align="right">Amount</TableHead>
              <TableHead>Remarks</TableHead>
            </tr>
          </thead>

          <tbody>
            {businessFinanceTransactions.map((transaction) => (
              <tr key={transaction.id}>
                <TableCell>{formatDate(transaction.transactionDate)}</TableCell>
                <TableCell>{transaction.transactionType}</TableCell>
                <TableCell>{transaction.category}</TableCell>
                <TableCell>{transaction.fromAssetName || "-"}</TableCell>
                <TableCell>{transaction.toAssetName || "-"}</TableCell>
                <TableCell align="right">
                  {formatCurrency(transaction.amount)}
                </TableCell>
                <TableCell>{transaction.remarks}</TableCell>
              </tr>
            ))}
          </tbody>
        </ReportTable>
      )}

      {reportType === "Due Report" && (
        <ReportTable title="Due Report">
          <thead className="bg-gray-100">
            <tr>
              <TableHead>Status</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Module</TableHead>
              <TableHead>Linked</TableHead>
              <TableHead>Party</TableHead>
              <TableHead>Title</TableHead>
              <TableHead align="right">Amount</TableHead>
              <TableHead>Frequency</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Last Settled</TableHead>
            </tr>
          </thead>

          <tbody>
            {filteredDues.map((dueItem) => (
              <tr key={dueItem.id}>
                <TableCell>{dueItem.status}</TableCell>
                <TableCell>{dueItem.dueType}</TableCell>
                <TableCell>{dueItem.module}</TableCell>
                <TableCell>{getLinkedDueName(dueItem)}</TableCell>
                <TableCell>{dueItem.partyName || "-"}</TableCell>
                <TableCell>{dueItem.title}</TableCell>
                <TableCell align="right">
                  {formatCurrency(calculateDueAmount(dueItem))}
                </TableCell>
                <TableCell>{dueItem.frequency}</TableCell>
                <TableCell>{formatDate(dueItem.dueDate)}</TableCell>
                <TableCell>{formatDate(dueItem.lastSettledDueDate)}</TableCell>
              </tr>
            ))}
          </tbody>
        </ReportTable>
      )}

      {reportType === "Cash Flow Report" && (
        <div className="mt-6 rounded-lg border bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-xl font-bold">Cash Flow Report</h3>

          <table className="w-full border-collapse border">
            <tbody>
              <CashFlowRow
                title="Receipts"
                amount={totalReceipts}
                color="green"
              />
              <CashFlowRow
                title="Payments"
                amount={totalPayments}
                color="red"
              />
              <CashFlowRow
                title="Loans / Investments"
                amount={totalLoansOrInvestments}
                color="purple"
              />
              <CashFlowRow
                title="Credit Card Spend"
                amount={totalCreditCardSpend}
                color="orange"
              />
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: "green" | "red" | "teal" | "orange";
}) {
  const colorClass = {
    green: "text-green-600",
    red: "text-red-600",
    teal: "text-teal-600",
    orange: "text-orange-600",
  }[color];

  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <h2 className={`text-2xl font-bold ${colorClass}`}>
        {formatCurrency(value)}
      </h2>
    </div>
  );
}

function ReportTable({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-6 rounded-lg border bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-xl font-bold">{title}</h3>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border">{children}</table>
      </div>
    </div>
  );
}

function TableHead({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <th
      className={`border p-2 ${align === "right" ? "text-right" : "text-left"}`}
    >
      {children}
    </th>
  );
}

function TableCell({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  return (
    <td
      className={`border p-2 ${align === "right" ? "text-right" : "text-left"}`}
    >
      {children}
    </td>
  );
}

function CashFlowRow({
  title,
  amount,
  color,
}: {
  title: string;
  amount: number;
  color: "green" | "red" | "purple" | "orange";
}) {
  const colorClass = {
    green: "text-green-600",
    red: "text-red-600",
    purple: "text-purple-600",
    orange: "text-orange-600",
  }[color];

  return (
    <tr>
      <td className="border p-3 font-semibold">{title}</td>
      <td className={`border p-3 text-right font-bold ${colorClass}`}>
        {formatCurrency(amount)}
      </td>
    </tr>
  );
}
