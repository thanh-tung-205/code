'use client';
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/header/Header";
import Footer from "@/components/footer/footer";
import MaxWidthWrapper from "@/components/shared/MaxWidthWrapper";
import ChatBox from "@/components/chat-box/ChatBox";

interface Blog {
  _id: string;
  title: string;
  content: string;
  subcontent: string;
  images?: string[];
  created_at?: string;
}

export default function BlogDetailPage() {
  const { id } = useParams();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await fetch(`/api/blog/${id}`);
        if (!res.ok) throw new Error("Lỗi fetch blog");
        const data = await res.json();
        setBlog(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchBlog();
  }, [id]);

  if (loading) return <p className="text-center py-10">Đang tải...</p>;
  if (!blog) return <p className="text-center py-10">Không tìm thấy bài viết.</p>;

  return (
    <>
      <Header />
         <MaxWidthWrapper>
       {/* Breadcrumb */}
  <div className="breadcrumb mb-3 text-xs sm:text-sm flex flex-wrap items-center gap-1 text-gray-600 py-6">
    <span>
      <Link href="/" className="hover:underline">Trang Chủ</Link>
    </span>
    <span className="separator">/</span>
    <Link href="/user/blog" className="hover:underline">Xu hướng mới</Link>
    <span className="separator">/</span>
    <span className="text-[#960130]">{blog.title}</span>
  </div>
        </MaxWidthWrapper>
     <div className="max-w-4xl mx-auto py-3 px-4 sm:py-4 sm:px-4">
 

  {/* Tiêu đề */}
  <h1 className="text-xl sm:text-3xl font-bold mb-3 sm:mb-4 leading-snug">
    {blog.title}
  </h1>

  {/* Ngày tạo */}
  <p className="text-xs sm:text-sm text-gray-500 mb-4 sm:mb-6">
    {new Date(blog.created_at || "").toLocaleDateString("vi-VN")}
  </p>

  {/* Ảnh */}
  {blog.images && blog.images.length > 0 && (
    <div className="mb-4 sm:mb-6">
      <Image
        src={blog.images[0]}
        alt={blog.title}
        width={900}
        height={500}
        className="w-full h-auto rounded-lg object-cover"
      />
    </div>
  )}

  {/* Nội dung */}
  <div
    className="prose prose-sm sm:prose-lg max-w-none prose-img:rounded-lg prose-img:w-full"
    dangerouslySetInnerHTML={{ __html: blog.content }}
  />
</div>
<Footer/>
<ChatBox />
    </>
  );
}
