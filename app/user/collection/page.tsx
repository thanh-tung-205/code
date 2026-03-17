"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import MaxWidthWrapper from "../../components/maxWidthWrapper";
import Header from "@/components/header/Header";
import { Roboto } from "next/font/google";
import { stripHtmlTags } from "@/admin/components/shared/stripHtmlTags";
import FullWidthBanner from "../components/shared/FullWidthBanner";
import ChatBox from "@/components/chat-box/ChatBox";
const roboto = Roboto({ subsets: ["latin"], weight: ["400"] });

interface Collection {
  _id: string;
  name: string;
  description?: string;
  thumbnail_url?: string;
  created_at?: string | Date;
}

export default function CollectionPage() {
  const [collections, setCollections] = useState<Collection[]>([]);

  useEffect(() => {
    const fetchCollections = async () => {
      // ✅ đúng endpoint số nhiều + tắt cache ở client
      const res = await fetch("/api/collection?onlyActive=true", { cache: "no-store" });
      const data = await res.json();
      setCollections(data);
    };
    fetchCollections();
  }, []);

  return (
    <>
   <Header />
   <section className="bg-white relative isolate">
      {/* Breadcrumb */}
      <div className="">
        <MaxWidthWrapper>
          <nav className="text-sm text-gray-500 py-3">
            <Link href="/" className="hover:underline">Trang chủ</Link>
            <span className="mx-2">/</span>
            <span>Bộ sưu tập</span>
          </nav>
        </MaxWidthWrapper>
      </div>

      <FullWidthBanner order={0} />

      <MaxWidthWrapper>
  <main className={`${roboto.className} px-4 md:px-0 py-6 md:py-8`}>
    {collections.length === 0 ? (
      <div className="text-[#666666]">Chưa có bộ sưu tập nào.</div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {collections.map((item) => (
   <article key={item._id}>
   <h2 className="text-[20px] font-normal break-words mb-2">
     {item.name}
   </h2>
 {/* Ảnh lớn - có thể chỉnh kích thước & khoảng cách */}
{/* Ảnh lớn – chỉnh được kích thước & khoảng cách, mobile không quá cao */}
<div className="relative overflow-hidden mb-4 bg-white">
  <div className="relative w-full 
                  h-[360px] sm:h-[420px] md:h-[560px] lg:h-[630px] 
                  max-h-[80vh]">
    <Image
      src={item.thumbnail_url || "/images/placeholder-collection.jpg"}
      alt={item.name}
      fill
      className="object-contain"
      sizes="(max-width: 768px) 100vw, 50vw"
      priority={false}
    />
  </div>
</div>

    
      {/* Mô tả */}
      {item.description && (
        <p className="text-[16px] font-normal leading-relaxed text-[#666] mt-1">
          {stripHtmlTags(item.description)}
        </p>
      )}
    
      <div className="h-px bg-gray-200 my-4" />
    </article>
    
      ))}
    </div>
    
    )}
  </main>
</MaxWidthWrapper>
<ChatBox />
    </section>
    </>
  );
}
