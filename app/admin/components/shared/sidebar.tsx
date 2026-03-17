// // Sidebar.tsx
// import React from "react";
// import SidebarMenu from "./sidebar-menu";
// import Image from "next/image";

// interface SidebarProps {
//   onToggleSidebar: () => void;
// }

// const sidebarItems = [
//   { label: "Tổng quan", icon: "bx-grid-alt", href: "/admin" },
//   { label: "Danh mục", icon: "bx-category", href: "/admin/categories" },
//   { label: "Sản phẩm", icon: "bx-box", href: "/admin/products" },
//   { label: "Size - Màu sắc", icon: "bx-palette", href: "/admin/options" },
//   { label: "Đơn hàng", icon: "bx-cart", href: "/admin/orders" },
//   // { label: "Tồn kho", icon: "bx-store", href: "/admin/stocks" },
//   { label: "Người dùng", icon: "bx-user", href: "/admin/users" },
//   { label: "Khuyến mãi", icon: "bx-gift", href: "/admin/vouchers" },
//   { label: "Flash-sale", icon: "bx-target-lock", href: "/admin/flash-sales" },
//   { label: "Bài viết", icon: "bx-notepad", href: "/admin/blogs", active: true },
//   { label: "Bộ sưu tập", icon: "bx-collection", href: "/admin/collections" },
//   { label: "Banner", icon: "bx-image", href: "/admin/banners" },
//   { label: "Phản hồi", icon: "bx-message-rounded", href: "/admin/comments" },
// ];

// export default function Sidebar({ onToggleSidebar }: SidebarProps) {
//   return (
//     <aside className="w-64 bg-white border-r border-sidebar-border h-screen p-4 relative">
//       {/* Nút đóng sidebar trên mobile */}
//       <button
//         onClick={onToggleSidebar}
//         className="lg:hidden absolute top-4 right-4 text-2xl text-gray-600"
//         aria-label="Đóng sidebar"
//       >
//         <i className="bx bx-x"></i>
//       </button>

//       {/* Logo */}
//       <div className="mb-8 flex justify-center">
//         <Image
//           src="/images/logo.png"
//           alt="Aura Store"
//           width={160}
//           height={60}
//           className="object-contain"
//           priority
//         />
//       </div>

//       {/* Menu */}
//       <SidebarMenu items={sidebarItems} />
//     </aside>
//   );
// }


// Sidebar.tsx
import React from "react";
import SidebarMenu from "./sidebar-menu";
import Image from "next/image";
import { useSession } from "next-auth/react";

interface SidebarProps {
  onToggleSidebar: () => void;
  userRole: string; // 👈 thêm dòng này
}

const sidebarItems = [
  { label: "Tổng quan", icon: "bx-grid-alt", href: "/admin", roles: ["admin"] },
  { label: "Danh mục", icon: "bx-category", href: "/admin/categories", roles: ["admin", "product-lead"] },
  { label: "Sản phẩm", icon: "bx-box", href: "/admin/products", roles: ["admin", "product-lead"] },
  { label: "Size - Màu sắc", icon: "bx-palette", href: "/admin/options", roles: ["admin", "product-lead"] },
  { label: "Đơn hàng", icon: "bx-cart", href: "/admin/orders", roles: ["admin", "product-lead"] },
  { label: "Người dùng", icon: "bx-user", href: "/admin/users", roles: ["admin"] },
  { label: "Khuyến mãi", icon: "bx-gift", href: "/admin/vouchers", roles: ["admin", "content-lead"] },
  { label: "Flash-sale", icon: "bx-target-lock", href: "/admin/flash-sales", roles: ["admin", "content-lead"] },
  { label: "Bài viết", icon: "bx-notepad", href: "/admin/blogs", active: true, roles: ["admin", "content-lead"] },
  { label: "Bộ sưu tập", icon: "bx-collection", href: "/admin/collections", roles: ["admin", "content-lead"] },
  { label: "Banner", icon: "bx-image", href: "/admin/banners", roles: ["admin", "content-lead"] },
  { label: "Phản hồi", icon: "bx-message-rounded", href: "/admin/comments", roles: ["admin", "content-lead"] },
  { label: "PopUp", icon: "bx-window", href: "/admin/PopUp", roles: ["admin"] },
]; 


export default function Sidebar({ onToggleSidebar }: SidebarProps) {
  const { data: session } = useSession();
  const userRole = session?.user?.role || "customer";
  
  // Lọc menu items theo quyền của user
  const allowedMenuItems = sidebarItems.filter(item => 
    item.roles.includes(userRole)
  );

  return (
    <aside className="w-64 bg-white border-r border-sidebar-border h-screen p-4 relative">
      {/* Nút đóng sidebar trên mobile */}
      <button
        onClick={onToggleSidebar}
        className="lg:hidden absolute top-4 right-4 text-2xl text-gray-600"
        aria-label="Đóng sidebar"
      >
        <i className="bx bx-x"></i>
      </button>

      {/* Logo */}
      <div className="mb-8 flex justify-center">
        <Image
          src="/images/logo.png"
          alt="Aura Store"
          width={160}
          height={60}
          className="object-contain"
          priority
        />
      </div>

      {/* Menu - chỉ hiển thị items user có quyền */}
      <SidebarMenu items={allowedMenuItems} />
    </aside>
  );
}