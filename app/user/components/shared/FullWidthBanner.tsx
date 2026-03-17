"use client";
import React from "react";
import Image from "next/image";

interface BannerImage { _id: string; image: string; }

export default function FullWidthBanner({ order }: { order: number }) {
  const [banner, setBanner] = React.useState<BannerImage | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/banner/order/${order}`, { cache: "no-store" });
        console.log("[Banner] status =", res.status);
        if (!res.ok) {
          setErr(`API status ${res.status}`);
          return;
        }
        const data = await res.json();
        console.log("[Banner] data =", data);
        if (!data?.image) {
          setErr("Không có field image");
          return;
        }
        setBanner(data);
      } catch (e) {
        console.error("Lỗi fetch banner:", e);
        setErr("Fetch error");
      }
    })();
  }, [order]);

  // Hiển thị khung placeholder để bạn thấy vùng banner ngay cả khi lỗi
  if (!banner) {
    return (
      <div className="w-full aspect-[1280/236] max-w-[1280px] mx-auto bg-gray-100 rounded-md flex items-center justify-center text-sm text-gray-500">
        {err ? `Banner lỗi: ${err}` : "Đang tải banner…"}
      </div>
    );
  }

  // Banner đúng tỉ lệ 1280x236, full ngang, căn giữa
  return (
    <div className="relative w-full max-w-[1440px] mx-auto">
  <Image
    src={banner.image}
    alt="Banner"
    width={1920}    // 👈 tỉ lệ tham chiếu, không phải fix cứng
    height={600}
    unoptimized     // giữ nguyên chất lượng gốc
    sizes="100vw"
    className="object-cover rounded-md"
    priority
  />
</div>

  
  );
}
