"use client";

import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { signOut, useSession } from "next-auth/react";

interface TopbarProps {
  onToggleSidebar: () => void;
  userRole: string; // 👈 thêm dòng này
}

interface UserData {
  _id: string;
  name: string;
  username: string;
  email?: string;
  phone?: string;
  role?: string;
}

// Mapping role từ code sang tên hiển thị
const roleDisplayMap = {
  admin: "Quản trị hệ thống",
  "product-lead": "Quản lý vận hành", 
  "content-lead": "Quản lý truyền thông",
  customer: "Khách hàng"
};

export default function Topbar({ onToggleSidebar }: TopbarProps) {
  const { data: session } = useSession();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (!session?.user?.id) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/user/${session.user.id}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success && data.user) {
            setUserData({
              _id: data.user._id,
              name: data.user.name || data.user.username || session.user.name || "Người dùng",
              username: data.user.username || data.user.name || session.user.name || "Người dùng",
              email: data.user.email || session.user.email || undefined,
              phone: data.user.phone,
              role: data.user.role || session.user.role || "customer"
            });
            setLoading(false);
            return;
          }
        }

        // Nếu API không có hoặc lỗi, dùng thông tin từ session
        console.log("Fallback to session data, session.user.role:", session.user.role);
        setUserData({
          _id: session.user.id,
          name: session.user.name || "Người dùng",
          username: session.user.name || "Người dùng", 
          email: session.user.email || undefined,
          role: session.user.role || "customer"
        });

      } catch (err) {
        console.error("Lỗi fetch user:", err);
        // Fallback data từ session khi có lỗi
        setUserData({
          _id: session.user.id,
          name: session.user.name || "Người dùng",
          username: session.user.name || "Người dùng", 
          email: session.user.email || undefined,
          role: session.user.role || "customer"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [session]);

// Thay thế hàm handleLogoutClick trong Topbar component
const handleLogoutClick = () => {
  Swal.fire({
    title: "Bạn chắc chắn muốn đăng xuất?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Đăng xuất",
    cancelButtonText: "Hủy",
    confirmButtonColor: "#960130",
    cancelButtonColor: "#ccc",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        // Xóa cookie token
        document.cookie = "token=; path=/; max-age=0; Secure; SameSite=Strict";
        
        // Sử dụng signOut của NextAuth để xóa session đúng cách
        await signOut({ 
          redirect: false // Không tự động redirect
        });
        
        Swal.fire("Đã đăng xuất!", "", "success").then(() => {
          // Redirect với query parameter logout=true
          window.location.href = "/user/login?logout=true";
        });
      } catch (error) {
        console.error("Lỗi khi đăng xuất:", error);
        // Fallback nếu signOut fail
        window.location.href = "/user/login?logout=true";
      }
    }
  });
};
  // Hiển thị loading khi đang fetch data
  if (loading) {
    return (
      <header className="flex items-center justify-between px-4 py-3 bg-primary text-white shadow md:pl-6">
        <button
          className="lg:hidden"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          <i className="bx bx-menu text-2xl"></i>
        </button>
        
        <h1 className="text-lg font-semibold font-roboto">Trang quản trị</h1>
        
        <div className="flex items-center space-x-4">
          <div className="animate-pulse flex items-center gap-3">
            <div className="bg-white/20 px-3 py-1 rounded-full h-8 w-32"></div>
            <div className="bg-white/10 px-3 py-1 rounded-full h-8 w-24"></div>
          </div>
        </div>
      </header>
    );
  }

  // Lấy thông tin hiển thị
  const displayName = userData?.name || session?.user?.name || "Người dùng";
  const userRole = userData?.role || session?.user?.role || "customer";
  const displayRole = roleDisplayMap[userRole as keyof typeof roleDisplayMap] || "Khách hàng";

  // Debug log để kiểm tra
  console.log("Debug role info:", {
    "userData.role": userData?.role,
    "session.user.role": session?.user?.role,
    "final userRole": userRole,
    "displayRole": displayRole
  });

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-primary text-white shadow md:pl-6">
      <button
        className="lg:hidden"
        onClick={onToggleSidebar}
        aria-label="Toggle sidebar"
      >
        <i className="bx bx-menu text-2xl"></i>
      </button>

      <h1 className="text-lg font-semibold font-roboto">Trang quản trị</h1>

      <div className="flex items-center space-x-4">
        {/* Hiển thị thông tin user và role */}
        <div className="flex items-center gap-3">
          {/* Tên user */}
          <div className="flex items-center gap-2 bg-white/20 px-3 py-1 rounded-full">
            <i className="bx bx-user text-sm"></i>
            <span className="font-medium text-sm max-w-32 truncate" title={displayName}>
              {displayName}
            </span>
          </div>

          {/* Role của user */}
          <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full border border-white/30">
            <i className={`bx text-sm ${
              userRole === 'admin' ? 'bx-crown' :
              userRole === 'product-lead' ? 'bx-package' :
              userRole === 'content-lead' ? 'bx-edit-alt' :
              'bx-user'
            }`}></i>
            <span className="text-sm font-medium max-w-28 truncate" title={displayRole}>
              {displayRole}
            </span>
          </div>
        </div>

        {/* Nút đăng xuất */}
        <button
          onClick={handleLogoutClick}
          className="flex items-center gap-2 transition hover:opacity-80 bg-white/10 px-3 py-2 rounded-md hover:bg-white/20"
          title="Đăng xuất"
        >
          <i className="bx bx-log-out text-xl"></i>
          <span className="hidden sm:inline text-sm">Đăng xuất</span>
        </button>
      </div>
    </header>
  );
}