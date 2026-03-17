// utils/permissions.ts
export const menuItems = [
    { 
      label: "Tổng quan", 
      icon: "bx-grid-alt", 
      href: "/admin",
      roles: ["admin"] 
    },
    { 
      label: "Danh mục", 
      icon: "bx-category", 
      href: "/admin/categories",
      roles: ["admin", "product-lead"] 
    },
    { 
      label: "Sản phẩm", 
      icon: "bx-box", 
      href: "/admin/products",
      roles: ["admin", "product-lead"] 
    },
    { 
      label: "Size - Màu sắc", 
      icon: "bx-palette", 
      href: "/admin/options",
      roles: ["admin", "product-lead"] 
    },
    { 
      label: "Đơn hàng", 
      icon: "bx-cart", 
      href: "/admin/orders",
      roles: ["admin", "product-lead"] 
    },
    { 
      label: "Người dùng", 
      icon: "bx-user", 
      href: "/admin/users",
      roles: ["admin"] 
    },
    { 
      label: "Khuyến mãi", 
      icon: "bx-gift", 
      href: "/admin/vouchers",
      roles: ["admin", "content-lead"] 
    },
    { 
      label: "Flash-sale", 
      icon: "bx-target-lock", 
      href: "/admin/flash-sales",
      roles: ["admin", "content-lead"] 
    },
    { 
      label: "Bài viết", 
      icon: "bx-notepad", 
      href: "/admin/blogs",
      roles: ["admin", "content-lead"] 
    },
    { 
      label: "Bộ sưu tập", 
      icon: "bx-collection", 
      href: "/admin/collections",
      roles: ["admin", "content-lead"] 
    },
    { 
      label: "Banner", 
      icon: "bx-image", 
      href: "/admin/banners",
      roles: ["admin", "content-lead"] 
    },
    { 
      label: "Phản hồi", 
      icon: "bx-message-rounded", 
      href: "/admin/comments",
      roles: ["admin", "content-lead"] 
    }
  ];
  
  // Function để lọc menu theo role
  export const getMenuByRole = (userRole: string) => {
    return menuItems.filter(item => item.roles.includes(userRole));
  };