import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./logout-button";

export default async function AccountPage() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims) {
    redirect("/auth/login");
  }

  const email =
    typeof claims.email === "string" ? claims.email : "Signed-in user";

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "24px",
        background: "#f8fafc",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: "560px",
          padding: "32px",
          border: "1px solid #d1d5db",
          borderRadius: "12px",
          background: "#ffffff",
        }}
      >
        <h1 style={{ marginTop: 0 }}>PWM Authentication Successful</h1>

        <p>You are logged in as:</p>

        <p>
          <strong>{email}</strong>
        </p>

        <p>
          Supabase authentication cookies and the Next.js Proxy are working.
        </p>

        <LogoutButton />
      </section>
    </main>
  );
}
