"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Roboto } from "next/font/google";
import ProductCardBasic from "../product/ProductCardBasic";
import MaxWidthWrapper from "@/app/components/maxWidthWrapper";
import { ChevronLeft, ChevronRight } from "lucide-react";

const roboto = Roboto({ subsets: ["latin"], weight: ["500"] });

type NewProduct = {
  _id: string;
  name: string;
  price: number;
  sale?: number;
  images: string[];
};

export default function NewArrivals() {
  const [items, setItems] = useState<NewProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);


 // 👉 responsive perView
  const [perView, setPerView] = useState(4);
  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth;
      if (w < 640) setPerView(2); // ✅ mobile: 2 sản phẩm
      else if (w < 1024) setPerView(3); // tablet
      else setPerView(4); // desktop
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);

  useEffect(() => {
    const ac = new AbortController();
    setLoading(true);
    fetch("/api/product/new", { cache: "no-store", signal: ac.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error("Fetch /api/product/new failed");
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
        if (!ac.signal.aborted) setErr(e.message || "Lỗi tải sản phẩm mới");
      })
      .finally(() => {
        if (!ac.signal.aborted) setLoading(false);
      });
    return () => ac.abort();
  }, []);

  const [index, setIndex] = useState(0);
  const maxIndex = useMemo(
    () => Math.max(0, items.length - perView),
    [items.length, perView]
  );
  useEffect(() => {
    setIndex((i) => Math.min(Math.max(0, i), maxIndex));
  }, [maxIndex]);

  // ✅ Loop vô hạn
  const goPrev = () => setIndex((i) => (i === 0 ? maxIndex : i - 1));
  const goNext = () => setIndex((i) => (i === maxIndex ? 0 : i + 1));

  // Bước dịch 1 card = 100 / N % chiều rộng track
  const stepPercent = items.length > 0 ? 2300 / items.length : 0;


  const ARROW_GAP = 24;

  if (loading) {
    return (
      <section className="py-10">
        <MaxWidthWrapper>
          <h2 className={`${roboto.className} text-[36px] font-medium text-[#960130] text-center mb-6`}>
            Hàng mới về
          </h2>
          <div className="text-center text-gray-500 py-16">Đang tải...</div>
        </MaxWidthWrapper>
      </section>
    );
  }
  if (err || items.length === 0) return null;

  const showArrows = items.length > perView;

  return (
    <section className="py-10">
      <MaxWidthWrapper>
        <div className="relative">
          <h2 className={`${roboto.className} text-[36px] font-medium text-[#960130] text-center mb-6`}>
            Hàng mới về
          </h2>

          <div className="relative">
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-300 ease-out"
                // KHÔNG set width thủ công; để flex tự tính theo flex-basis của item
                style={{ transform: `translateX(-${index * stepPercent}%)` }}
              >
                {items.map((p) => (
                  <div
                    key={p._id}
                    className="px-3 pb-4"
                    // Mỗi card chiếm 1/perView bề rộng viewport
                    style={{ flex: `0 0 ${100 / perView}%` }}
                  >
                    <ProductCardBasic
                      id={p._id}
                      name={p.name}
                      price={p.price}
                      sale={p.sale}
                      images={p.images}
                      className="h-full"
                      isNew  
                    />
                  </div>
                ))}
              </div>
            </div>
           {/* Arrows: đặt "bên ngoài" viewport, cách card ~24px */}
{showArrows && (
  <>
    <button
      aria-label="Previous"
      onClick={goPrev}
      className="hidden sm:grid place-items-center absolute top-1/2 -translate-y-1/2
                 h-[52px] w-[20px] bg-[#960130] text-white disabled:opacity-40"
      style={{
        left: 0,
        transform: `translate(calc(-100% + -${ARROW_GAP}px), -50%)`,
      }}
      disabled={index === 0}
    >
      <ChevronLeft size={18} strokeWidth={4} aria-hidden="true" />
    </button>

    <button
      aria-label="Next"
      onClick={goNext}
      className="hidden sm:grid place-items-center absolute top-1/2 -translate-y-1/2
                h-[52px] w-[20px] bg-[#960130] text-white"
      style={{
        right: 0,
        transform: `translate(calc(100% + ${ARROW_GAP}px), -50%)`,
      }}
    >
      <ChevronRight size={18} strokeWidth={4} aria-hidden="true" />
    </button>
  </>
)}

          </div>
        </div>
      </MaxWidthWrapper>
    </section>
  );
}
