/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

const V1_STORAGE_KEYS = [
  "assets",
  "liabilities",
  "transactions",
  "ledger",
  "dueItems",
] as const;

type StorageKey = (typeof V1_STORAGE_KEYS)[number];

type GenericRecord = Record<string, unknown>;

type StorageScanItem = {
  key: StorageKey;
  exists: boolean;
  bytes: number;
  count: number;
  data: GenericRecord[];
  error: string;
};

type ReferenceIssue = {
  source: string;
  record: string;
  field: string;
  missingName: string;
};

function isGenericRecord(
  value: unknown,
): value is GenericRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function readString(
  record: GenericRecord,
  field: string,
) {
  const value = record[field];

  return typeof value === "string"
    ? value.trim()
    : "";
}

function normalizeName(value: string) {
  return value.trim().toLocaleLowerCase();
}

function getRecordLabel(
  record: GenericRecord,
  fallback: string,
) {
  return (
    readString(record, "assetName") ||
    readString(record, "liabilityName") ||
    readString(record, "title") ||
    readString(record, "transactionType") ||
    readString(record, "id") ||
    fallback
  );
}

function scanStorage(): StorageScanItem[] {
  return V1_STORAGE_KEYS.map((key) => {
    const rawValue = localStorage.getItem(key);

    if (rawValue === null) {
      return {
        key,
        exists: false,
        bytes: 0,
        count: 0,
        data: [],
        error: "",
      };
    }

    try {
      const parsed: unknown = JSON.parse(rawValue);

      if (!Array.isArray(parsed)) {
        return {
          key,
          exists: true,
          bytes: new Blob([rawValue]).size,
          count: 0,
          data: [],
          error:
            "The stored value exists but is not a JSON array.",
        };
      }

      const records = parsed.filter(
        isGenericRecord,
      );

      if (records.length !== parsed.length) {
        return {
          key,
          exists: true,
          bytes: new Blob([rawValue]).size,
          count: records.length,
          data: records,
          error:
            "Some stored entries are not valid objects.",
        };
      }

      return {
        key,
        exists: true,
        bytes: new Blob([rawValue]).size,
        count: records.length,
        data: records,
        error: "",
      };
    } catch (error) {
      return {
        key,
        exists: true,
        bytes: new Blob([rawValue]).size,
        count: 0,
        data: [],
        error:
          error instanceof Error
            ? error.message
            : "Invalid JSON.",
      };
    }
  });
}

function getStatusCount(
  records: GenericRecord[],
  status: string,
) {
  return records.filter(
    (record) =>
      readString(record, "status") === status,
  ).length;
}

function findDuplicateNames(
  records: GenericRecord[],
  field: string,
) {
  const nameCounts = new Map<string, {
    displayName: string;
    count: number;
  }>();

  records.forEach((record) => {
    const name = readString(record, field);

    if (!name) {
      return;
    }

    const normalizedName = normalizeName(name);

    const existing =
      nameCounts.get(normalizedName);

    nameCounts.set(normalizedName, {
      displayName:
        existing?.displayName ?? name,
      count: (existing?.count ?? 0) + 1,
    });
  });

  return Array.from(nameCounts.values())
    .filter((item) => item.count > 1)
    .sort((a, b) =>
      a.displayName.localeCompare(
        b.displayName,
      ),
    );
}


function findDuplicateAssetScopes(
  records: GenericRecord[],
) {
  const scopeCounts = new Map<
    string,
    {
      displayName: string;
      count: number;
    }
  >();

  records.forEach((record) => {
    const assetGroup =
      readString(
        record,
        "assetGroup",
      );

    const assetType =
      readString(
        record,
        "assetType",
      );

    const assetName =
      readString(
        record,
        "assetName",
      );

    if (
      !assetGroup ||
      !assetType ||
      !assetName
    ) {
      return;
    }

    const key = [
      normalizeName(assetGroup),
      normalizeName(assetType),
      normalizeName(assetName),
    ].join("::");

    const existing =
      scopeCounts.get(key);

    scopeCounts.set(key, {
      displayName:
        existing?.displayName ??
        `${assetName} — ${assetGroup} / ${assetType}`,

      count:
        (existing?.count ?? 0) +
        1,
    });
  });

  return Array.from(
    scopeCounts.values(),
  )
    .filter(
      (item) => item.count > 1,
    )
    .sort((a, b) =>
      a.displayName.localeCompare(
        b.displayName,
      ),
    );
}

function findMissingRequiredFields(
  records: GenericRecord[],
  fields: string[],
) {
  const issues: string[] = [];

  records.forEach((record, index) => {
    fields.forEach((field) => {
      if (!readString(record, field)) {
        issues.push(
          `Record ${index + 1}: missing ${field}`,
        );
      }
    });
  });

  return issues;
}

function findReferenceIssues(
  assets: GenericRecord[],
  liabilities: GenericRecord[],
  transactions: GenericRecord[],
  dues: GenericRecord[],
): ReferenceIssue[] {
  const assetNames = new Set(
    assets
      .map((record) =>
        normalizeName(
          readString(record, "assetName"),
        ),
      )
      .filter(Boolean),
  );

  const liabilityNames = new Set(
    liabilities
      .map((record) =>
        normalizeName(
          readString(
            record,
            "liabilityName",
          ),
        ),
      )
      .filter(Boolean),
  );

  const issues: ReferenceIssue[] = [];

  transactions.forEach((record, index) => {
    const recordLabel = getRecordLabel(
      record,
      `Transaction ${index + 1}`,
    );

    [
      "fromAssetName",
      "toAssetName",
    ].forEach((field) => {
      const name = readString(record, field);

      if (
        name &&
        !assetNames.has(normalizeName(name))
      ) {
        issues.push({
          source: "Transaction",
          record: recordLabel,
          field,
          missingName: name,
        });
      }
    });

    const liabilityName = readString(
      record,
      "liabilityName",
    );

    if (
      liabilityName &&
      !liabilityNames.has(
        normalizeName(liabilityName),
      )
    ) {
      issues.push({
        source: "Transaction",
        record: recordLabel,
        field: "liabilityName",
        missingName: liabilityName,
      });
    }
  });

  dues.forEach((record, index) => {
    const recordLabel = getRecordLabel(
      record,
      `Due ${index + 1}`,
    );

    const assetName = readString(
      record,
      "linkedAssetName",
    );

    if (
      assetName &&
      !assetNames.has(normalizeName(assetName))
    ) {
      issues.push({
        source: "Due",
        record: recordLabel,
        field: "linkedAssetName",
        missingName: assetName,
      });
    }

    const liabilityName = readString(
      record,
      "linkedLiabilityName",
    );

    if (
      liabilityName &&
      !liabilityNames.has(
        normalizeName(liabilityName),
      )
    ) {
      issues.push({
        source: "Due",
        record: recordLabel,
        field: "linkedLiabilityName",
        missingName: liabilityName,
      });
    }
  });

  return issues;
}

function getTimestampForFileName() {
  return new Date()
    .toISOString()
    .replaceAll(":", "-")
    .replaceAll(".", "-");
}

export default function V1MigrationAuditPage() {
  const [scanItems, setScanItems] = useState<
    StorageScanItem[]
  >([]);

  const [lastScannedAt, setLastScannedAt] =
    useState("");

  const refreshScan = useCallback(() => {
    setScanItems(scanStorage());
    setLastScannedAt(
      new Date().toLocaleString("en-IN"),
    );
  }, []);

  useEffect(() => {
    refreshScan();
  }, [refreshScan]);

  const storageMap = useMemo(() => {
    return new Map(
      scanItems.map((item) => [
        item.key,
        item,
      ]),
    );
  }, [scanItems]);

  const assets =
    storageMap.get("assets")?.data ?? [];

  const liabilities =
    storageMap.get("liabilities")?.data ?? [];

  const transactions =
    storageMap.get("transactions")?.data ?? [];

  const ledger =
    storageMap.get("ledger")?.data ?? [];

  const dueItems =
    storageMap.get("dueItems")?.data ?? [];

  const duplicateAssets = useMemo(
    () =>
      findDuplicateAssetScopes(
        assets,
      ),
    [assets],
  );

  const duplicateLiabilities = useMemo(
    () =>
      findDuplicateNames(
        liabilities,
        "liabilityName",
      ),
    [liabilities],
  );

  const missingAssetFields = useMemo(
    () =>
      findMissingRequiredFields(assets, [
        "assetGroup",
        "assetType",
        "assetName",
        "openingDate",
      ]),
    [assets],
  );

  const missingLiabilityFields = useMemo(
    () =>
      findMissingRequiredFields(
        liabilities,
        [
          "liabilityGroup",
          "liabilityType",
          "liabilityName",
          "openingDate",
        ],
      ),
    [liabilities],
  );

  const referenceIssues = useMemo(
    () =>
      findReferenceIssues(
        assets,
        liabilities,
        transactions,
        dueItems,
      ),
    [
      assets,
      liabilities,
      transactions,
      dueItems,
    ],
  );

  const parseErrors = scanItems.filter(
    (item) => item.error,
  );

  const hasBlockingIssues =
    parseErrors.length > 0 ||
    duplicateAssets.length > 0 ||
    duplicateLiabilities.length > 0 ||
    missingAssetFields.length > 0 ||
    missingLiabilityFields.length > 0;

  function exportBackup() {
    const backup = {
      format: "PWM_V1_LOCALSTORAGE_BACKUP",
      version: 1,
      exportedAt: new Date().toISOString(),
      source: window.location.origin,
      summary: Object.fromEntries(
        scanItems.map((item) => [
          item.key,
          {
            exists: item.exists,
            count: item.count,
            bytes: item.bytes,
            error: item.error || null,
          },
        ]),
      ),
      data: Object.fromEntries(
        scanItems.map((item) => [
          item.key,
          item.data,
        ]),
      ),
    };

    const blob = new Blob(
      [JSON.stringify(backup, null, 2)],
      {
        type: "application/json",
      },
    );

    const downloadUrl =
      URL.createObjectURL(blob);

    const anchor =
      document.createElement("a");

    anchor.href = downloadUrl;
    anchor.download =
      `pwm-v1-backup-${getTimestampForFileName()}.json`;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(downloadUrl);
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <section className="rounded-lg border bg-white p-6 shadow-sm">
          <h1 className="text-3xl font-bold text-indigo-700">
            PWM V1 LocalStorage Backup & Migration Audit
          </h1>

          <p className="mt-2 text-gray-600">
            This page only reads the old PWM V1
            LocalStorage records. It does not insert,
            update or delete anything in Supabase.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={exportBackup}
              className="cursor-pointer rounded bg-indigo-600 px-5 py-2 font-semibold text-white hover:bg-indigo-700"
            >
              Export Complete V1 Backup JSON
            </button>

            <button
              type="button"
              onClick={refreshScan}
              className="cursor-pointer rounded bg-gray-700 px-5 py-2 font-semibold text-white hover:bg-gray-800"
            >
              Refresh LocalStorage Scan
            </button>
          </div>

          {lastScannedAt && (
            <p className="mt-3 text-sm text-gray-500">
              Last scanned: {lastScannedAt}
            </p>
          )}
        </section>

        <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {scanItems.map((item) => (
            <article
              key={item.key}
              className="rounded-lg border bg-white p-5 shadow-sm"
            >
              <h2 className="text-lg font-bold">
                {item.key}
              </h2>

              <p className="mt-3 text-3xl font-bold">
                {item.count}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {item.exists
                  ? `${item.bytes.toLocaleString(
                      "en-IN",
                    )} bytes`
                  : "Key not found"}
              </p>

              {item.error && (
                <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">
                  {item.error}
                </p>
              )}
            </article>
          ))}
        </section>

        <section className="mt-6 rounded-lg border bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold">
            Lifecycle Summary
          </h2>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-2 text-left">
                    Module
                  </th>
                  <th className="border p-2 text-right">
                    Total
                  </th>
                  <th className="border p-2 text-right">
                    Active
                  </th>
                  <th className="border p-2 text-right">
                    Closed
                  </th>
                  <th className="border p-2 text-right">
                    Deleted
                  </th>
                </tr>
              </thead>

              <tbody>
                {[
                  ["Assets", assets],
                  ["Liabilities", liabilities],
                  ["Transactions", transactions],
                  ["Ledger", ledger],
                  ["Dues", dueItems],
                ].map(([label, records]) => {
                  const typedRecords =
                    records as GenericRecord[];

                  return (
                    <tr key={label as string}>
                      <td className="border p-2 font-medium">
                        {label as string}
                      </td>
                      <td className="border p-2 text-right">
                        {typedRecords.length}
                      </td>
                      <td className="border p-2 text-right">
                        {getStatusCount(
                          typedRecords,
                          "Active",
                        )}
                      </td>
                      <td className="border p-2 text-right">
                        {getStatusCount(
                          typedRecords,
                          "Closed",
                        )}
                      </td>
                      <td className="border p-2 text-right">
                        {getStatusCount(
                          typedRecords,
                          "Deleted",
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-6 rounded-lg border bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold">
            Migration Readiness
          </h2>

          <div
            className={`mt-4 rounded p-4 font-semibold ${
              hasBlockingIssues
                ? "bg-red-50 text-red-700"
                : "bg-green-50 text-green-700"
            }`}
          >
            {hasBlockingIssues
              ? "Blocking data issues were found. Do not start the V1 import yet."
              : "No blocking scoped master-data issues were found. The backup can proceed to the controlled import stage."}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <article className="rounded border p-4">
              <h3 className="font-bold">
                Duplicate Asset Scope Keys
              </h3>

              {duplicateAssets.length === 0 ? (
                <p className="mt-2 text-green-700">
                  None
                </p>
              ) : (
                <ul className="mt-2 list-disc pl-5">
                  {duplicateAssets.map((item) => (
                    <li key={item.displayName}>
                      {item.displayName} ({item.count})
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="rounded border p-4">
              <h3 className="font-bold">
                Duplicate Liability Names
              </h3>

              {duplicateLiabilities.length === 0 ? (
                <p className="mt-2 text-green-700">
                  None
                </p>
              ) : (
                <ul className="mt-2 list-disc pl-5">
                  {duplicateLiabilities.map(
                    (item) => (
                      <li key={item.displayName}>
                        {item.displayName} (
                        {item.count})
                      </li>
                    ),
                  )}
                </ul>
              )}
            </article>

            <article className="rounded border p-4">
              <h3 className="font-bold">
                Missing Required Asset Fields
              </h3>

              {missingAssetFields.length === 0 ? (
                <p className="mt-2 text-green-700">
                  None
                </p>
              ) : (
                <ul className="mt-2 list-disc pl-5">
                  {missingAssetFields.map(
                    (issue) => (
                      <li key={issue}>{issue}</li>
                    ),
                  )}
                </ul>
              )}
            </article>

            <article className="rounded border p-4">
              <h3 className="font-bold">
                Missing Required Liability Fields
              </h3>

              {missingLiabilityFields.length ===
              0 ? (
                <p className="mt-2 text-green-700">
                  None
                </p>
              ) : (
                <ul className="mt-2 list-disc pl-5">
                  {missingLiabilityFields.map(
                    (issue) => (
                      <li key={issue}>{issue}</li>
                    ),
                  )}
                </ul>
              )}
            </article>
          </div>
        </section>

        <section className="mt-6 rounded-lg border bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-bold">
            Missing Name References
          </h2>

          <p className="mt-2 text-gray-600">
            These are Transaction or Due names that do
            not match an Asset or Liability master in
            the old V1 LocalStorage data. They are not
            always blocking, but they must be reviewed
            before importing Transactions and Dues.
          </p>

          {referenceIssues.length === 0 ? (
            <p className="mt-4 rounded bg-green-50 p-4 font-semibold text-green-700">
              No missing references found.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border p-2 text-left">
                      Source
                    </th>
                    <th className="border p-2 text-left">
                      Record
                    </th>
                    <th className="border p-2 text-left">
                      Field
                    </th>
                    <th className="border p-2 text-left">
                      Missing master name
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {referenceIssues.map(
                    (issue, index) => (
                      <tr
                        key={`${issue.source}-${issue.record}-${issue.field}-${index}`}
                      >
                        <td className="border p-2">
                          {issue.source}
                        </td>
                        <td className="border p-2">
                          {issue.record}
                        </td>
                        <td className="border p-2">
                          {issue.field}
                        </td>
                        <td className="border p-2 font-semibold text-red-700">
                          {issue.missingName}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-6">
          <h2 className="text-xl font-bold text-amber-900">
            Important
          </h2>

          <p className="mt-2 text-amber-900">
            Keep the downloaded backup JSON in a safe
            folder. Do not clear browser data, remove
            LocalStorage keys or uninstall the browser
            until the full V1 import is completed and
            verified.
          </p>
        </section>
      </div>
    </main>
  );
}
