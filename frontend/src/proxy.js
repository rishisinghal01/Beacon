import { NextResponse } from "next/server";
import { auth } from "./auth";

const Public_routes = ["/", "/admin/login"];

export async function proxy(req) {
  const { pathname } = req.nextUrl;
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico") ||
    /\.(png|jpg|jpeg|gif|svg|webp|ico)$/i.test(pathname)
  ) {
    return NextResponse.next();
  }
  if (Public_routes.includes(pathname)) {
    return NextResponse.next();
  }
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  const session = await auth();
  if (pathname.startsWith("/api")) {
    if (!session || !session.user) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        { status: 401 },
      );
    }
  }

  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") {
      // Allow access to the login page itself
      if (session && session.user?.role === "admin") {
        return NextResponse.redirect(new URL("/admin/partners", req.url));
      }
      return NextResponse.next();
    }

    if (!session || session.user?.role !== "admin") {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
  }

  if (!session) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (pathname.startsWith("/partner")) {
    if (pathname.startsWith("/partner/onboarding")) {
      if (
        pathname === "/partner/onboarding/status" ||
        pathname === "/partner/onboarding/vehicle"
      ) {
        return NextResponse.next();
      }

      try {
        const res = await fetch(new URL("/api/partner/status", req.url), {
          headers: {
            Cookie: req.headers.get("cookie") || "",
          },
        });
        if (res.ok) {
          const data = await res.json();
          const step = data.step;
          if (pathname === "/partner/onboarding/documents" && step < 1) {
            return NextResponse.redirect(
              new URL("/partner/onboarding/vehicle", req.url),
            );
          }
          if (pathname === "/partner/onboarding/bank" && step < 2) {
            return NextResponse.redirect(
              new URL("/partner/onboarding/documents", req.url),
            );
          }
          if (pathname === "/partner/onboarding/pricing" && step < 6) {
            return NextResponse.redirect(
              new URL("/partner/onboarding/status", req.url),
            );
          }
        } else {
          return NextResponse.redirect(
            new URL("/partner/onboarding/vehicle", req.url),
          );
        }
      } catch (e) {
        console.error("Proxy fetch error", e);
      }
      return NextResponse.next();
    }
    if (pathname.startsWith("/partner/kyc")) {
      return NextResponse.next();
    }
    
    if (session.user?.role != "partner") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  // Removed duplicate API check

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
