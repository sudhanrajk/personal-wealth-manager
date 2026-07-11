"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SupabaseTestPage() {
  const [status, setStatus] = useState("Checking Supabase connection...");

  useEffect(() => {
    async function checkConnection() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase.auth.getSession();

        if (error) {
          setStatus(`Connection failed: ${error.message}`);
          return;
        }

        if (data.session) {
          setStatus("Supabase connected. A user session is active.");
          return;
        }

        setStatus("Supabase connected successfully. No user is logged in yet.");
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unknown connection error";

        setStatus(`Connection failed: ${message}`);
      }
    }

    checkConnection();
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "24px",
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: "640px",
          padding: "32px",
          border: "1px solid #d1d5db",
          borderRadius: "12px",
        }}
      >
        <h1 style={{ marginBottom: "16px" }}>
          PWM V2 Supabase Connection Test
        </h1>

        <p>{status}</p>
      </section>
    </main>
  );
}
