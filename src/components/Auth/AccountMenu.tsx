"use client";

import Link from "next/link";
import {
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import { createClient } from "../../lib/supabase/client";

export default function AccountMenu() {
  const router = useRouter();

  const [email, setEmail] =
    useState("");

  const [errorMessage, setErrorMessage] =
    useState("");

  const [isSigningOut, setIsSigningOut] =
    useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadUser() {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (isMounted) {
        setEmail(user?.email ?? "");
      }
    }

    void loadUser();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSignOut() {
    setErrorMessage("");
    setIsSigningOut(true);

    try {
      const supabase = createClient();

      const { error } =
        await supabase.auth.signOut();

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      router.replace("/auth/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {errorMessage && (
        <span className="text-sm font-semibold text-red-700">
          {errorMessage}
        </span>
      )}

      <p className="text-sm text-gray-600">
        Signed in: {" "}
        <span
          className="font-semibold text-gray-900"
          title={email}
        >
          {email || "PWM User"}
        </span>
      </p>

      <Link
        href="/auth/update-password"
        className="rounded border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
      >
        Change Password
      </Link>

      <button
        type="button"
        onClick={() => {
          void handleSignOut();
        }}
        disabled={isSigningOut}
        className="cursor-pointer rounded bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSigningOut
          ? "Signing out..."
          : "Sign out"}
      </button>
    </div>
  );
}
