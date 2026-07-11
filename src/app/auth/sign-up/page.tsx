"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignUpPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSignUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      if (!data.session) {
        setMessage("Account created. Check your email before signing in.");
        return;
      }

      router.replace("/auth/account");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to create the account.",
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
          maxWidth: "440px",
          padding: "32px",
          border: "1px solid #d1d5db",
          borderRadius: "12px",
          background: "#ffffff",
        }}
      >
        <h1 style={{ marginTop: 0 }}>Create PWM Account</h1>

        <form onSubmit={handleSignUp} style={{ display: "grid", gap: "16px" }}>
          <label style={{ display: "grid", gap: "6px" }}>
            Full name
            <input
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
              autoComplete="name"
              style={{
                padding: "10px 12px",
                border: "1px solid #94a3b8",
                borderRadius: "6px",
              }}
            />
          </label>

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
              autoComplete="new-password"
              style={{
                padding: "10px 12px",
                border: "1px solid #94a3b8",
                borderRadius: "6px",
              }}
            />
          </label>

          <label style={{ display: "grid", gap: "6px" }}>
            Confirm password
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              autoComplete="new-password"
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
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        {message && (
          <p
            style={{
              marginTop: "16px",
              padding: "10px",
              background: "#f1f5f9",
              borderRadius: "6px",
            }}
          >
            {message}
          </p>
        )}

        <p style={{ marginBottom: 0, marginTop: "20px" }}>
          Already registered? <Link href="/auth/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
