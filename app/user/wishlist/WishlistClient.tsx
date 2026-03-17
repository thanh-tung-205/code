"use client";

import { useEffect, useState } from "react";
import ProductCardBasic from "@/app/user/components/product/ProductCardBasic";
import Link from "next/link";

type ClientProduct = {
  id: string;
  name: string;
  price: number;
  sale?: number;
  images: string[];
};

export default function WishlistClient({ initial }: { initial: ClientProduct[] }) {
  const [items, setItems] = useState<ClientProduct[]>(initial);

  useEffect(() => {
    const onRemoved = (e: Event) => {
      const detail = (e as CustomEvent)?.detail as { productId?: string };
      if (!detail?.productId) return;
      setItems(prev => prev.filter(p => p.id !== detail.productId));
    };
    window.addEventListener("wishlist:removed", onRemoved as EventListener);
    return () => window.removeEventListener("wishlist:removed", onRemoved as EventListener);
  }, []);

  if (items.length === 0) {
    return (
      <div className="text-center py-16">
      <p className="mb-4">Bạn chưa có sản phẩm nào trong danh sách yêu thích.</p>
      <Link
        href="/"
        className="inline-block bg-[#960130] text-white px-5 py-2 rounded-full hover:bg-[#B3123D] transition"
      >
        Tiếp tục mua sắm
      </Link>
    </div>
    );
  }

  return (
    <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
      {items.map(p => (
        <ProductCardBasic
          key={p.id}
          id={p.id}
          name={p.name}
          price={p.price}
          sale={p.sale || 0}
          images={p.images}
        />
      ))}
    </section>
  );
}
