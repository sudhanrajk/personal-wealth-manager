"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleLogout() {
    setIsSigningOut(true);

    try {
      const supabase = createClient();
      await supabase.auth.signOut();

      router.replace("/auth/login");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isSigningOut}
      style={{
        padding: "10px 16px",
        borderRadius: "6px",
        cursor: isSigningOut ? "not-allowed" : "pointer",
      }}
    >
      {isSigningOut ? "Signing out..." : "Sign out"}
    </button>
  );
}
