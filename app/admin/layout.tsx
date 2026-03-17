"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import Sidebar from "./components/shared/sidebar";
import Topbar from "./components/shared/topbar";
import "./styles/admin.css";
import "boxicons/css/boxicons.min.css";
import clsx from "clsx";

// ✅ Define admin roles
const ADMIN_ROLES = ["admin", "product-lead", "content-lead"];

// ✅ Role-based redirect function
function getRedirectByRole(role: string): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "product-lead":
      return "/admin/products";
    case "content-lead":
      return "/admin/blogs";
    case "customer":
    default:
      return "/user/account";
  }
}

// ✅ Check if user can access specific path
function canAccessPath(userRole: string, path: string): boolean {
  // Admin có thể truy cập mọi trang
  if (userRole === "admin") return true;
  
  // Product-lead chỉ truy cập products
  if (userRole === "product-lead") {
    return path.startsWith("/admin/products") || path === "/admin/profile" || path === "/admin/settings";
  }
  
  // Content-lead chỉ truy cập blogs
  if (userRole === "content-lead") {
    return path.startsWith("/admin/blogs") || path === "/admin/profile" || path === "/admin/settings";
  }
  
  return false;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState<{type: string, message: string} | null>(null);
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  
  useEffect(() => {
    // Đợi session load xong
    if (status === "loading") return;

    // Nếu chưa login -> về trang login
    if (!session) {
      console.log("❌ No session, redirecting to login");
      router.replace(`/user/login?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }

    // Kiểm tra role admin
    const userRole = (session.user as any)?.role || "customer";
    const userStatus = (session.user as any)?.status;
    
    console.log("🔍 Admin Layout Check:", {
      userRole,
      userStatus,
      pathname,
      hasAdminRole: ADMIN_ROLES.includes(userRole)
    });

    // Account bị vô hiệu hóa
    if (userStatus === "inactive" || userStatus === 0) {
      console.log("❌ Inactive account");
      setError({
        type: "account_disabled",
        message: "Tài khoản của bạn đã bị vô hiệu hóa. Vui lòng liên hệ quản trị viên."
      });
      return;
    }

    // Không phải admin role
    if (!ADMIN_ROLES.includes(userRole)) {
      console.log(`❌ Invalid role: ${userRole}`);
      setError({
        type: "unauthorized",
        message: "Bạn không có quyền truy cập trang quản trị. Vui lòng đăng nhập bằng tài khoản có quyền admin."
      });
      return;
    }

    // Kiểm tra quyền truy cập path cụ thể
    if (!canAccessPath(userRole, pathname)) {
      console.log(`❌ Role ${userRole} cannot access ${pathname}`);
      const correctPath = getRedirectByRole(userRole);
      router.replace(correctPath);
      return;
    }

    // Clear error nếu mọi thứ OK
    setError(null);
    console.log(`✅ Admin access OK: ${session.user?.name} (${userRole})`);
  }, [session, status, router, pathname]);

  // Handle login redirect
  const handleLoginRedirect = async () => {
    try {
      // Sign out current session first
      await signOut({ redirect: false });
      // Redirect to login
      router.replace(`/user/login?callbackUrl=${encodeURIComponent(pathname)}`);
    } catch (error) {
      console.error("Error during logout:", error);
      router.replace("/user/login");
    }
  };

  // Loading state
  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F5F6F9]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-gray-600">Đang kiểm tra quyền truy cập...</div>
        </div>
      </div>
    );
  }

  // Error state - show login button
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F5F6F9]">
        <div className="max-w-md w-full mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            {/* Error Icon */}
            <div className="mb-6">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100">
                <i className="bx bx-error text-2xl text-red-600"></i>
              </div>
            </div>

            {/* Error Message */}
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Không thể truy cập
            </h3>
            <p className="text-gray-600 mb-8">
              {error.message}
            </p>

            {/* Login Button */}
            <button
              onClick={handleLoginRedirect}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
            >
              <i className="bx bx-log-in"></i>
              Đăng nhập lại
            </button>

            {/* Additional Info */}
            <p className="text-sm text-gray-500 mt-4">
              Nếu bạn cho rằng đây là lỗi, vui lòng liên hệ với quản trị viên hệ thống.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Security check - không render nếu không hợp lệ
  const userRole = (session?.user as any)?.role;
  const userStatus = (session?.user as any)?.status;
  
  if (!session || 
      !ADMIN_ROLES.includes(userRole) || 
      userStatus === "inactive" || 
      userStatus === 0 ||
      !canAccessPath(userRole, pathname)) {
    return null; // Sẽ được redirect bởi useEffect
  }

  // Render admin layout
  return (
    <div className="flex h-screen overflow-hidden bg-[#F5F6F9]">
      <aside
        className={clsx(
          "fixed z-40 top-0 left-0 h-full w-64 bg-white border-r shadow transition-transform duration-300",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0 lg:static"
        )}
      >
        <Sidebar 
          onToggleSidebar={() => setSidebarOpen(false)} 
          userRole={userRole}
        />
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <div className="flex-1 flex flex-col">
        <Topbar 
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)} 
          userRole={userRole}
        />
        <main className="flex-1 overflow-y-auto p-4">
          {children}
        </main>
      </div>
    </div>
  );
}