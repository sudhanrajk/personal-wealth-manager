import {
  createServerClient,
} from "@supabase/ssr";

import {
  NextResponse,
  type NextRequest,
} from "next/server";

const PUBLIC_PATHS = new Set([
  "/auth/login",
  "/auth/sign-up",
  "/auth/forgot-password",
  "/auth/callback",
  "/auth/update-password",
]);

const AUTH_ENTRY_PATHS = new Set([
  "/auth/login",
  "/auth/sign-up",
  "/auth/forgot-password",
]);

export async function updateSession(
  request: NextRequest,
) {
  let supabaseResponse =
    NextResponse.next({
      request,
    });

  const supabaseUrl =
    process.env
      .NEXT_PUBLIC_SUPABASE_URL;

  const supabasePublishableKey =
    process.env
      .NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL in the .env.local file.",
    );
  }

  if (!supabasePublishableKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in the .env.local file.",
    );
  }

  const supabase =
    createServerClient(
      supabaseUrl,
      supabasePublishableKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },

          setAll(cookiesToSet) {
            cookiesToSet.forEach(
              ({
                name,
                value,
              }) => {
                request.cookies.set(
                  name,
                  value,
                );
              },
            );

            supabaseResponse =
              NextResponse.next({
                request,
              });

            cookiesToSet.forEach(
              ({
                name,
                value,
                options,
              }) => {
                supabaseResponse.cookies.set(
                  name,
                  value,
                  options,
                );
              },
            );
          },
        },
      },
    );

  const { data, error } =
    await supabase.auth.getClaims();

  const isAuthenticated =
    !error &&
    Boolean(data?.claims);

  const pathname =
    request.nextUrl.pathname;

  const isPublicPath =
    PUBLIC_PATHS.has(pathname);

  if (
    !isAuthenticated &&
    !isPublicPath
  ) {
    const loginUrl =
      request.nextUrl.clone();

    loginUrl.pathname =
      "/auth/login";

    loginUrl.search = "";

    return NextResponse.redirect(
      loginUrl,
    );
  }

  if (
    isAuthenticated &&
    AUTH_ENTRY_PATHS.has(pathname)
  ) {
    const homeUrl =
      request.nextUrl.clone();

    homeUrl.pathname = "/";
    homeUrl.search = "";

    return NextResponse.redirect(
      homeUrl,
    );
  }

  return supabaseResponse;
}
