'use client';

import Link from "next/link";
import React, { useEffect, useMemo, useState } from 'react';
import { stripHtmlTags } from '@/app/admin/components/shared/stripHtmlTags';
import Header from "@/components/header/Header";
import Footer from "@/components/footer/footer";
import ChatBox from "@/components/chat-box/ChatBox";

interface Blog {
  _id: string;
  title: string;
  subcontent: string;
  images?: string[];
  image?: string;
  created_at?: string;
  status: 'published' | 'draft' | 'scheduled';
}

type ApiResp =
  | { items: Blog[]; total: number; page: number; limit: number }
  | Blog[];

const FashionGrid = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(8);
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    let aborted = false;
    const fetchBlogs = async () => {
      setLoading(true);
      try {
        const url = new URL('/api/blog', window.location.origin);
        url.searchParams.set('onlyVisible', 'true');
        url.searchParams.set('page', String(page));
        url.searchParams.set('limit', String(limit));

        const res = await fetch(url.toString(), { cache: 'no-store' });
        const data: ApiResp = await res.json();
        if (aborted) return;

        if (Array.isArray(data)) {
          setTotal(data.length);
          const start = (page - 1) * limit;
          const end = start + limit;
          setBlogs(data.slice(start, end));
        } else {
          setBlogs(data.items);
          setTotal(data.total);
        }
      } catch (error) {
        console.error('Lỗi khi fetch blogs:', error);
      } finally {
        if (!aborted) setLoading(false);
      }
    };
    fetchBlogs();
    return () => {
      aborted = true;
    };
  }, [page, limit]);

  const totalPages = useMemo(() => {
    if (!total) return 1;
    return Math.max(1, Math.ceil(total / limit));
  }, [total, limit]);

  const pageList = useMemo(() => {
    const pages: (number | '...')[] = [];
    const max = totalPages;
    if (max <= 7) {
      for (let i = 1; i <= max; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (page > 4) pages.push('...');
    const start = Math.max(2, page - 1);
    const end = Math.min(max - 1, page + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (page < max - 3) pages.push('...');
    pages.push(max);
    return pages;
  }, [page, totalPages]);

  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-5 flex items-center gap-2">
          <Link href="/" className="hover:underline">Trang chủ</Link>
          <span>/</span>
          <span className="text-[#960130] font-medium">Xu hướng mới</span>
        </nav>

        {/* Title */}
        <h1 className="text-2xl md:text-4xl font-semibold text-center mb-10 text-[#960130]">
          Tin tức & xu hướng thời trang
        </h1>

        {loading ? (
          <p className="text-center">Đang tải bài viết...</p>
        ) : (
          <>
            {/* Grid card */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {blogs.map((blog) => {
                const cover = blog.images?.[0] || blog.image || '/images/default.jpg';
                const created = new Date(blog.created_at || "").toLocaleDateString("vi-VN");
                return (
                  <div
                    key={blog._id}
                    className="bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden flex flex-col"
                  >
                    {/* Ảnh */}
                    <Link href={`/user/blog/${blog._id}`} className="w-full h-56 overflow-hidden block">
                      <img
                        src={cover}
                        alt={blog.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </Link>

                  {/* Nội dung */}
                    <div className="p-4 flex flex-col flex-1">
                      {/* Tiêu đề */}
                      <h3 className="font-semibold text-base mb-2 line-clamp-2">
                        {blog.title}
                      </h3>

                      {/* Tóm tắt */}
                      <p className="text-sm text-gray-600 mb-4 line-clamp-3 flex-1">
                        {stripHtmlTags(blog.subcontent)}
                      </p>

                      {/* Divider */}
                      <hr className="my-3 border-gray-200" />

                      {/* Footer */}
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{created}</span>
                        <Link
                          href={`/user/blog/${blog._id}`}
                          className="text-[#960130] hover:underline font-medium"
                        >
                          Xem thêm →
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {total && total > limit && (
              <div className="flex justify-center items-center mt-10 gap-2">
                <button
                  className="px-3 py-1 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                >
                  ←
                </button>

                {pageList.map((p, idx) =>
                  p === '...' ? (
                    <span key={`dots-${idx}`} className="px-3 py-1 text-gray-400">…</span>
                  ) : (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`px-3 py-1 rounded-md border text-sm ${
                        p === page
                          ? "bg-[#960130] text-white border-[#960130]"
                          : "border-gray-300 text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}

                <button
                  className="px-3 py-1 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                >
                  →
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
      <ChatBox />
    </>
  );
};

export default FashionGrid;
