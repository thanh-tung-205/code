"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, Flame } from "lucide-react";
import FavoriteButton from "@/app/user/components/shared/FavoriteButton";

type Props = {
  id: string;
  name: string;
  price: number;                 // giá gốc
  sale?: number;                 // % sale thường
  images: string[];
  stock: number;
  totalStock: number;
  flashSaleQuantity?: number;
  flashSalePercent?: number;     // % flash sale (nếu có)
  effectivePrice?: number;       // giá đã ưu tiên FS (nếu API trả)
};

export default function ProductCard({
  id,
  name,
  price,
  sale = 0,
  images,
  stock,
  totalStock,
  flashSaleQuantity = 0,
  flashSalePercent = 0,
  effectivePrice,
}: Props) {
  // Ưu tiên giá do API tính sẵn; nếu chưa có thì tự tính:
  const percent = flashSalePercent > 0 ? flashSalePercent : (sale || 0);
  const finalPrice = typeof effectivePrice === "number"
    ? effectivePrice
    : Math.round(price * (1 - percent / 100));

  const priceSaleFormatted = `${finalPrice.toLocaleString("vi-VN")} VNĐ`;
  const showOriginal = percent > 0;
  const priceOriginalFormatted = showOriginal ? `${price.toLocaleString("vi-VN")} VNĐ` : undefined;

  const total = Math.max(1, flashSaleQuantity > 0 ? Math.min(flashSaleQuantity, totalStock) : totalStock);
  const remaining = Math.max(0, Math.min(stock, total));
  const outOfStock = remaining <= 0;
  const lowStock = flashSaleQuantity > 0
    ? remaining <= Math.max(5, Math.ceil(total * 0.1))
    : remaining <= 20;

    return (
      <article className="relative w-full bg-white rounded-xl shadow-md overflow-hidden flex flex-col group font-roboto transition-transform duration-300 hover:-translate-y-1 hover:shadow-lg">
        <FavoriteButton productId={id} className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100" />
    
        {/* Ảnh */}
        <div className="p-4">
          <div className="relative w-full aspect-[3/4]"> {/* 👈 giữ tỉ lệ 3:4 thay vì h-[660px] */}
            <Image
              src={images?.[0] || "/images/default.png"}
              alt={name}
              fill
              className="object-contain transition-transform duration-300 group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />
          </div>
    
          {outOfStock ? (
            <span className="absolute left-4 top-4 bg-gray-100 text-gray-700 text-xs font-semibold px-2 py-1 rounded-full shadow">
              Tạm hết hàng
            </span>
          ) : lowStock ? (
            <span className="absolute left-4 top-4 bg-[#FFEAEA] text-[#B40028] text-xs font-semibold px-2 py-1 rounded-full shadow animate-pulse">
              Sắp hết
            </span>
          ) : null}
        </div>
    
        {/* Nội dung */}
        <div className="mt-auto px-4 py-3">
          <div className="relative mb-1">
            <Flame size={16} className="absolute left-0 top-1 text-[#960130]" />
            <h3 className="text-[16px] font-normal line-clamp-2 pl-5">{name}</h3>
          </div>
    
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-[16px] sm:text-[18px] font-bold text-[#be0b35]">{priceSaleFormatted}</span>
            {priceOriginalFormatted && (
              <span className="text-[12px] sm:text-[14px] text-gray-400 line-through">{priceOriginalFormatted}</span>
            )}
          </div>
        </div>
    
        {/* Button */}
        <Link
          href={outOfStock ? "#" : `/user/product-detail/${id}`}
          className={`absolute left-1/2 bottom-1/2 -translate-x-1/2 translate-y-4 z-20 
            w-[85%] rounded-full text-white py-3 text-center text-[16px] font-medium
            opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 group-hover:translate-y-0
            transition-all duration-300 flex items-center justify-center gap-2
            ${outOfStock ? "bg-gray-400 cursor-not-allowed" : "bg-[#960130] hover:bg-[#B3123D]"}`}
          onClick={(e) => { if (outOfStock) e.preventDefault(); }}
        >
          <Eye size={20} strokeWidth={2} />
          {outOfStock ? "Tạm hết hàng" : "Xem ngay"}
        </Link>
      </article>
    );
    
}
