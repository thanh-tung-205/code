"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface FeatureCardProps {
  badge: string;
  title: string;
  description: string;
  buttonText: string;
  buttonLink: string;
  image: string;
  bgColor?: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
  badge,
  title,
  description,
  buttonText,
  buttonLink,
  image,
  bgColor = "bg-[#fafafa]",
}) => {
  return (
    <div
    className={`flex flex-col h-full rounded-xl p-6 ${bgColor} 
                transition-all duration-300 ease-out 
                hover:shadow-lg hover:-translate-y-2`}
  >
      {/* Badge */}
      <span className="text-sm text-gray-600 mb-3">{badge}</span>

      {/* Nội dung + Ảnh */}
      <div className="flex flex-col flex-1">
        <h3 className="text-xl font-bold text-gray-900 mb-3 leading-snug">
          {title}
        </h3>
        <p className="text-[15px] text-gray-600 mb-5 leading-relaxed">
          {description}
        </p>

        {/* Ảnh + nút nằm chung khối */}
        <div className="flex items-center justify-between mt-auto">
          <Link
            href={buttonLink}
            className="inline-flex items-center gap-1 rounded-md bg-[#960130] 
                       text-white px-4 py-2 text-[14px] font-medium 
                       hover:bg-[#b3123d] transition-colors"
          >
            {buttonText} <ArrowRight size={16} />
          </Link>

          <Image
            src={image}
            alt={title}
            width={120}
            height={140}
            className="object-contain transition-transform duration-300 ease-out hover:scale-105"
          />
        </div>
      </div>
    </div>
  );
};

export default function FeatureCards() {
    const cards: FeatureCardProps[] = [
        {
          badge: "Phong cách dạo phố",
          title: "Sơ mi cao cấp thoáng mát cả ngày",
          description: "Chất liệu nhẹ, thoải mái – tự tin suốt cả ngày.",
          buttonText: "Mua ngay",
          buttonLink: "/user/products",
          image: "/images/i1.png",
          bgColor: "bg-[#fff7f0]",
        },
        {
          badge: "Thoải mái mỗi ngày",
          title: "Áo thun form chuẩn năng động trẻ trung",
          description: "Vải cotton mềm mại – năng động mọi hoạt động.",
          buttonText: "Mua ngay",
          buttonLink: "/user/products",
          image: "/images/i2.png",
          bgColor: "bg-[#f0faff]",
        },
        {
          badge: "Mặc đẹp mọi lúc",
          title: "Quần jean hiện đại tôn dáng chuẩn mực",
          description: "Thiết kế tôn dáng – dễ phối trong mọi hoàn cảnh.",
          buttonText: "Mua ngay",
          buttonLink: "/user/products",
          image: "/images/i3.png",
          bgColor: "bg-[#f5faff]",
        },
        {
          badge: "Phụ kiện tiện lợi",
          title: "Balo đa năng thời trang bền bỉ",
          description: "Gọn nhẹ, bền bỉ – đồng hành học tập và làm việc.",
          buttonText: "Mua ngay",
          buttonLink: "/user/products",
          image: "/images/i4.png",
          bgColor: "bg-[#fff7f5]",
        },
      ];
      
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 py-12 items-stretch">
      {cards.map((card, idx) => (
        <FeatureCard key={idx} {...card} />
      ))}
    </div>
  );
}
