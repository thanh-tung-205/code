// app/admin/unauthorized/page.tsx
"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function AdminUnauthorizedPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const userRole = (session?.user as any)?.role || "customer";

  const handleGoBack = () => {
    // Redirect về trang phù hợp theo role
    switch (userRole) {
      case "admin":
        router.push("/admin");
        break;
      case "product-lead":
        router.push("/admin/products");
        break;
      case "content-lead":
        router.push("/admin/blogs");
        break;
      default:
        router.push("/");
        break;
    }
  };

  const getRoleDisplayName = (role: string): string => {
    const roleNames: { [key: string]: string } = {
      'admin': 'Quản trị hệ thống',
      'product-lead': 'Quản lý vận hành', 
      'content-lead': 'Quản lý truyền thông',
      'customer': 'Khách hàng'
    };
    return roleNames[role] || role;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Logo */}
        <div className="mb-8">
          <Image
            src="/images/logo.png"
            alt="Aura Store"
            width={120}
            height={45}
            className="mx-auto"
            priority
          />
        </div>

        {/* Error Icon */}
        <div className="mb-6">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.314 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
        </div>

        {/* Error Message */}
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Không có quyền truy cập
        </h1>
        
        <p className="text-gray-600 mb-2">
          Bạn không có quyền truy cập vào trang này.
        </p>
        
        <p className="text-sm text-gray-500 mb-8">
          Tài khoản: <span className="font-medium">{session?.user?.name}</span>
          <br />
          Vai trò: <span className="font-semibold text-blue-600">
            {getRoleDisplayName(userRole)}
          </span>
        </p>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleGoBack}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition duration-200 font-medium"
          >
            Về trang chính của bạn
          </button>
          
          <button
            onClick={() => router.back()}
            className="w-full border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 transition duration-200 font-medium"
          >
            Quay lại trang trước
          </button>
        </div>

        {/* Contact Admin */}
        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">
            <svg className="w-4 h-4 inline mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            Nếu bạn cho rằng đây là lỗi, vui lòng liên hệ quản trị viên.
          </p>
        </div>
      </div>
    </div>
  );
}