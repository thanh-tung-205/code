"use client";

import React, { useEffect, useState } from "react";
import { Roboto } from "next/font/google";
import ProductCardBasic from "../product/ProductCardBasic";
import MaxWidthWrapper from "@/app/components/maxWidthWrapper";
import Link from "next/link";

const roboto = Roboto({ subsets: ["latin"], weight: ["500"] });

type Product = {
  _id: string;
  name: string;
  price: number;
  sale?: number;
  images: string[];
};

export default function Recommendations() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const ac = new AbortController();
    setLoading(true);

    fetch("/api/product/recommend", { cache: "no-store", signal: ac.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error("Fetch /api/product/recommend failed");
        return r.json();
      })
      .then((data: any[]) => {
        const mapped = (data || []).map((p) => ({
          _id: String(p._id),
          name: p.name ?? "Sản phẩm",
          price: Number(p.price ?? 0),
          sale: Number(p.sale ?? 0),
          images: Array.isArray(p.images) ? p.images : [],
        }));
        setItems(mapped);
      })
      .catch((e) => {
        if (!ac.signal.aborted) setErr(e.message || "Lỗi tải gợi ý sản phẩm");
      })
      .finally(() => {
        if (!ac.signal.aborted) setLoading(false);
      });

    return () => ac.abort();
  }, []);

  if (loading) {
    return (
      <section className="py-10">
        <MaxWidthWrapper>
          <h2
            className={`${roboto.className} text-[28px] sm:text-[36px] font-medium text-[#960130] text-center mb-6`}
          >
            Gợi ý dành cho bạn
          </h2>
          <div className="text-center text-gray-500 py-16">Đang tải...</div>
        </MaxWidthWrapper>
      </section>
    );
  }
  if (err || items.length === 0) return null;

  return (
    <section className="py-10">
      <MaxWidthWrapper>
        <h2
          className={`${roboto.className} text-[28px] sm:text-[36px] font-medium text-[#960130] text-center mb-6`}
        >
          Gợi ý dành cho bạn
        </h2>

        {/* Grid thay vì carousel */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((p) => (
            <ProductCardBasic
              key={p._id}
              id={p._id}
              name={p.name}
              price={p.price}
              sale={p.sale}
              images={p.images}
            />
          ))}
        </div>

       {/* nút Xem thêm */}
    <div className="flex justify-center mt-8">
      <Link
        href="/user/products"
        className="px-6 py-3 bg-[#960130] text-white font-medium rounded-sm hover:bg-[#b3123d] transition"
      >
        Xem thêm →
      </Link>
    </div>
      </MaxWidthWrapper>
    </section>
  );
}
