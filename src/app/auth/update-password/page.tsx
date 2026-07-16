"use client";

import Link from "next/link";
import {
  type FormEvent,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import { createClient } from "../../../lib/supabase/client";

export default function UpdatePasswordPage() {
  const router = useRouter();

  const [password, setPassword] =
    useState("");

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  const [message, setMessage] =
    useState(
      "Checking your authentication session...",
    );

  const [hasSession, setHasSession] =
    useState(false);

  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function checkUser() {
      const supabase = createClient();

      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (!isMounted) {
        return;
      }

      if (error || !user) {
        setHasSession(false);
        setMessage(
          "No valid password-reset session was found. Request a new reset email or sign in again.",
        );
        return;
      }

      setHasSession(true);
      setMessage("");
    }

    void checkUser();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleUpdate(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setMessage("");

    if (password.length < 8) {
      setMessage(
        "Use a password with at least 8 characters.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setMessage(
        "Passwords do not match.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();

      const { error } =
        await supabase.auth.updateUser({
          password,
        });

      if (error) {
        setMessage(error.message);
        return;
      }

      await supabase.auth.signOut();

      router.replace("/auth/login");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to update the password.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-gray-50 p-6">
      <section className="w-full max-w-md rounded-xl border bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-purple-700">
          Change PWM Password
        </h1>

        <p className="mt-2 text-gray-600">
          Set a new password for your PWM
          account.
        </p>

        {hasSession && (
          <form
            onSubmit={handleUpdate}
            className="mt-6 grid gap-4"
          >
            <label className="grid gap-1.5">
              <span className="font-medium">
                New password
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
                minLength={8}
                autoComplete="new-password"
                className="rounded border border-gray-400 px-3 py-2"
              />
            </label>

            <label className="grid gap-1.5">
              <span className="font-medium">
                Confirm new password
              </span>

              <input
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(
                    event.target.value,
                  )
                }
                required
                minLength={8}
                autoComplete="new-password"
                className="rounded border border-gray-400 px-3 py-2"
              />
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer rounded bg-purple-700 px-4 py-2.5 font-semibold text-white hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Updating..."
                : "Update password"}
            </button>
          </form>
        )}

        {message && (
          <p className="mt-4 rounded bg-amber-50 p-3 text-amber-800">
            {message}
          </p>
        )}

        <p className="mt-5 text-center">
          <Link
            href={
              hasSession
                ? "/"
                : "/auth/forgot-password"
            }
            className="font-semibold text-purple-700 hover:underline"
          >
            {hasSession
              ? "Return to PWM"
              : "Request a new reset email"}
          </Link>
        </p>
      </section>
    </main>
  );
}
