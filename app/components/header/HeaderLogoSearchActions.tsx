// components/header/HeaderLogoSearchActions.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import "boxicons/css/boxicons.min.css";
import MaxWidthWrapper from "../maxWidthWrapper";
import { useCartStore } from "@/store/cartStore";
import { useSession, signOut } from "next-auth/react";
import { useWishlistCount } from "@/app/user/hooks/useWishlistCount";
import SearchModal from "./SearchModal";


interface UserFromDB {
  id: string;
  name: string;
  username: string;
  fullName: string;
  email: string;
  phone: string;
  avatar: string;
  provider: string;
}

function UserAvatar({ name, avatar }: { name?: string | null; avatar?: string | null }) {
  const initial = (name || "A").trim().charAt(0).toUpperCase();
  
  if (avatar) {
    return (
      <span className="relative inline-flex h-9 w-9 overflow-hidden rounded-full bg-gray-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={avatar} alt={name || "avatar"} className="h-full w-full object-cover" />
      </span>
    );
  }
  
  return (
    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#960130] text-white">
      {initial}
    </span>
  );
}

export default function HeaderLogoSearchActions() {
  const [searchTerm, setSearchTerm] = useState("");
  const cartItems = useCartStore((s) => s.items);
  const totalProducts = cartItems.reduce((t, i) => t + i.quantity, 0);
  const [results, setResults] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userFromDB, setUserFromDB] = useState<UserFromDB | null>(null);
  
  const { count: wishlistCount } = useWishlistCount();
  const { data: session, status } = useSession();
  const isAuthed = status === "authenticated";
  const sessionUser = session?.user as any | undefined;

  // Fetch user data from MongoDB
  const fetchUserFromDB = async (userId?: string, userEmail?: string) => {
    if (!userId && !userEmail) return;
    
    try {
      let url = '';
      if (userId) {
        url = `/api/user/information?id=${userId}`;
      } else if (userEmail) {
        url = `/api/user/information?email=${encodeURIComponent(userEmail)}`;
      }

      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.user) {
          const userData: UserFromDB = {
            id: data.user.id,
            name: data.user.name || data.user.username || '',
            username: data.user.username || '',
            fullName: data.user.fullName || data.user.name || data.user.username || '',
            email: data.user.email || '',
            phone: data.user.phone || '',
            avatar: data.user.avatar || '',
            provider: data.user.provider || 'credentials'
          };
          setUserFromDB(userData);
          
          // Cập nhật localStorage nếu có
          if (typeof window !== 'undefined') {
            const localUser = localStorage.getItem('user');
            if (localUser) {
              try {
                const parsed = JSON.parse(localUser);
                const updated = {
                  ...parsed,
                  ...userData,
                  _id: userData.id,
                  fullName: userData.fullName
                };
                localStorage.setItem('user', JSON.stringify(updated));
              } catch (err) {
                console.error('Failed to update localStorage:', err);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch user from DB:', error);
    }
  };

  // Effect để fetch user data khi authenticated
  useEffect(() => {
    if (status === 'authenticated' && sessionUser) {
      const userId = sessionUser.id;
      const userEmail = sessionUser.email;
      
      if (userId || userEmail) {
        fetchUserFromDB(userId, userEmail);
      }
    } else if (status === 'unauthenticated' && typeof window !== 'undefined') {
      // Kiểm tra localStorage nếu không có session
      const localUser = localStorage.getItem('user');
      if (localUser) {
        try {
          const userData = JSON.parse(localUser);
          const userId = userData._id || userData.id;
          const userEmail = userData.email;
          
          if (userId || userEmail) {
            fetchUserFromDB(userId, userEmail);
          }
        } catch (err) {
          console.error('Failed to parse localStorage user:', err);
        }
      }
    }
  }, [session, status, sessionUser]);

  useEffect(() => {
    const delay = setTimeout(() => {
      if (searchTerm.trim()) {
        setLoading(true);
        fetch(`/api/search?q=${encodeURIComponent(searchTerm.trim())}`)
          .then((res) => res.json())
          .then((data) => {
            setResults(data);
            setOpen(true);
          })
          .finally(() => setLoading(false));
      } else {
        setResults([]);
        setOpen(false);
      }
    }, 400);
  
    return () => clearTimeout(delay);
  }, [searchTerm]);
  
  const [topProducts, setTopProducts] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/product/top")
      .then((res) => res.json())
      .then((data) => setTopProducts(data))
      .catch(() => setTopProducts([]));
  }, []);

  // Bỏ state keywords từ API, thay bằng mảng cố định
  const keywords = ["Áo thun", "Quần jean", "Balo", "Giày sneaker", "Áo khoác", "Túi xách"];

  // Lấy tên user ưu tiên từ MongoDB, fallback về session
  const getUserDisplayName = () => {
    // Ưu tiên dữ liệu từ MongoDB
    if (userFromDB?.fullName) return userFromDB.fullName;
    if (userFromDB?.name) return userFromDB.name;
    if (userFromDB?.username) return userFromDB.username;
    
    // Fallback về session
    if (sessionUser?.name) return sessionUser.name;
    if (sessionUser?.username) return sessionUser.username;
    if (sessionUser?.email) return sessionUser.email.split('@')[0];
    if (sessionUser?.phone) return sessionUser.phone;
    
    // Fallback cuối cùng từ localStorage
    if (typeof window !== 'undefined') {
      const localUser = localStorage.getItem('user');
      if (localUser) {
        try {
          const userData = JSON.parse(localUser);
          if (userData.fullName) return userData.fullName;
          if (userData.name) return userData.name;
          if (userData.username) return userData.username;
          if (userData.email) return userData.email.split('@')[0];
        } catch (err) {
          // Silent fail
        }
      }
    }
    
    return "Người dùng";
  };

  // Lấy avatar ưu tiên từ MongoDB
  const getUserAvatar = () => {
    if (userFromDB?.avatar) return userFromDB.avatar;
    if (sessionUser?.avatar) return sessionUser.avatar;
    if (sessionUser?.image) return sessionUser.image;
    return null;
  };

  // Kiểm tra xem có user không (session hoặc localStorage)
  const hasUser = isAuthed || (typeof window !== 'undefined' && localStorage.getItem('user'));

  return (
    <MaxWidthWrapper>
      {/* THÊM z-index cho toàn khối header để nổi lên trên menu dưới */}
      <div className="relative z-40 flex items-center justify-between gap-6 h-[110px]">
        {/* Logo Desktop */}
        <Link href="/" className="hidden md:flex items-center gap-2">
          <Image src="/images/logoAura.png" alt="Aura Store" width={140} height={200} priority />
        </Link>

        {/* Center Mobile Logo */}
        <div className="flex md:hidden justify-center flex-1">
          <Link href="/" className="flex items-center gap-2">
            <Image src="/images/logoAura.png" alt="Aura Store" width={100} height={40} priority />
          </Link>
        </div>

        {/* Search Desktop */}
        <div className="hidden md:flex items-center border border-[#666666] rounded-lg overflow-hidden w-[500px]">
          <input
            type="text"
            placeholder="Tìm kiếm sản phẩm..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-3 outline-none"
          />
         <button
            onClick={() => setOpen(true)}
            className="bg-[#960130] text-white px-5 py-3 flex items-center justify-center"
          >
            <i className="bx bx-search text-2xl"></i>
          </button>
        </div>

        <SearchModal
          open={open}
          searchTerm={searchTerm}
          setOpen={setOpen}
          setSearchTerm={setSearchTerm}
          loading={loading}
          results={results}
          topProducts={topProducts}
          keywords={keywords}
        />

        {/* Actions Desktop */}
        <div className="hidden md:flex items-center gap-16 rounded-md px-2 py-2">
          {/* Tài khoản */}
          {!hasUser ? (
            <Link
              href="/user/login"
              className="flex flex-col items-center gap-1 hover:text-[#B3123D] transition-colors w-20 text-center"
            >
              <i className="bx bx-user text-3xl"></i>
              <span className="text-sm font-normal whitespace-nowrap">Tài khoản</span>
            </Link>
          ) : (
            <div className="relative group/account">
              <button
                className="flex items-center gap-3 hover:text-[#B3123D] transition-colors"
                aria-haspopup="menu"
                aria-expanded="false"
              >
                <UserAvatar name={getUserDisplayName()} avatar={getUserAvatar()} />
                <div className="flex flex-col items-start">
                  <span className="text-sm leading-tight">Xin chào,</span>
                  <span className="text-base font-medium leading-tight max-w-[160px] truncate">
                    {getUserDisplayName()}
                  </span>
                </div>
                <i className="bx bx-chevron-down text-2xl" />
              </button>

              {/* Dropdown — THÊM z-index cao để nằm trên menu */}
              {/* WRAPPER tạo cầu nối, KHÔNG dùng mt-3 */}
              <div
                className="
                  absolute right-0 top-full z-[60] pt-3
                  opacity-0 invisible translate-y-1
                  transition
                  group-hover/account:opacity-100 group-hover/account:visible group-hover/account:translate-y-0
                  group-focus-within/account:opacity-100 group-focus-within/account:visible group-focus-within/account:translate-y-0
                  pointer-events-none group-hover/account:pointer-events-auto group-focus-within/account:pointer-events-auto
                "
                role="menu"
              >
                {/* Panel thật */}
                <div className="w-56 rounded-xl border bg-white shadow-2xl">
                  <Link
                    href="/user/account"
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 rounded-t-xl"
                    role="menuitem"
                  >
                    <i className="bx bx-id-card text-xl" />
                    Thông tin cá nhân
                  </Link>

                  <Link
                    href="/user/wishlist"
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50"
                    role="menuitem"
                  >
                    <i className="bx bx-heart text-xl" />
                    Yêu thích
                    <span className="ml-auto text-xs bg-[#960130] text-white rounded-full px-2">{wishlistCount}</span>
                  </Link>

                  <Link
                    href="/user/account/orderhistory"
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50"
                    role="menuitem"
                  >
                    <i className="bx bx-package text-xl" />
                    Đơn hàng của tôi
                  </Link>

                  <button
                    onClick={() => {
                      // Clear localStorage và MongoDB data khi logout
                      if (typeof window !== 'undefined') {
                        localStorage.removeItem('user');
                      }
                      setUserFromDB(null);
                      signOut({ callbackUrl: "/" });
                    }}
                    className="w-full text-left flex items-center gap-3 px-4 py-3 hover:bg-gray-50 rounded-b-xl"
                    role="menuitem"
                  >
                    <i className="bx bx-log-out text-xl" />
                    Đăng xuất
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Yêu thích — KHÔNG RỚT CHỮ */}
          <Link
            href="/user/wishlist"
            className="flex flex-col items-center w-20 text-center gap-1 relative hover:text-[#B3123D] transition-colors"
          >
            <i className="bx bx-heart text-3xl"></i>
            <span className="absolute -top-0.5 -right-1.5 bg-[#960130] text-white text-xs rounded-full px-1">
              {wishlistCount}
            </span>
            <span className="text-sm font-normal whitespace-nowrap">Yêu thích</span>
          </Link>

          {/* Giỏ hàng — KHÔNG RỚT CHỮ */}
          <Link
            href="/user/cart"
            className="flex flex-col items-center w-20 text-center gap-1 relative hover:text-[#B3123D] transition-colors"
          >
            <i className="bx bx-cart text-3xl"></i>
            <span className="absolute -top-0.5 -right-1.5 bg-[#960130] text-white text-xs rounded-full px-1">
              {totalProducts}
            </span>
            <span className="text-sm font-normal whitespace-nowrap">Giỏ hàng</span>
          </Link>
        </div>
      </div>
    </MaxWidthWrapper>
  );
}