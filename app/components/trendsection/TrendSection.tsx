"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Roboto } from "next/font/google";
const roboto = Roboto({ subsets: ["latin"], weight: ["500"] });
import Image from "next/image";
import MaxWidthWrapper from "../../components/maxWidthWrapper";
// Hàm helper loại bỏ HTML tag
function stripHtml(html: string) {
  return html.replace(/<[^>]*>?/gm, "").trim();
}

export default function TrendSection() {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetchBlogs = async () => {
    try {
      const res = await fetch("/api/blog?onlyVisible=true");
      const data = await res.json();

      // Nếu API trả mảng thì dùng luôn, nếu không thì lấy data.items (nếu có)
      setBlogs(Array.isArray(data) ? data : data.items || []);
    } catch (error) {
      console.error("Lỗi fetch blogs:", error);
      setBlogs([]); // fallback
    } finally {
      setLoading(false);
    }
  };

  fetchBlogs();
}, []);


  if (loading) return <p className="text-center py-10">Đang tải...</p>;

  return (
    <section className="bg-gray-50 py-12 mb-16">
      {/* Bọc toàn bộ nội dung trong MaxWidthWrapper */}
      <MaxWidthWrapper>
        {/* Tiêu đề */}
        <h2
          className={`${roboto.className} text-[32px] md:text-[36px] font-medium text-[#960130] text-center mb-10`}
        >
          Xu Hướng & Phong Cách
        </h2>

        {/* Grid card */}
<div className="grid grid-cols-1 md:grid-cols-3 gap-8">
  {Array.isArray(blogs) &&
    blogs.slice(0, 3).map((blog) => (
      <div
        key={blog._id}
        className="bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden"
      >
{/* Ảnh */}
{blog.images?.length > 0 ? (
  <div className="w-full">
    <Image
      src={blog.images[0]}
      alt={blog.title}
      width={600}
      height={400}
      className="w-full object-contain"
    />
  </div>
) : (
  <div className="w-full h-64 bg-gray-200 flex items-center justify-center text-gray-500">
    No Image
  </div>
)}

{/* Nội dung */}
<div className="p-4">
  <h3 className="font-semibold text-base mb-2">{blog.title}</h3>
  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
    {stripHtml(blog.subcontent || blog.content)}
  </p>

  <hr className="my-4 border-t border-gray-200" />

  <div className="flex items-center justify-between text-sm text-[#666666]">
    <span>
      {new Date(blog.created_at).toLocaleDateString("vi-VN")}
    </span>
    <Link
      href={`/user/blog/${blog._id}`}
      className="flex items-center gap-1 hover:text-[#B3123D] transition-colors"
    >
      Xem thêm →
    </Link>
  </div>
</div>

            </div>
          ))}
        </div>
      </MaxWidthWrapper>
    </section>
  );
}
