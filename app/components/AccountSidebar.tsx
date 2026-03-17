'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { useState, useEffect, useCallback, useMemo } from 'react';

interface User {
  username: string;
  role: string;
}

export default function AccountSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Memoize navigation items để tránh re-render không cần thiết
const navItems = useMemo(() => {
  const items = [
    { 
      href: '/user/account', 
      label: 'Thông tin', 
      icon: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
        </svg>
      )
    },
    { 
      href: '/user/account/orderhistory', 
      label: 'Lịch sử đơn hàng', 
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      )
    },
    { 
      href: '/user/account/address', 
      label: 'Địa chỉ', 
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      )
    },
    { 
      href: '/user/account/changepassword', 
      label: 'Đổi mật khẩu', 
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      )
    },
  ];

  // 👉 Nếu user login bằng Google thì bỏ item đổi mật khẩu
  if (session?.user?.provider === 'google') {
    return items.filter(item => item.href !== '/user/account/changepassword');
  }

  return items;
}, [session?.user?.provider]);


  // Redirect nếu chưa đăng nhập - sử dụng useCallback để tối ưu
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/user/login');
    }
  }, [status, router]);

  // Fetch thông tin user khi đã login - tối ưu với useCallback
  const fetchUser = useCallback(async () => {
    if (status !== 'authenticated' || !session?.user?.id) return;

    try {
      const res = await fetch(`/api/user/${session.user.id}`);
      if (!res.ok) return;
              
      const data = await res.json();
      if (data.success) setUser(data.user);
    } catch (error) {
      console.error('Lỗi lấy thông tin user:', error);
    }
  }, [status, session?.user?.id]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // Tối ưu handleLogout với useCallback
  const handleLogout = useCallback(async () => {
    if (isLoggingOut) return; // tránh double click

    setIsLoggingOut(true);
    try {
      // Xóa cookie token
      document.cookie = "token=; path=/; max-age=0; Secure; SameSite=Strict";
      document.cookie = "next-auth.session-token=; path=/; max-age=0; Secure; SameSite=Strict";
      document.cookie = "__Secure-next-auth.session-token=; path=/; max-age=0; Secure; SameSite=Strict";

      // Logout và redirect luôn
      await signOut({
        redirect: true,
        callbackUrl: '/user/login?logout=true'
      });

    } catch (error) {
      console.error('Logout error:', error);
      // fallback nếu lỗi vẫn redirect
      window.location.href = '/user/login?logout=true';
    }
  }, [isLoggingOut]);

  // Loading UI - Responsive
  if (status === 'loading') {
    return (
      <aside className="bg-white rounded-xl p-3 sm:p-4 lg:p-5 shadow-md w-full animate-pulse flex-shrink-0 h-fit">
        <div className="h-5 sm:h-6 bg-gray-200 rounded mb-3 sm:mb-4"></div>
        <div className="h-3 sm:h-4 bg-gray-200 rounded mb-2 sm:mb-3 w-3/4"></div>
        <div className="space-y-1 sm:space-y-2">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-7 sm:h-8 bg-gray-200 rounded"></div>
          ))}
        </div>
      </aside>
    );
  }

  // Nếu đang logout, hiển thị loading state - Responsive
  if (isLoggingOut) {
    return (
      <aside className="bg-white rounded-xl p-3 sm:p-4 lg:p-5 shadow-md w-full flex-shrink-0 h-fit">
        <div className="flex flex-col sm:flex-row items-center justify-center py-6 sm:py-8">
          <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-[#960130] mb-2 sm:mb-0"></div>
          <span className="sm:ml-2 text-[#960130] text-sm sm:text-base text-center">Đang đăng xuất...</span>
        </div>
      </aside>
    );
  }

  return (
    <aside className="bg-white rounded-xl p-3 sm:p-4 lg:p-5 shadow-md w-full transition-all duration-300 flex-shrink-0 h-fit font-roboto">
    {/* Header user */}
    <h3 className="text-lg sm:text-xl font-semibold text-[#960130] mb-3 sm:mb-4 border-b border-gray-200 pb-2">
      {user ? (
       <p className="mb-2 sm:mb-3 text-sm sm:text-base">
       <span className="block sm:inline text-gray-700 font-normal">
         Xin chào,
       </span>
       <span className="text-[#960130] block sm:inline sm:ml-1 font-semibold text-base sm:text-lg">
         {user.username}
       </span>
     </p>
     
      ) : (
        <div className="mb-2 sm:mb-3 flex items-center text-sm sm:text-base text-gray-500">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#960130] mr-2 flex-shrink-0"></div>
          <span className="truncate">Đang tải thông tin...</span>
        </div>
      )}
    </h3>
  
   {/* Menu */}
<nav>
  <ul className="space-y-1 text-sm sm:text-base">
    {navItems.map(({ href, label, icon }) => (
      <li key={href}>
        <Link
          href={href}
          className={`flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 group
            ${pathname === href
              ? "bg-gray-100 text-gray-900 font-medium shadow-sm"
              : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
            }`}
        >
          <span className="mr-3 flex-shrink-0 transition-transform group-hover:scale-110 text-gray-500 group-hover:text-gray-700">
            <div className="w-5 h-5">{icon}</div>
          </span>
          <span className="truncate">{label}</span>
        </Link>
      </li>
    ))}

    {status === "authenticated" && (
      <li className="pt-2 mt-2 border-t border-gray-200">
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="w-full flex items-center px-3 py-2.5 rounded-lg transition-all duration-200 text-gray-600 hover:bg-gray-50 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <span className="mr-3 flex-shrink-0 transition-transform group-hover:scale-110">
            <div className="w-5 h-5">
              {isLoggingOut ? (
                <div className="animate-spin rounded-full w-full h-full border-b-2 border-gray-400"></div>
              ) : (
                <svg className="w-full h-full" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
              )}
            </div>
          </span>
          <span className="truncate">
            {isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
          </span>
        </button>
      </li>
    )}
  </ul>
</nav>

  </aside>
  
  );
  
}