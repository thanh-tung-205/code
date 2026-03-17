// components/header/menuData.ts

export const menuItems = [
  {
    label: "BỘ SƯU TẬP",
    href: "user/collection", // CategoryType: Bộ sưu tập
    hasMegaMenu: true,
    img: "/images/menu1.png",
  },
  {
    label: "ÁO THUN NAM | NỮ",
    href: "/user/products?categoryId=68a9e226a7022e5e0c38d369", // Category: Áo thun
    hasMegaMenu: true,
    img: "/images/menu2.png",
  },
  {
    label: "KHUYẾN MÃI - GIẢM GIÁ",
    href: "/user/sale",
  },
  {
    label: "PHỤ KIỆN THỜI TRANG",
    href: "/user/products?parentTypeId=68a8d1d5553bcb4b9bbb6c6f", // CategoryType: Phụ kiện
    hasMegaMenu: true,
    img: "/images/menu3.png",
  },
  {
    label: "XU HƯỚNG MỚI",
    href: "/user/blog",
  },
];
