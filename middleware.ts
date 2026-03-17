// middleware.ts - Debug version with detailed logging
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

const DEBUG = process.env.NODE_ENV === 'development';

// Helper function để redirect theo role
function getRedirectByRole(role: string, baseUrl: string): string {
  switch (role) {
    case "admin":
      return `${baseUrl}/admin`;
    case "product-lead":
      return `${baseUrl}/admin/products`;
    case "content-lead":
      return `${baseUrl}/admin/blogs`;
    case "customer":
    default:
      return `${baseUrl}/user/account`;
  }
}

export default withAuth(
  function middleware(req) {
    // ✅ ALWAYS LOG: Để biết middleware có chạy không
    console.log(`🚀 MIDDLEWARE TRIGGERED: ${req.nextUrl.pathname}`);
    
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;
    const isFromLogout = req.nextUrl.searchParams.get('logout') === 'true';
    const baseUrl = req.nextUrl.origin;

    // ✅ ENHANCED DEBUG: Log toàn bộ token content
    if (DEBUG) {
      console.log('🔍 NextAuth Middleware Debug:', {
        path,
        hasToken: !!token,
        fullToken: token, // Log toàn bộ token để debug
        tokenKeys: token ? Object.keys(token) : [],
      });
    }

    const isHomeRoute = path === "/";
    const isAdminRoute = path.startsWith("/admin");
    const isAccountRoute = path.startsWith("/user/account");
    const isLoginRoute = path === "/user/login";
    
    // ✅ SAFE ACCESS: Kiểm tra token tồn tại trước khi access properties
    const userRole = token?.role || "customer";
    const userStatus = token?.status;
    const isInactive = !token || ["inactive", 0, "0", undefined, null].includes(userStatus);

    if (DEBUG) {
      console.log('👤 User info:', {
        userRole,
        userStatus,
        isInactive,
        tokenId: token?.id,
        tokenEmail: token?.email
      });
    }

    // 🏠 Home page redirect logic
    if (isHomeRoute && token && !isFromLogout && !isInactive) {
      // Chỉ redirect non-customer users
      if (userRole !== "customer") {
        const redirectUrl = getRedirectByRole(userRole, "");
        console.log(`🔄 Home redirect: ${userRole} -> ${redirectUrl}`);
        return NextResponse.redirect(new URL(redirectUrl, req.url));
      }
      console.log(`👤 Customer stays on home page`);
    }

    // 1️⃣ Redirect nếu user đã login mà vào login page
    if (isLoginRoute && token && !isFromLogout && !isInactive) {
      console.log(`🔄 Redirecting logged in user with role: ${userRole}`);
      return NextResponse.redirect(new URL(getRedirectByRole(userRole, ""), req.url));
    }

    // 2️⃣ Admin routes protection
    if (isAdminRoute) {
      // Chưa login
      if (!token) {
        console.log('❌ Admin route accessed without token');
        const loginUrl = new URL("/user/login", req.url);
        loginUrl.searchParams.set("callbackUrl", path);
        return NextResponse.redirect(loginUrl);
      }
      
      // Account bị khóa
      if (isInactive) {
        console.log('❌ Inactive user trying to access admin');
        return NextResponse.redirect(new URL("/user/login?error=account_disabled", req.url));
      }
      
      // Không có quyền admin
      if (!["admin", "product-lead", "content-lead"].includes(userRole)) {
        console.log(`❌ Customer (${userRole}) trying to access admin`);
        return NextResponse.redirect(new URL("/?error=unauthorized", req.url));
      }

      // ✅ CRITICAL: Redirect /admin theo role - PHẢI ĐẶT TRƯỚC authorization check
      if (path === "/admin" && userRole !== "admin") {
        console.log(`🔄 MANDATORY REDIRECT: ${userRole} cannot access /admin dashboard`);
        const roleRedirect = userRole === "product-lead" ? "/admin/products" : "/admin/blogs";
        return NextResponse.redirect(new URL(roleRedirect, req.url));
      }

      // Specific route permissions
      if (path.startsWith("/admin/users") && userRole !== "admin") {
        console.log(`❌ Non-admin (${userRole}) trying to access user management`);
        return NextResponse.redirect(new URL("/admin/unauthorized", req.url));
      }
      
      console.log(`✅ Admin access granted for ${userRole}`);
    }

    // 3️⃣ Account routes protection
    if (isAccountRoute) {
      if (!token || (!token.id && !token.email && !token.name) || isInactive) {
        console.log('❌ Account route accessed without valid token');
        const loginUrl = new URL("/user/login", req.url);
        loginUrl.searchParams.set("callbackUrl", path);
        loginUrl.searchParams.set("reason", "auth_required");
        return NextResponse.redirect(loginUrl);
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        const isHomeRoute = path === "/";
        const isAdminRoute = path.startsWith("/admin");
        const isAccountRoute = path.startsWith("/user/account");
        
        // ✅ SAFE ACCESS
        const userRole = token?.role || "customer";
        const userStatus = token?.status;

        if (DEBUG) {
          console.log('🔐 Authorization check:', {
            path,
            hasToken: !!token,
            userRole,
            userStatus,
            tokenData: token ? {
              id: token.id,
              email: token.email,
              role: token.role,
              status: token.status
            } : null
          });
        }

        // ✅ Home page - luôn cho phép
        if (isHomeRoute) return true;

        // Public routes luôn cho phép
        if (!isAdminRoute && !isAccountRoute) return true;

        // Token phải tồn tại
        if (!token) {
          if (DEBUG) console.log('❌ No token found for protected route');
          return false;
        }

        const isInactive = ["inactive", 0, "0", undefined, null].includes(userStatus);

        // Account routes - cần token active
        if (isAccountRoute) {
          const authorized = !isInactive;
          if (DEBUG) console.log(`🔐 Account route authorized: ${authorized}`);
          return authorized;
        }

        // Admin routes - cần role phù hợp và account active
        if (isAdminRoute) {
          const hasAdminRole = ["admin", "product-lead", "content-lead"].includes(userRole);
          const authorized = hasAdminRole && !isInactive;
          if (DEBUG) console.log(`🔐 Admin route authorized: ${authorized} (role: ${userRole}, active: ${!isInactive})`);
          return authorized;
        }

        return true;
      }
    }
  }
);

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};