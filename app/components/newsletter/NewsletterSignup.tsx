"use client";
import Image from "next/image";
import { useState } from "react";
import MaxWidthWrapper from "@/app/components/maxWidthWrapper";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (res.ok) {
        Swal.fire({
          icon: "success",
          title: "🎉 Thành công",
          text: data.message || "Đăng ký nhận tin thành công!",
          timer: 2000,
          showConfirmButton: false,
        });
        setEmail(""); // reset input
      } else {
        Swal.fire({
          icon: "error",
          title: "Thất bại",
          text: data.message || "Có lỗi xảy ra, vui lòng thử lại!",
        });
      }
    } catch {
      Swal.fire({
        icon: "error",
        title: "Lỗi kết nối",
        text: "Không thể kết nối server 😢",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <MaxWidthWrapper>
      <div className="grid grid-cols-1 lg:grid-cols-[4.5fr_2fr] gap-4 max-w-[1280px] mx-4 lg:mx-auto">
        {/* Ảnh */}
        <div className="w-full">
          <Image
            src="/images/image.png"
            alt="Fashion Banner"
            width={1920}
            height={600}
            className="w-full h-auto object-contain"
            priority
          />
        </div>

        {/* Form */}
        <div className="bg-[#F5F5F5] p-6 sm:p-8 shadow-lg flex flex-col justify-center">
          <h2 className="text-2xl sm:text-2xl font-bold mb-2 text-center">
            ĐĂNG KÝ NHẬN BẢN TIN
          </h2>
          <p className="text-gray-600 mb-12 text-sm sm:text-base text-center">
            Đừng bỏ lỡ hàng ngàn sản phẩm và chương trình siêu hấp dẫn
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              placeholder="Nhập email của bạn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border-b border-gray-500 py-2 focus:outline-none focus:border-black text-sm sm:text-base"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-[#960130] text-white px-4 py-2 mt-4 rounded-md hover:bg-[#B3123D] transition text-base font-medium mx-auto block disabled:opacity-60"
            >
              {loading ? "Đang gửi..." : "Đăng ký ngay"}
            </button>
          </form>
        </div>
      </div>
    </MaxWidthWrapper>
  );
}
