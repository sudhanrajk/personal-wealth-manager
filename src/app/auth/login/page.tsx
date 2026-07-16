"use client";

import Link from "next/link";
import {
  type FormEvent,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import { createClient } from "../../../lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  async function handleLogin(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setMessage("");
    setIsSubmitting(true);

    try {
      const supabase = createClient();

      const { error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (error) {
        setMessage(error.message);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to complete login.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-gray-50 p-6">
      <section className="w-full max-w-md rounded-xl border bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-purple-700">
          PWM Login
        </h1>

        <p className="mt-2 text-gray-600">
          Sign in to your Personal Wealth
          Management Platform.
        </p>

        <form
          onSubmit={handleLogin}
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

          <label className="grid gap-1.5">
            <span className="font-medium">
              Password
            </span>

            <input
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(
                  event.target.value,
                )
              }
              required
              autoComplete="current-password"
              className="rounded border border-gray-400 px-3 py-2"
            />
          </label>

          <div className="text-right">
            <Link
              href="/auth/forgot-password"
              className="text-sm font-semibold text-purple-700 hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer rounded bg-purple-700 px-4 py-2.5 font-semibold text-white hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? "Signing in..."
              : "Sign in"}
          </button>
        </form>

        {message && (
          <p className="mt-4 rounded bg-red-50 p-3 text-red-700">
            {message}
          </p>
        )}

        <p className="mt-5 text-center">
          New to PWM?{" "}
          <Link
            href="/auth/sign-up"
            className="font-semibold text-purple-700 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
