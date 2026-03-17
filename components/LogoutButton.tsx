'use client';
import { signOut } from "next-auth/react";

export default function LogoutButton() {
  const handleLogout = () => {
    localStorage.setItem('loggedOut', 'true'); // 🔹 Đánh dấu đã logout
    signOut({ callbackUrl: '/user/login' });   // 🔹 Xoá session + redirect
  };

  return (
    <button onClick={handleLogout} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">
      Đăng xuất
    </button>
  );
}
