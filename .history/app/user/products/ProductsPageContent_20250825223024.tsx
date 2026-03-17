// app/user/products/page.tsx
"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, Heart, Eye, ChevronDown, ChevronUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import "../../../public/styles/products.css";

type Id = string;

interface CategoryType {
  _id: Id;
  name: string;
  isActive?: boolean;
}
interface Category {
  _id: Id;
  name: string;
  typeId: Id | CategoryType;
  isActive?: boolean;
}
interface Product {
  _id: Id;
  name: string;
  title?: string;
  id_category:
    | Id
    | {
        _id: Id;
        name: string;
        typeId: Id | CategoryType;
        [k: string]: any;
      };
  price: number;
  sale?: number;
  images?: string[];
  image?: string;
  createdAt?: string;
  [k: string]: any;
}
interface Voucher {
  _id: Id;
  code: string;
  type: "percent" | "amount";
  discount_percent?: number;
  discount_amount?: number;
  quantity: number;
  used_count: number;
  end_day: string | Date;
}

/* ================= Sub-components ================= */

type FavoriteButtonProps = {
  productId: Id;
  liked: boolean;
  onToggle: (id: Id) => void;
  disabled?: boolean;
  className?: string;
};
function FavoriteButton(props: FavoriteButtonProps) {
  const { productId, liked, onToggle, disabled = false, className = "" } = props;
  return (
    <button
      type="button"
      className={`transition-opacity ${className}`}
      aria-label={liked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
      aria-pressed={liked}
      onClick={() => onToggle(productId)}
      disabled={disabled}
    >
      <Heart size={20} className={liked ? "fill-red-500 text-red-500" : "text-gray-700"} strokeWidth={1.5} />
    </button>
  );
}

type ProductCardProps = {
  id: Id;
  name: string;
  images?: string[];
  priceSaleFormatted: string;
  priceOriginalFormatted?: string | null;
  isNew?: boolean;
  className?: string;
  liked: boolean;
  likeDisabled?: boolean;
  onToggleLike: (id: Id) => void;
  salePercent?: number;
};
function ProductCard(props: ProductCardProps) {
  const {
    id,
    name,
    images,
    priceSaleFormatted,
    priceOriginalFormatted,
    isNew = false,
    className = "",
    liked,
    likeDisabled = false,
    onToggleLike,
    salePercent = 0,
  } = props;

  const imgSrc: string = images?.[0] || "/images/default.png";
  const isRemote: boolean = /^https?:\/\//.test(imgSrc);
  const saleRounded: number = Math.round(salePercent || 0);
  const badgeText: string | null = saleRounded > 0 ? `Giảm ${saleRounded}%` : isNew ? "Mới" : null;

  return (
    <article className={`relative w-full bg-white rounded-xl shadow-md overflow-hidden flex flex-col group font-roboto ${className}`}>
      {badgeText && (
        <span className="pointer-events-none absolute left-3 top-3 z-10 inline-flex items-center rounded-full bg-[#960130] text-white text-[12px] font-semibold px-3 py-1 shadow">
          {badgeText}
        </span>
      )}

      <FavoriteButton
        productId={id}
        liked={liked}
        onToggle={onToggleLike}
        disabled={likeDisabled}
        className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100"
      />

      <div className="p-4">
        <div className="relative w-full h-[340px] rounded-md overflow-hidden">
          <Image
            src={imgSrc}
            alt={name}
            fill
            className="object-cover"
            sizes="(max-width: 4000px) 33vw"
            unoptimized={isRemote}
            priority={false}
          />
        </div>
      </div>

      <div className="px-4 pb-4 mt-auto">
        <h3 className="text-[16px] font-normal mb-1 line-clamp-2">{name}</h3>
        <div className="flex items-center gap-3">
          <div className="text-[18px] font-bold text-[#be0b35]">{priceSaleFormatted}</div>
          {priceOriginalFormatted ? <div className="text-[14px] text-gray-400 line-through">{priceOriginalFormatted}</div> : null}
        </div>
      </div>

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

/* =================== PAGE =================== */

export default function ProductsPage() {
  /* ===== Auth / Router ===== */
  const { status } = useSession();
  const isAuthed: boolean = status === "authenticated";
  const router = useRouter();
  const pathname = usePathname();

  /* ===== Constants ===== */
  const itemsPerPage: number = 12;

  /* ===== UI state ===== */
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [likedIds, setLikedIds] = useState<Set<Id>>(new Set());
  const [likeBusy, setLikeBusy] = useState<boolean>(false);
  // NEW: mở/đóng sidebar trên mobile
  const [showFilters, setShowFilters] = useState<boolean>(false);

  /* ===== Cha/Con ===== */
  const [selectedParent, setSelectedParent] = useState<Id | "all">("all");
  const [selectedChild, setSelectedChild] = useState<Id | "all">("all");
  const [openParents, setOpenParents] = useState<Record<string, boolean>>({});

  /* ===== Extra filters ===== */
  const [selectedBrand] = useState<string>("all");
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [selectedColor, setSelectedColor] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<"all" | "under-200" | "200-400" | "400-600" | "over-600">("all");
  const [sortBy, setSortBy] = useState<"default" | "price-low" | "price-high" | "newest" | "sale">("default");
  const [onlySale, setOnlySale] = useState<boolean>(false);

  /* ===== Data ===== */
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loadingVouchers, setLoadingVouchers] = useState<boolean>(true);
  const [voucherError, setVoucherError] = useState<string | null>(null);

  const [parentTypes, setParentTypes] = useState<CategoryType[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [sizesFromServer, setSizesFromServer] = useState<string[]>([]);
  const [colorsFromServer, setColorsFromServer] = useState<string[]>([]);
  const [loadingSizes, setLoadingSizes] = useState<boolean>(false);
  const [loadingColors, setLoadingColors] = useState<boolean>(false);

  const [loadingParents, setLoadingParents] = useState<boolean>(true);
  const [loadingChildren, setLoadingChildren] = useState<boolean>(true);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);

  const [error, setError] = useState<string | null>(null);

  const [debugUrl, setDebugUrl] = useState<string>("");
  const [debugCount, setDebugCount] = useState<string>("");

  const searchParams = useSearchParams();

  /* ===== Helpers ===== */
  const formatCurrency = useCallback((value: number) => {
    try {
      return new Intl.NumberFormat("vi-VN").format(value) + " VND";
    } catch {
      return value.toString() + " VND";
    }
  }, []);

  const getCoverImage = useCallback((p: Product) => {
    const imgs: string[] = Array.isArray(p.images) ? p.images : [];
    if (imgs.length > 0) return imgs[0];
    if (p.image) return p.image;
    return "https://via.placeholder.com/600x800?text=No+Image";
  }, []);

  const getTypeIdString = (typeId: Id | CategoryType | undefined): string | null => {
    if (!typeId) return null;
    return typeof typeId === "string" ? typeId : typeId._id;
  };

  /* ===== Read query parent/category (từ URL) ===== */
  useEffect(() => {
    if (typeof window === "undefined") return;
    const parent: string | null = searchParams.get("parent");
    const category: string | null = searchParams.get("category");
    setSelectedParent((parent as Id) || "all");
    setSelectedChild((category as Id) || "all");
  }, [searchParams]);

  /* ===== Vouchers ===== */
  useEffect(() => {
    let mounted: boolean = true;
    (async () => {
      try {
        setLoadingVouchers(true);
        setVoucherError(null);

        const tryFetch = async (url: string): Promise<any> => {
          const r = await fetch(url, { cache: "no-store" });

          // ✅ Không có voucher: server trả 404/204 → coi như mảng rỗng
          if (r.status === 404 || r.status === 204) {
            return [];
          }

          // Các mã lỗi khác vẫn coi là lỗi thật
          if (!r.ok) {
            let msg = "";
            try {
              const data = await r.json();
              msg = data?.message;
            } catch {}
            throw new Error(msg || `HTTP ${r.status}`);
          }

          return r.json();
        };
        let raw: any;
        try {
          raw = await tryFetch("/api/voucher?onlyActive=true");
        } catch {
          raw = await tryFetch("/api/vouchers?onlyActive=true");
        }

        const arr: Voucher[] = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.vouchers)
          ? raw.vouchers
          : Array.isArray(raw?.data)
          ? raw.data
          : [];
        if (!mounted) return;
        setVouchers(arr);
      } catch (e: any) {
        if (mounted) setVoucherError(e?.message || "Không tải được voucher");
      } finally {
        if (mounted) setLoadingVouchers(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  /* ===== Fetch Parent Types ===== */
  useEffect(() => {
    let mounted: boolean = true;
    (async () => {
      try {
        setLoadingParents(true);
        setError(null);
        const res: Response = await fetch("/api/category-type", { cache: "no-store" });
        if (!res.ok) throw new Error(`Lỗi tải loại danh mục (${res.status})`);
        const data: CategoryType[] = await res.json();
        if (!mounted) return;
        setParentTypes(data.filter((t) => t?.isActive !== false));
      } catch (e: any) {
        if (mounted) setError(e?.message || "Không tải được loại danh mục");
      } finally {
        if (mounted) setLoadingParents(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Mở mặc định tất cả parent
  useEffect(() => {
    setOpenParents((prev) => {
      const next: Record<string, boolean> = {};
      parentTypes.forEach((pt) => (next[pt._id] = prev[pt._id] ?? true));
      return next;
    });
  }, [parentTypes]);

  /* ===== Fetch Children Categories ===== */
  useEffect(() => {
    let mounted: boolean = true;
    (async () => {
      try {
        setLoadingChildren(true);
        setError(null);
        const res: Response = await fetch("/api/category?onlyActive=true", { cache: "no-store" });
        if (!res.ok) throw new Error(`Lỗi tải danh mục (${res.status})`);
        const data: Category[] = await res.json();
        if (!mounted) return;
        setCategories(data.filter((c) => c?.isActive !== false));
      } catch (e: any) {
        if (mounted) setError(e?.message || "Không tải được danh mục");
      } finally {
        if (mounted) setLoadingChildren(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  /* ===== childrenByParent cho sidebar ===== */
  const childrenByParent = useMemo(() => {
    const map: Record<string, Category[]> = {};
    for (const c of categories) {
      const pid: string | null = getTypeIdString((c as any).typeId);
      if (!pid) continue;
      (map[pid] ||= []).push(c);
    }
    return map;
  }, [categories]);

  /* ===== Reset child khi đổi parent — không đè URL category ===== */
  const hasCategoryInURL: boolean =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search).has("category") : false;

  useEffect(() => {
    if (!categories || categories.length === 0) return;
    if (hasCategoryInURL) return;

    if (
      selectedChild !== "all" &&
      !categories.some((c) => {
        if (c._id !== selectedChild) return false;
        const pid = getTypeIdString((c as any).typeId);
        return pid === selectedParent;
      })
    ) {
      setSelectedChild("all");
    }
  }, [selectedParent, categories, selectedChild, hasCategoryInURL]);

  /* ===== Facets (sizes & colors) theo ngữ cảnh (all / parent / child) ===== */
  useEffect(() => {
    let mounted: boolean = true;

    (async () => {
      try {
        setLoadingSizes(true);
        setLoadingColors(true);
        setSizesFromServer([]);
        setColorsFromServer([]);

        const params = new URLSearchParams();
        if (selectedChild !== "all") params.set("categoryId", String(selectedChild));
        else if (selectedParent !== "all") params.set("parentTypeId", String(selectedParent));

        const res = await fetch(`/api/product/facets?${params.toString()}`, { cache: "no-store" });
        if (!res.ok) throw new Error(`Lỗi tải facets (${res.status})`);
        const payload = await res.json();

        if (!mounted) return;
        const sizes: string[] = Array.isArray(payload?.sizes) ? payload.sizes : [];
        const colors: string[] = Array.isArray(payload?.colors) ? payload.colors : [];

        setSizesFromServer(sizes);
        setColorsFromServer(colors);

        if (sizes.length > 0 && selectedSize !== "all" && !sizes.includes(selectedSize)) setSelectedSize("all");
        if (colors.length > 0 && selectedColor !== "all" && !colors.includes(selectedColor)) setSelectedColor("all");
      } catch {
        if (mounted) {
          setSizesFromServer([]);
          setColorsFromServer([]);
        }
      } finally {
        if (mounted) {
          setLoadingSizes(false);
          setLoadingColors(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [selectedParent, selectedChild]);

  /* ===== Fetch Products: lọc trên server ===== */
  useEffect(() => {
    let mounted: boolean = true;

    (async () => {
      try {
        setLoadingProducts(true);
        setError(null);

        const params: URLSearchParams = new URLSearchParams();

        const hasFilter: boolean =
          selectedChild !== "all" ||
          selectedParent !== "all" ||
          selectedSize !== "all" ||
          selectedColor !== "all" ||
          priceRange !== "all" ||
          sortBy !== "default" ||
          onlySale === true;

        if (hasFilter) {
          params.set("page", "1");
          params.set("limit", "60");
        }

        // context: child > parent
        if (selectedChild !== "all") params.set("categoryId", String(selectedChild));
        else if (selectedParent !== "all") params.set("parentTypeId", String(selectedParent));

        // size / color
        if (selectedSize !== "all") params.set("size", selectedSize);
        if (selectedColor !== "all") params.set("color", selectedColor);

        // price range → min/max
        if (priceRange !== "all") {
          const ranges: Record<string, [number, number]> = {
            "under-200": [0, 200_000],
            "200-400": [200_000, 400_000],
            "400-600": [400_000, 600_000],
            "over-600": [600_000, Number.POSITIVE_INFINITY],
          };
          const picked: [number, number] = ranges[priceRange];
          const min: number = picked[0];
          const max: number = picked[1];
          params.set("minPrice", String(min));
          if (Number.isFinite(max)) params.set("maxPrice", String(max));
        }

        // sort UI → API
        if (sortBy === "price-low") params.set("sort", "priceAsc");
        else if (sortBy === "price-high") params.set("sort", "priceDesc");
        else if (sortBy === "newest") params.set("sort", "newest");
        else if (sortBy === "sale") params.set("sort", "saleDesc");

        // bật lọc sale
        if (onlySale) params.set("onlySale", "true");

        const url: string = `/api/product?${params.toString()}`;
        setDebugUrl(url);

        const res: Response = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error(`Lỗi tải sản phẩm (${res.status})`);
        const payload: any = await res.json();

        if (!mounted) return;

        const items: Product[] = Array.isArray(payload) ? payload : payload.items ?? [];
        const total: number = Array.isArray(payload) ? items.length : (payload.total ?? items.length);
        setDebugCount(`items=${items.length}, total=${total}`);

        setProducts(items);
        setCurrentPage(1);
      } catch (e: any) {
        if (mounted) {
          setError(e?.message || "Không tải được sản phẩm");
          setProducts([]);
          setDebugCount("items=0, total=0");
        }
      } finally {
        if (mounted) setLoadingProducts(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [selectedParent, selectedChild, selectedSize, selectedColor, priceRange, sortBy, onlySale]);

  /* ===== Wishlist: sync với server & event bus ===== */
  useEffect(() => {
    let ignore: boolean = false;
    (async () => {
      if (!isAuthed) {
        setLikedIds(new Set());
        return;
      }
      try {
        const res: Response = await fetch("/api/wishlist", { cache: "no-store" });
        if (!res.ok) return;
        const data: { ids?: Id[] } = await res.json();
        if (ignore) return;
        const ids: Id[] = Array.isArray(data?.ids) ? data.ids : [];
        setLikedIds(new Set(ids));
      } catch {
        /* ignore */
      }
    })();
    return () => {
      ignore = true;
    };
  }, [isAuthed]);

  useEffect(() => {
    const onAdded = (e: Event) => {
      const id: Id | undefined = (e as CustomEvent).detail?.productId;
      if (!id) return;
      setLikedIds((prev) => new Set(prev).add(id));
    };
    const onRemoved = (e: Event) => {
      const id: Id | undefined = (e as CustomEvent).detail?.productId;
      if (!id) return;
      setLikedIds((prev) => {
        const next: Set<Id> = new Set(prev);
        next.delete(id);
        return next;
      });
    };
    window.addEventListener("wishlist:added", onAdded as EventListener);
    window.addEventListener("wishlist:removed", onRemoved as EventListener);
    return () => {
      window.removeEventListener("wishlist:added", onAdded as EventListener);
      window.removeEventListener("wishlist:removed", onRemoved as EventListener);
    };
  }, []);

  /* ===== Client-side pagination ===== */
  const filteredProducts: Product[] = useMemo(() => {
    return [...products];
  }, [products]);

  const totalPages: number = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const startIndex: number = (currentPage - 1) * itemsPerPage;
  const currentProducts: Product[] = filteredProducts.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ===== Actions ===== */
  const toggleHeart = useCallback(
    async (productId: Id) => {
      if (!isAuthed) {
        const sp: URLSearchParams = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
        const qs: string = sp.toString();
        const back: string = qs ? `${pathname}?${qs}` : pathname || "/";
        if (typeof window !== "undefined") window.alert("Vui lòng đăng nhập để dùng Yêu thích");
        router.push(`/user/login?callbackUrl=${encodeURIComponent(back)}`);
        return;
      }

      if (likeBusy) return;
      setLikeBusy(true);

      const alreadyLiked: boolean = likedIds.has(productId);

      setLikedIds((prev) => {
        const next: Set<Id> = new Set(prev);
        if (alreadyLiked) next.delete(productId);
        else next.add(productId);
        return next;
      });

      try {
        const method: "POST" | "DELETE" = alreadyLiked ? "DELETE" : "POST";
        const res: Response = await fetch(`/api/wishlist/${productId}`, { method });
        if (!res.ok) throw new Error("Wishlist failed");

        window.dispatchEvent(new Event("wishlist:changed"));
        if (alreadyLiked) window.dispatchEvent(new CustomEvent("wishlist:removed", { detail: { productId } }));
        else window.dispatchEvent(new CustomEvent("wishlist:added", { detail: { productId } }));
      } catch {
        // rollback
        setLikedIds((prev) => {
          const next: Set<Id> = new Set(prev);
          if (alreadyLiked) next.add(productId);
          else next.delete(productId);
          return next;
        });
      } finally {
        setLikeBusy(false);
      }
    },
    [isAuthed, likedIds, likeBusy, pathname, router]
  );

  const toggleParentOpen = (id: Id) => setOpenParents((prev) => ({ ...prev, [id]: !prev[id] }));

  /* ================= Render ================= */
  return (
    <div className="products-page">
      <div className="container">
        {/* Header voucher */}
        <div className="discount-header">
          {loadingVouchers ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="discount-item">
                <span className="discount-icon">⏳</span>
                <div>
                  <div className="discount-title">Đang tải voucher…</div>
                </div>
                <button className="save-btn" disabled>
                  ...
                </button>
              </div>
            ))
          ) : voucherError ? (
            <div className="discount-item" style={{ borderColor: "crimson" }}>
              <span className="discount-icon">⚠️</span>
              <div>
                <div className="discount-title">{voucherError}</div>
              </div>
              <button className="save-btn" disabled>
                Thử lại
              </button>
            </div>
          ) : vouchers.length === 0 ? (
            <div className="discount-item">
              <span className="discount-icon">ℹ️</span>
              <div>
                <div className="discount-title">Chưa có voucher</div>
              </div>
              <button className="save-btn" disabled>
                —
              </button>
            </div>
          ) : (
            vouchers.slice(0, 4).map((v) => (
              <div key={v._id} className="discount-item">
                <span className="discount-icon">🎟️</span>
                <div>
                  <div className="discount-title">
                    {v.type === "percent"
                      ? `Giảm ${v.discount_percent}%`
                      : `Giảm ${(v.discount_amount ?? 0).toLocaleString("vi-VN")} VND`}
                  </div>
                  <div className="discount-desc">HSD: {new Date(v.end_day).toLocaleDateString("vi-VN")}</div>
                  <div className="discount-code">Còn {(v.quantity ?? 0) - (v.used_count ?? 0)} mã</div>
                </div>
                <button
                  className="save-btn"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(v.code);
                      alert(`Đã sao chép: ${v.code}`);
                    } catch {
                      alert("Copy không thành công");
                    }
                  }}
                >
                  Sao chép
                </button>
              </div>
            ))
          )}
        </div>

        {/* Toggle filter (mobile only) */}
        <div className="md:hidden mb-3">
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="w-full flex items-center justify-between px-4 py-2 rounded-lg bg-[#910933] text-white"
            aria-expanded={showFilters}
            aria-controls="sidebar-filters"
          >
            <span>Lọc sản phẩm</span>
            {showFilters ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>

        <div className="main-content">
          {/* SIDEBAR */}
          <div id="sidebar-filters" className={`sidebar md:block ${showFilters ? "block" : "hidden"}`}>
            <h2 className="sidebar-title md:block hidden">
              Lọc sản phẩm
            </h2>

            {/* DANH MỤC (cha/con) */}
            <div className="mt-6">
              <h3 className="text-lg font-bold mb-3">Danh mục</h3>

              {loadingParents || loadingChildren ? (
                <div className="text-gray-500">Đang tải…</div>
              ) : (
                <nav className="space-y-6" aria-label="Danh mục sản phẩm">
                  <div>
                    <button
                      type="button"
                      className={`block w-full text-left text-[18px] font-semibold capitalize leading-tight ${
                        selectedParent === "all" ? "text-[#be0b35]" : ""
                      }`}
                      onClick={() => {
                        setSelectedParent("all");
                        setSelectedChild("all");
                        setCurrentPage(1);
                      }}
                    >
                      Tất cả
                    </button>
                  </div>

                  {parentTypes.map((pt) => {
                    const children: Category[] = childrenByParent[pt._id] || [];
                    const isParentActive: boolean = selectedParent === pt._id;
                    const isOpen: boolean = openParents[pt._id] !== false;

                    return (
                      <div key={pt._id} className="space-y-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className={`flex-1 text-left text-[18px] font-semibold capitalize leading-tight ${
                              isParentActive ? "text-[#be0b35]" : ""
                            }`}
                            onClick={() => {
                              setSelectedParent(pt._id);
                              setSelectedChild("all");
                              setCurrentPage(1);
                            }}
                            aria-expanded={isOpen}
                          >
                            {pt.name}
                          </button>

                          <button
                            type="button"
                            className="p-1 rounded hover:bg-gray-100"
                            aria-label={isOpen ? "Thu gọn" : "Mở rộng"}
                            onClick={() => toggleParentOpen(pt._id)}
                          >
                            {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                          </button>
                        </div>

                        {children.length > 0 && isOpen && (
                          <ul className="space-y-2 p-2.5">
                            <li>
                              <button
                                type="button"
                                className={`block text-left text-[14px] capitalize ${
                                  isParentActive && selectedChild === "all"
                                    ? "text-[#be0b35] font-semibold"
                                    : "text-gray-500 hover:underline"
                                }`}
                                onClick={() => {
                                  setSelectedParent(pt._id);
                                  setSelectedChild("all");
                                  setCurrentPage(1);
                                }}
                              >
                                Tất cả {pt.name.toLowerCase()}
                              </button>
                            </li>

                            {children.map((c) => (
                              <li key={c._id}>
                                <button
                                  type="button"
                                  className={`block text-left text-[14px] capitalize ${
                                    selectedChild === c._id ? "text-[#be0b35] font-semibold" : "text-gray-500 hover:underline"
                                  }`}
                                  onClick={() => {
                                    setSelectedParent(pt._id);
                                    setSelectedChild(c._id);
                                    setCurrentPage(1);
                                  }}
                                >
                                  {c.name}
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </nav>
              )}
            </div>

            {/* Filter giá */}
            <div className="filter-section">
              <h3>Tìm đồ theo giá</h3>
              <div className="filter-options">
                {[
                  { v: "all", l: "Tất cả" },
                  { v: "under-200", l: "Dưới 200.000 VND" },
                  { v: "200-400", l: "200.000 – 400.000 VND" },
                  { v: "400-600", l: "400.000 – 600.000 VND" },
                  { v: "over-600", l: "Trên 600.000 VND" },
                ].map((r) => (
                  <label key={r.v}>
                    <input
                      type="radio"
                      name="price"
                      value={r.v}
                      checked={priceRange === (r.v as any)}
                      onChange={(e) => {
                        setPriceRange(e.target.value as any);
                        setCurrentPage(1);
                      }}
                    />
                    {r.l}
                  </label>
                ))}
              </div>
            </div>

            {/* Size */}
            <div className="filter-section">
              <h3>Chọn Kích Cỡ</h3>
              <select
                value={selectedSize}
                onChange={(e) => {
                  setSelectedSize(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full border rounded p-2"
              >
                <option value="all">Tất cả size</option>
                {sizesFromServer.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>

            {/* Màu */}
            <div className="filter-section">
              <h3>Màu sắc</h3>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-2">
                {colorsFromServer.map((c) => {
                  const active = selectedColor === c;
                  return (
                    <button
                      key={c}
                      className={`px-3 py-1 rounded-full border text-sm ${
                        active ? "bg-[#be0b35] text-white border-[#be0b35]" : "bg-white"
                      }`}
                      onClick={() => {
                        setSelectedColor(active ? "all" : c);
                        setCurrentPage(1);
                      }}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sale UI đã gỡ bỏ để tránh lỗi comment/đóng thẻ */}
          </div>

          {/* PRODUCTS */}
          <div className="products-container">
            {!loadingProducts && !error && filteredProducts.length > 0 && (
              <div className="products-header">
                <div className="sort-dropdown">
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as any);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="default">Sắp xếp theo</option>
                    <option value="price-low">Giá thấp đến cao</option>
                    <option value="price-high">Giá cao đến thấp</option>
                    <option value="newest">Mới nhất</option>
                    <option value="sale">Khuyến mãi nhiều nhất</option>
                  </select>
                </div>
              </div>
            )}

            {loadingProducts ? (
              <div className="text-muted" style={{ padding: "24px" }}>
                Đang tải sản phẩm…
              </div>
            ) : error ? (
              <div className="error" style={{ padding: "24px" }}>
                {error}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="empty-state" role="status" aria-live="polite">
                <span>Không có sản phẩm phù hợp.</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {currentProducts.map((p) => {
                  const cover: string = getCoverImage(p);
                  const price: number = typeof p.price === "number" ? p.price : 0;
                  const sale: number = typeof p.sale === "number" ? p.sale : 0;
                  const hasSale: boolean = sale > 0;
                  const priceSale: number = hasSale ? Math.max(0, Math.round((price * (100 - sale)) / 100)) : price;
                  const priceSaleFormatted: string = formatCurrency(priceSale);
                  const priceOriginalFormatted: string | null = hasSale ? formatCurrency(price) : null;

                  const createdAtMs: number = p.createdAt ? new Date(p.createdAt).getTime() : 0;
                  const isNew: boolean = createdAtMs > 0 ? Date.now() - createdAtMs <= 14 * 24 * 60 * 60 * 1000 : false;

                  const imgs: string[] | undefined = Array.isArray(p.images) ? p.images : p.image ? [p.image] : [cover];

                  return (
                    <ProductCard
                      key={p._id}
                      id={p._id}
                      name={p.name}
                      images={imgs}
                      priceSaleFormatted={priceSaleFormatted}
                      priceOriginalFormatted={priceOriginalFormatted}
                      isNew={isNew}
                      liked={likedIds.has(p._id)}
                      likeDisabled={likeBusy}
                      onToggleLike={toggleHeart}
                      salePercent={sale}
                    />
                  );
                })}
              </div>
            )}

            {/* Pagination (client) */}
            {!loadingProducts && !error && filteredProducts.length > 0 && (
              <div className="pagination">
                <button className="page-btn prev" onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>
                  <ChevronLeft size={20} />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    className={`page-btn ${currentPage === page ? "active" : ""}`}
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </button>
                ))}

                <button className="page-btn next" onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}>
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
