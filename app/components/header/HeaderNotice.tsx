"use client";

import React, { useState, useEffect } from "react";

export default function HeaderNotice() {
  const notices = [
    "📦 Đổi trả miễn phí trong 7 ngày",
    "✈️ Miễn phí ship toàn quốc với đơn từ 499K",
    "⚡ Deal sốc mỗi ngày – Số lượng có hạn",
    "✨ Sản phẩm mới cập nhật mỗi tuần",
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  // Khi animation kết thúc, chuyển sang thông báo tiếp theo
  const handleAnimationEnd = () => {
    setCurrentIndex((prev) => (prev + 1) % notices.length);
  };

  return (
    <div
      className="bg-[#960130] text-white text-sm font-regular overflow-hidden whitespace-nowrap h-8 flex items-center"
      style={{ position: "relative" }}
    >
      <div
        key={currentIndex}
        className="animate-marquee"
        onAnimationEnd={handleAnimationEnd}
        style={{ position: "absolute", whiteSpace: "nowrap" }}
      >
        {notices[currentIndex]}
      </div>

      <style jsx>{`
       @keyframes marquee {
  0% {
    transform: translateX(100vw);
  }
  100% {
    transform: translateX(-100%);
  }
}
        .animate-marquee {
          animation: marquee 12s linear forwards;
        }
      `}</style>
    </div>
  );
}
