"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setIsSubmitting(true);

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      router.replace("/auth/account");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to complete login.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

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
          maxWidth: "420px",
          padding: "32px",
          border: "1px solid #d1d5db",
          borderRadius: "12px",
          background: "#ffffff",
        }}
      >
        <h1 style={{ marginTop: 0 }}>PWM Login</h1>

        <p style={{ color: "#475569" }}>
          Sign in to your Personal Wealth Manager.
        </p>

        <form onSubmit={handleLogin} style={{ display: "grid", gap: "16px" }}>
          <label style={{ display: "grid", gap: "6px" }}>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              style={{
                padding: "10px 12px",
                border: "1px solid #94a3b8",
                borderRadius: "6px",
              }}
            />
          </label>

          <label style={{ display: "grid", gap: "6px" }}>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoComplete="current-password"
              style={{
                padding: "10px 12px",
                border: "1px solid #94a3b8",
                borderRadius: "6px",
              }}
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              padding: "11px 16px",
              border: 0,
              borderRadius: "6px",
              cursor: isSubmitting ? "not-allowed" : "pointer",
            }}
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {message && (
          <p
            style={{
              marginTop: "16px",
              padding: "10px",
              background: "#fef2f2",
              borderRadius: "6px",
            }}
          >
            {message}
          </p>
        )}

        <p style={{ marginBottom: 0, marginTop: "20px" }}>
          New to PWM? <Link href="/auth/sign-up">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
