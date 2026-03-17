"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { stripHtmlTags } from "@/admin/components/shared/stripHtmlTags";
import { ChevronLeft, ChevronRight, Circle, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface BannerData {
  _id: string;
  title?: string;
  subtitle?: string;
  image: string;
  buttonText?: string;
  buttonLink?: string;
  features?: string[];
  position?: "left" | "right";
  order?: number;
}

export default function BannerSlider({ orders }: { orders: number[] }) {
  const [banners, setBanners] = React.useState<BannerData[]>([]);
  const [currentIndex, setCurrentIndex] = React.useState(0);

  React.useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/banner?onlyActive=true", { cache: "no-store" });
        if (!res.ok) return;
        const list: BannerData[] = await res.json();

        const filtered = list.filter((b) => orders.includes(b.order ?? -1));
        const sorted = orders
          .map((ord) => filtered.find((b) => b.order === ord))
          .filter(Boolean) as BannerData[];

        setBanners(sorted);
      } catch (err) {
        console.error("Lỗi fetch banners:", err);
      }
    })();
  }, [orders]);

  const goNext = () => setCurrentIndex((prev) => (prev + 1) % banners.length);
  const goPrev = () => setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);

  // Auto play
  React.useEffect(() => {
    if (!banners.length) return;
    const interval = setInterval(() => {
      goNext();
    }, 7000);
    return () => clearInterval(interval);
  }, [banners]);

  if (!banners.length) return null;

  const banner = banners[currentIndex];

  const content = (
    <div className="font-roboto px-2 sm:px-4 md:px-0">
      {banner.title && (
        <h1 className="text-[22px] sm:text-[26px] md:text-[36px] font-bold text-[#960130] leading-snug mb-3 md:mb-6 text-center md:text-left">
          {stripHtmlTags(banner.title)}
        </h1>
      )}
      {banner.subtitle && (
        <p className="text-sm sm:text-base md:text-[16px] text-[#444] leading-relaxed mb-4 md:mb-5 text-center md:text-left">
          {stripHtmlTags(banner.subtitle)}
        </p>
      )}
      {banner.buttonText && (
        <div className="mb-4 md:mb-6 text-center md:text-left">
          <Link
            href={banner.buttonLink && banner.buttonLink.trim() !== "" ? banner.buttonLink : "#"}
            className="inline-flex items-center gap-2 rounded-md bg-[#960130] text-white px-4 sm:px-5 md:px-6 py-2.5 sm:py-3 
                       text-sm sm:text-base font-medium hover:bg-[#b3123d] transition-colors"
          >
            {banner.buttonText} <ArrowRight size={18} />
          </Link>
        </div>
      )}
      {banner.features?.length ? (
        <ul className="space-y-2.5 sm:space-y-3.5">
          {banner.features.map((f, i) => (
            <li key={i} className="flex items-start gap-2 text-sm sm:text-base text-[#444]">
              <Circle className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#960130] mt-1 flex-shrink-0" fill="#960130" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );

  return (
    <div className="relative py-6 font-roboto">
      <AnimatePresence mode="wait">
        <motion.div
          key={banner._id}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-center"
        >
          {banner.position !== "right" ? (
            <>
              <div>{content}</div>
              <div className="relative w-full h-[240px] sm:h-[320px] md:h-[480px] lg:h-[540px] rounded-xl overflow-hidden bg-white">
                <Image src={banner.image.trim()} alt={banner.title || "Banner"} fill className="object-contain" />
              </div>
            </>
          ) : (
            <>
              <div className="order-2 md:order-1">{content}</div>
              <div className="order-1 md:order-2 relative w-full h-[240px] sm:h-[320px] md:h-[480px] lg:h-[540px] rounded-xl overflow-hidden bg-white">
                <Image src={banner.image.trim()} alt={banner.title || "Banner"} fill className="object-contain" />
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Nút chuyển */}
      <div className="absolute -bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-4 sm:gap-6">
        <button
          onClick={goPrev}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-white text-[#960130] hover:bg-[#960130] hover:text-white shadow-md transition"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={goNext}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-white text-[#960130] hover:bg-[#960130] hover:text-white shadow-md transition"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
