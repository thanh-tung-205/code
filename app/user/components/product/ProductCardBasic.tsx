// FILE: app/user/components/product/ProductCardBasic.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye } from "lucide-react";
import FavoriteButton from "@/app/user/components/shared/FavoriteButton";

type Props = {
  id: string;
  name: string;
  price: number;
  sale?: number;
  images: string[];
  className?: string;
  // 👇 thêm 2 props tuỳ chọn cho badge
  isNew?: boolean;
  newText?: string;
};

export default function ProductCardBasic({
  id,
  name,
  price,
  sale = 0,
  images,
  className = "",
  isNew = false,
  newText = "New",
}: Props) {
  const finalPrice = sale > 0 ? Math.round(price - (price * sale) / 100) : price;
  const priceSaleFormatted = `${finalPrice.toLocaleString("vi-VN")} VNĐ`;
  const priceOriginalFormatted = sale > 0 ? `${price.toLocaleString("vi-VN")} VNĐ` : null;

  return (
    <article
    className={`relative w-full bg-white rounded-xl shadow-md border border-gray-100 flex flex-col group font-roboto ${className}`}
  >
  
      {/* Badge NEW */}
      {isNew && (
        <span
          className="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center
                     rounded-full bg-[#960130] text-white text-[12px] font-semibold
                     px-3 py-1 shadow"
        >
          {newText}
        </span>
      )}

      {/* Nút yêu thích */}
      <FavoriteButton
        productId={id}
        className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100"
      />

      {/* Ảnh sản phẩm */}
      <div className="p-4">
        <div className="relative w-full aspect-[3/4]">
          <Image
            src={images?.[0] || "/images/default.png"}
            alt={name}
            fill
            className="object-contain"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            priority={false}
          />
        </div>
      </div>

      {/* Thông tin */}
      <div className="px-4 pb-4 mt-auto">
        <h3 className="text-[16px] font-normal mb-1 line-clamp-2">{name}</h3>
        <div className="flex items-center gap-3">
          <div className="text-[18px] font-bold text-[#be0b35]">{priceSaleFormatted}</div>
          {priceOriginalFormatted && (
            <div className="text-[14px] text-gray-400 line-through">{priceOriginalFormatted}</div>
          )}
        </div>
      </div>

      {/* Nút xem nhanh */}
      <Link
        href={`/user/product-detail/${id}`}
        className="absolute left-1/2 bottom-1/2 -translate-x-1/2 translate-y-4 z-20 
                   w-[85%] rounded-full bg-[#960130] text-white py-3 text-center text-[16px] font-medium
                   opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 group-hover:translate-y-0
                   transition-all duration-300 hover:bg-[#B3123D]
                   flex items-center justify-center gap-2"
        aria-label="Xem nhanh sản phẩm"
      >
        <Eye size={20} strokeWidth={2} />
        Xem ngay
      </Link>
    </article>
  );
}
