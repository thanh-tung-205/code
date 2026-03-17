"use client";
import { Heart } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Swal from "sweetalert2";

type Props = { productId: string; size?: number; className?: string };

export default function FavoriteButton({ productId, size = 23, className = "" }: Props) {
  const { status } = useSession();
  const isAuthed = status === "authenticated";
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();

  const [wish, setWish] = useState(false);
  const [loading, setLoading] = useState(false);

  // Lấy trạng thái từ server khi đã login
  useEffect(() => {
    if (!isAuthed) { setWish(false); return; }
    let ignore = false;
    (async () => {
      try {
        const res = await fetch("/api/wishlist", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!ignore) setWish(Array.isArray(data?.ids) && data.ids.includes(productId));
      } catch {}
    })();
    return () => { ignore = true; };
  }, [isAuthed, productId]);

  const toggleWish = useCallback(async () => {
    if (!isAuthed) {
      Swal.fire({
        icon: "info",
        title: "Bạn cần đăng nhập",
        text: "Vui lòng đăng nhập để dùng Yêu thích",
        confirmButtonText: "Đăng nhập ngay",
      }).then(() => {
        const qs = search?.toString();
        const back = qs ? `${pathname}?${qs}` : pathname || "/";
        router.push(`/user/login?callbackUrl=${encodeURIComponent(back)}`);
      });
      return;
    }

    const liked = wish;
    setWish(!liked); // optimistic
    setLoading(true);

    try {
      const method = liked ? "DELETE" : "POST";
      const res = await fetch(`/api/wishlist/${productId}`, { method });

      if (!res.ok) throw new Error("Wishlist failed");

      // Header cập nhật badge
      window.dispatchEvent(new Event("wishlist:changed"));
      if (liked) {
        window.dispatchEvent(new CustomEvent("wishlist:removed", { detail: { productId } }));
        Swal.fire({
          icon: "success",
          title: "Đã bỏ khỏi mục yêu thích",
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        window.dispatchEvent(new CustomEvent("wishlist:added", { detail: { productId } }));
        Swal.fire({
          icon: "success",
          title: "Đã thêm vào mục yêu thích",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch {
      setWish(liked); // rollback
      Swal.fire({
        icon: "error",
        title: "Có lỗi xảy ra",
        text: "Vui lòng thử lại sau.",
      });
    } finally {
      setLoading(false);
    }
  }, [isAuthed, wish, productId, pathname, search, router]);

  return (
    <button
      type="button"
      aria-pressed={wish}
      aria-label={wish ? "Bỏ yêu thích" : "Thêm yêu thích"}
      onClick={toggleWish}
      disabled={loading}
      className={`p-0 bg-transparent border-none outline-none transition-colors duration-200 ${className}`}
    >
      <Heart
        size={size}
        stroke={wish ? "#D23B57" : "#9A9B9B"}
        fill={wish ? "#D23B57" : "#D3D3D3"}
        strokeWidth={1.5}
      />
    </button>
  );
}
