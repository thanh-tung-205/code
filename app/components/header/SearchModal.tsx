"use client";

import { useState, useEffect } from "react"; // thêm useState
import Link from "next/link";
import Image from "next/image";
import { Search, X, Flame, PackageOpen } from "lucide-react";

interface SearchModalProps {
  open: boolean;
  searchTerm: string;
  setOpen: (val: boolean) => void;
  setSearchTerm: (val: string) => void;
  loading: boolean;
  results: any[];
  topProducts: any[];
  keywords: string[];
}

export default function SearchModal({
  open,
  searchTerm,
  setOpen,
  setSearchTerm,
  loading,
  results,
  topProducts,
  keywords,
}: SearchModalProps) {
    const [showAll, setShowAll] = useState(false); // ✅ thêm state

  // reset showAll khi mở modal mới
  useEffect(() => {
    if (open) setShowAll(false);
  }, [open]);

  // ✅ ESC để đóng modal
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("keydown", handleEsc);
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open, setOpen]);

  if (!open) return null;

  return (
    // 🔥 Overlay
    <div className="fixed inset-0 z-[104] bg-black/40 flex justify-center">
      {/* Modal container */}
      <div
        className="absolute left-0 right-0 top-[80px] bg-white shadow-2xl z-[105] 
                   max-h-[80vh] overflow-y-auto animate-fadeIn rounded-b-2xl"
      >
        <div className="max-w-6xl mx-auto p-6">
          {/* Header modal với input search */}
          <div className="flex items-center border-b pb-4 mb-6">
  {/* Ô input tìm kiếm */}
  <div className="flex flex-1 items-center px-4 py-2">
    <Search className="w-5 h-5 text-gray-400 mr-2" />

    <input
      type="text"
      placeholder="Tìm kiếm sản phẩm..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          if (searchTerm.trim()) {
            // 🚀 Gọi hàm tìm kiếm hoặc API
            console.log("Searching:", searchTerm);
            // handleSearch(); <-- gọi hàm search nếu bạn đã có
          }
        }
      }}
      className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-400"
      autoFocus
    />
  </div>

  {/* Nút đóng modal */}
  <button
  onClick={() => {
    setOpen(false);
    setSearchTerm("");
  }}
    className="ml-4 p-2 rounded-full hover:bg-gray-100 transition"
  >
    <X className="w-6 h-6 text-gray-600 hover:text-[#960130]" />
  </button>
</div>



          {/* Gợi ý từ khóa hot */}
          {keywords.length > 0 && (
            <div className="mb-8">
              <p className="text-sm text-gray-500 mb-3 flex items-center gap-1">
                <Flame className="w-4 h-4 text-[#960130]" /> Từ khóa phổ biến:
              </p>
              <div className="flex flex-wrap gap-2">
                {keywords.map((kw) => (
                  <button
                    key={kw}
                    onClick={() => setSearchTerm(kw)}
                    className="px-3 py-1 text-sm rounded-full border border-gray-300 
                               hover:bg-[#960130] hover:text-white transition"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Body */}
          {loading && (
            <p className="text-gray-500 flex items-center gap-2">
              <Search className="w-4 h-4 animate-spin text-[#960130]" /> Đang tìm kiếm...
            </p>
          )}

          {!loading && results.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <PackageOpen className="w-12 h-12 mb-3" />
              <p>Không tìm thấy sản phẩm nào.</p>
            </div>
          )}

          {/* Nếu có kết quả thì hiện trước */}
          {results.length > 0 && (
            <>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
  {(showAll ? results : results.slice(0, 8)).map((p) => {
    const finalPrice =
      p.sale > 0 ? p.price - (p.price * p.sale) / 100 : p.price;
    return (
      <Link
        key={p._id}
        href={`/user/product-detail/${p._id}`}
        className="relative w-full bg-white rounded-xl shadow hover:shadow-lg overflow-hidden 
                   flex flex-col group transition"
        onClick={() => setOpen(false)}
      >
        {/* Ảnh sản phẩm */}
        <div className="p-4">
          <div className="relative w-full aspect-[3/4]">
            <Image
              src={p.images?.[0] || "/images/placeholder.png"}
              alt={p.name}
              fill
              className="object-contain group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>

        {/* Thông tin sản phẩm */}
        <div className="px-4 pb-4 mt-auto">
          <h3 className="text-[15px] font-normal mb-1 line-clamp-2 group-hover:text-[#960130]">
            {p.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-[#960130] font-bold text-[16px]">
              {finalPrice.toLocaleString()}VNĐ
            </span>
            {p.sale > 0 && (
              <span className="text-gray-400 text-[13px] line-through">
                {p.price.toLocaleString()}VNĐ
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  })}
</div>

{/* Nút Xem tất cả / Thu gọn */}
{results.length > 8 && (
  <div className="mt-6 flex justify-center">
    {!showAll ? (
      <button
        onClick={() => setShowAll(true)}
        className="px-5 py-2.5 text-sm font-medium border rounded-full 
                   hover:bg-[#960130] hover:text-white transition"
      >
        Xem tất cả {results.length} sản phẩm
      </button>
    ) : (
      <button
        onClick={() => setShowAll(false)}
        className="px-5 py-2.5 text-sm font-medium border rounded-full 
                   hover:bg-gray-200 transition"
      >
        Thu gọn
      </button>
    )}
  </div>
)}

              {/* Đường ngăn cách */}
              <div className="my-10 border-t border-gray-200" />
            </>
          )}

          {/* 🔥 Top sản phẩm nổi bật */}
          {topProducts.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#960130]" /> Sản phẩm được xem nhiều
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {topProducts.map((p) => {
                  const finalPrice =
                    p.sale > 0 ? p.price - (p.price * p.sale) / 100 : p.price;
                  return (
                    <Link
                      key={p._id}
                      href={`/user/product-detail/${p._id}`}
                      className="relative w-full bg-white rounded-xl shadow hover:shadow-lg overflow-hidden 
                                 flex flex-col group transition"
                      onClick={() => setOpen(false)}
                    >
                      <div className="p-4">
                        <div className="relative w-full aspect-[3/4]">
                          <Image
                            src={p.images?.[0] || "/images/placeholder.png"}
                            alt={p.name}
                            fill
                            className="object-contain group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      </div>
                      <div className="px-4 pb-4 mt-auto">
                        <h2 className="font-medium text-sm line-clamp-2 group-hover:text-[#960130] transition mb-2">
                          {p.name}
                        </h2>
                        <div className="flex items-center gap-2">
                          <span className="text-[#960130] font-bold text-base">
                            {finalPrice.toLocaleString()}VNĐ
                          </span>
                          {p.sale > 0 && (
                            <span className="text-gray-400 text-sm line-through">
                              {p.price.toLocaleString()}VNĐ
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
