import { Asset } from "../../contsants/asset";

type AssetSummaryProps = {
  assets: Asset[];
};

export default function AssetSummary({ assets }: AssetSummaryProps) {
  const groups = ["Personal", "Business", "Investment", "Other"];

  return (
    <div
      style={{
        border: "1px solid #ccc",
        padding: "20px",
        marginTop: "20px",
      }}
    >
      <h2
        style={{
          marginBottom: "20px",
          fontSize: "24px",
        }}
      >
        Asset Summary
      </h2>

      {groups.map((group) => {
        const groupAssets = assets.filter(
          (asset) => asset.assetGroup === group,
        );

        const total = groupAssets.reduce(
          (sum, asset) => sum + (asset.currentBalance ?? asset.openingBalance ?? 0),
          0,
        );

        if (groupAssets.length === 0) return null;

        return (
          <div key={group} style={{ marginBottom: "20px" }}>
            <h3
              style={{
                marginTop: "20px",
                marginBottom: "10px",
                color: "#2563eb",
              }}
            >
              {group}
            </h3>

            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                marginTop: "10px",
                marginBottom: "20px",
              }}
            >
              <thead>
                <tr>
                  <th
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      textAlign: "left",
                    }}
                  >
                    Asset
                  </th>

                  <th
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      textAlign: "right",
                    }}
                  >
                    Value
                  </th>
                </tr>
              </thead>

              <tbody>
                {groupAssets.map((asset) => (
                  <tr key={asset.id} className="odd:bg-white even:bg-gray-50">
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                      }}
                    >
                      {asset.assetName}
                    </td>

                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "right",
                      }}
                    >
                      ₹{(asset.currentBalance ?? asset.openingBalance ?? 0).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}

                <tr>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      fontWeight: "bold",
                    }}
                  >
                    Total
                  </td>

                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      textAlign: "right",
                      fontWeight: "bold",
                    }}
                  >
                    ₹{total.toLocaleString("en-IN")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}
