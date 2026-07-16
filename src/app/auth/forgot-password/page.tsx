"use client";

import Link from "next/link";
import {
  type FormEvent,
  useState,
} from "react";

import { createClient } from "../../../lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [isError, setIsError] =
    useState(false);

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  async function handleRequest(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setMessage("");
    setIsError(false);
    setIsSubmitting(true);

    try {
      const supabase = createClient();

      const redirectTo =
        `${window.location.origin}` +
        "/auth/callback" +
        "?next=/auth/update-password";

      const { error } =
        await supabase.auth
          .resetPasswordForEmail(
            email.trim(),
            {
              redirectTo,
            },
          );

      if (error) {
        setIsError(true);
        setMessage(error.message);
        return;
      }

      setMessage(
        "Password reset instructions have been sent. Check your email and open the reset link.",
      );
    } catch (error) {
      setIsError(true);
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to send the reset email.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-gray-50 p-6">
      <section className="w-full max-w-md rounded-xl border bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-purple-700">
          Reset PWM Password
        </h1>

        <p className="mt-2 text-gray-600">
          Enter the email address used for
          your PWM account.
        </p>

        <form
          onSubmit={handleRequest}
          className="mt-6 grid gap-4"
        >
          <label className="grid gap-1.5">
            <span className="font-medium">
              Email
            </span>

            <input
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
              autoComplete="email"
              className="rounded border border-gray-400 px-3 py-2"
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer rounded bg-purple-700 px-4 py-2.5 font-semibold text-white hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? "Sending..."
              : "Send reset email"}
          </button>
        </form>

        {message && (
          <p
            className={`mt-4 rounded p-3 ${
              isError
                ? "bg-red-50 text-red-700"
                : "bg-green-50 text-green-700"
            }`}
          >
            {message}
          </p>
        )}

        <p className="mt-5 text-center">
          <Link
            href="/auth/login"
            className="font-semibold text-purple-700 hover:underline"
          >
            Return to login
          </Link>
        </p>
      </section>
    </main>
  );
}
