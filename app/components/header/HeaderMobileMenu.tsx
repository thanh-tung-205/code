// app/components/header/HeaderMobileMenu.tsx
"use client";

import Link from "next/link";
import { useEffect } from "react";
import { menuItems } from "./menuData";

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function HeaderMobileMenu({ open, onClose }: Props) {
  // Khoá scroll khi mở menu
  useEffect(() => {
    if (typeof document === "undefined") return;
    const original = document.body.style.overflow;
    document.body.style.overflow = open ? "hidden" : original;
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  return (
    <div className={`fixed inset-0 z-[100] ${open ? "" : "pointer-events-none"}`}>
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />

      {/* Panel */}
      <aside
        className={`absolute right-0 top-0 h-full w-80 bg-white shadow-xl transition-transform
                    ${open ? "translate-x-0" : "translate-x-full"}`}
        aria-hidden={!open}
      >
        <div className="p-4 border-b flex items-center justify-between">
          <span className="font-semibold">Danh mục</span>
          <button onClick={onClose} aria-label="Đóng" className="p-2 rounded hover:bg-gray-100">
            ✕
          </button>
        </div>

        <nav className="p-4">
          <ul className="space-y-3">
            {menuItems.map((m, i) => (
              <li key={i}>
                <Link
                  href={m.href}
                  className="block py-2 text-base hover:text-[#B3123D]"
                  onClick={onClose}
                >
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </div>
  );
}