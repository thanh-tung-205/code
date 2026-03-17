// "use client";
// import Link from "next/link";
// import Image from "next/image";
// import MaxWidthWrapper from "../maxWidthWrapper";

// export default function HeaderMenu() {
//   const megaMenuData = [
//     { title: "Bộ Sưu Tập", items: ["Non BRANED", "Seventy Seven", "The Style of No Style", "The SEAFARER"] },
//     { title: "Áo", items: ["Áo Thun", "Áo Polo", "Áo Sơ Mi", "Áo Khoác"] },
//     { title: "Quần", items: ["Quần Jeans", "Quần Tây", "Quần KAKI", "Quần Shorts"] },
//     { title: "Phụ Kiện", items: ["Balo", "Túi Xách", "Ví", "Nón"] },
//   ];

//   const menuItems = [
//     { label: "BỘ SƯU TẬP", href: "/", hasMegaMenu: true, img: "/images/menu1.png" },
//     { label: "ÁO THUN NAM | NỮ", href: "/ao-thun", hasMegaMenu: true, img: "/images/menu2.png" },
//     { label: "KHUYẾN MÃI - GIẢM GIÁ", href: "/khuyen-mai" },
//     { label: "PHỤ KIỆN THỜI TRANG", href: "/phu-kien", hasMegaMenu: true, img: "/images/menu3.png" },
//     { label: "XU HƯỚNG MỚI", href: "/user/blog" },
//   ];

//   return (
//     <nav className="bg-white relative">
//       <MaxWidthWrapper>
//         <ul className="flex items-center justify-center gap-16 text-black text-base font-roboto h-[48px] relative">
//           {menuItems.map((item, index) => (
//             <li key={index} className="relative group">
//               <Link
//                 href={item.href}
//                 className="inline-block transition-all duration-300 group-hover:text-[#B3123D] group-hover:-translate-y-[4px]"
//               >
//                 {item.label}
//               </Link>
//               <span className="absolute left-1/2 -translate-x-1/2 -bottom-[6px] w-0 h-[2px] bg-[#B3123D] transition-all duration-300 group-hover:w-full max-w-[80%]"></span>

//               {/* Mega menu */}
//               {item.hasMegaMenu && (
//                 <div className="fixed left-0 right-0 top-[159px] bg-[#343A3F] text-white opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
//                   <MaxWidthWrapper>
//                     <div className="max-w-[1600px] mx-auto px-8 py-6 grid grid-cols-5 gap-8">
//                       {megaMenuData.map((col, colIndex) => (
//                         <div key={colIndex}>
//                           <h3 className="font-bold mb-3">{col.title}</h3>
//                           <ul className="space-y-2">
//                             {col.items.map((sub, subIndex) => (
//                               <li key={subIndex}>
//                                 <Link
//                                   href="#"
//                                   className="hover:text-[#B3123D] transition-colors"
//                                 >
//                                   {sub}
//                                 </Link>
//                               </li>
//                             ))}
//                           </ul>
//                         </div>
//                       ))}
//                       {/* Ảnh riêng của từng menu cha */}
//                       {item.img && (
//                         <div className="col-span-1 flex justify-center items-center">
//                           <Image
//                             src={item.img}
//                             alt={item.label}
//                             width={800}
//                             height={500}
//                             className="object-contain"
//                           />
//                         </div>
//                       )}
//                     </div>
//                   </MaxWidthWrapper>
//                 </div>
//               )}
//             </li>
//           ))}
//         </ul>
//       </MaxWidthWrapper>
//     </nav>
//   );
// }
// components/header/HeaderMenu.tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import MaxWidthWrapper from "../maxWidthWrapper";
import HeaderMobileMenu from "./HeaderMobileMenu";
import { menuItems } from "./menuData";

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
export default function HeaderMenu() {
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  // ==== dữ liệu cha/con ====
  const [parentTypes, setParentTypes] = useState<CategoryType[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted: boolean = true;
    (async () => {
      try {
        setLoading(true);

        const r1: Response = await fetch("/api/category-type", { cache: "no-store" });
        const types: CategoryType[] = r1.ok ? await r1.json() : [];

        const r2: Response = await fetch("/api/category?onlyActive=true", { cache: "no-store" });
        const cats: Category[] = r2.ok ? await r2.json() : [];

        if (!mounted) return;
        setParentTypes((types || []).filter((t) => t?.isActive !== false));
        setCategories((cats || []).filter((c) => c?.isActive !== false));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // 👉 Thứ tự mong muốn
  const typeOrder = ["bộ sưu tập", "áo", "quần", "phụ kiện"];

  // 👉 Hàm viết hoa chữ cái đầu mỗi từ
  const capitalizeWords = (str: string) => {
    if (!str) return "";
    return str
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  // 👉 Sắp xếp parentTypes theo order
  const orderedParentTypes = [...parentTypes].sort(
    (a, b) =>
      typeOrder.indexOf(a.name.toLowerCase()) -
      typeOrder.indexOf(b.name.toLowerCase())
  );

  const getTypeIdString = (typeId: Id | CategoryType | undefined): string | null => {
    if (!typeId) return null;
    return typeof typeId === "string" ? typeId : typeId._id;
  };

  const childrenByParent = useMemo(() => {
    const map: Record<string, Category[]> = {};
    for (const c of categories) {
      const pid: string | null = getTypeIdString((c as any).typeId);
      if (!pid) continue;
      (map[pid] ||= []).push(c);
    }
    return map;
  }, [categories]);

  return (
    <nav className="bg-white relative border-t border-gray-200">
      <MaxWidthWrapper>
        {/* Desktop */}
        <ul className="hidden md:flex items-center justify-center gap-16 text-black text-base font-roboto h-[48px] relative">
          {menuItems.map((item, i) => (
            <li key={i} className="relative group">
              <Link
                href={item.href}
                className="inline-block transition-all duration-300 group-hover:text-[#B3123D] group-hover:-translate-y-[4px]"
              >
                {item.label}
              </Link>
              <span className="absolute left-1/2 -translate-x-1/2 -bottom-[6px] w-0 h-[2px] bg-[#B3123D] transition-all duration-300 group-hover:w-full max-w-[80%]" />

              {/* Mega menu động theo API */}
              {item.hasMegaMenu && (
                <div className="fixed left-0 right-0 top-[159px] bg-[#343A3F] text-white opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                  <MaxWidthWrapper>
                    <div
                      className="max-w-[1600px] mx-auto px-8 py-6 grid gap-8"
                      style={{
                        gridTemplateColumns: item.img
                          ? "repeat(auto-fill, minmax(200px, 1fr)) 250px"
                          : "repeat(auto-fill, minmax(200px, 1fr))",
                      }}
                    >
                      {(loading ? Array.from({ length: 6 }) : orderedParentTypes).map(
                        (pt: any, idx: number) => (
                          <div key={idx} className="font-roboto">
                            <h3 className="font-bold text-lg mb-3">
                              {loading ? "Đang tải…" : capitalizeWords(pt.name)}
                            </h3>
                            <ul className="space-y-2">
                              {loading
                                ? Array.from({ length: 6 }).map((_, k) => (
                                    <li key={k} className="opacity-70">
                                      …
                                    </li>
                                  ))
                                : (childrenByParent[pt._id] || [])
                                    .slice(0, 8)
                                    .map((child) => (
                                      <li key={child._id}>
                                        <Link
                                          href={`/user/products?category=${child._id}`}
                                          className="hover:text-[#B3123D] transition-colors font-light text-base tracking-wide font-roboto"
                                        >
                                          {child.name}
                                        </Link>
                                      </li>
                                    ))}
                              {!loading && pt?._id && pt?.name && (
                                <li className="pt-2">
                                  <Link
                                    href={`/user/products?parent=${pt._id}`}
                                    className="text-sm underline hover:text-[#B3123D]"
                                  >
                                    Xem tất cả {capitalizeWords(pt.name)}
                                  </Link>
                                </li>
                              )}
                            </ul>
                          </div>
                        )
                      )}

                      {item.img && (
                        <div className="flex justify-center items-center">
                          <Image
                            src={item.img}
                            alt={item.label}
                            width={1000}
                            height={1000}
                            className="object-contain w-full h-auto"
                            priority={false}
                          />
                        </div>
                      )}
                    </div>
                  </MaxWidthWrapper>
                </div>
              )}
            </li>
          ))}
        </ul>

        {/* Mobile */}
        <div className="flex md:hidden justify-end px-4 py-2">
          <button onClick={() => setMobileOpen(true)}>
            <i className="bx bx-menu text-3xl" />
          </button>
        </div>

        <HeaderMobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
      </MaxWidthWrapper>
    </nav>
  );
}
