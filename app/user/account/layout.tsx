'use client';

import { SessionProvider } from 'next-auth/react';
import AccountSidebar from '../../components/AccountSidebar'; 
import Header from '@/components/header/Header';
import Link from 'next/link';
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
     <Header/>
    <SessionProvider>
      <main className="bg-gray-100 min-h-screen py-6">
        <div className="max-w-6xl mx-auto px-4">
          {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-5 flex items-center gap-2">
          <Link href="/" className="hover:underline">Trang chủ</Link>
          <span>/</span>
          <span className="text-[#960130] font-medium">Thông tin tài khoản</span>
        </nav>
          <div className="grid md:grid-cols-[250px_1fr] gap-6">
            <AccountSidebar />
            <div className="bg-white rounded-xl p-6 shadow-md">
              {children}
            </div>
          </div>
        </div>
      </main>
    </SessionProvider>
    </>
  );
}
