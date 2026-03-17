// components/header/HeaderMobileMenu.tsx
"use client";
import Link from "next/link";
import { menuItems, megaMenuData } from "./menuData";
import { useState } from "react";

export default function HeaderMobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div
      className={`fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity ${
        open ? "opacity-100 visible" : "opacity-0 invisible"
      }`}
    >
      <div
        className={`absolute top-0 left-0 w-3/4 max-w-xs bg-white h-full p-4 transform transition-transform ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Close button */}
        <div className="flex justify-end">
          <button onClick={onClose}>
            <i className="bx bx-x text-3xl"></i>
          </button>
        </div>

        {/* Menu list */}
        <ul className="space-y-3 mt-4">
          {menuItems.map((item, index) => (
            <li key={index}>
              {item.hasMegaMenu ? (
                <>
                  <button
                    className="w-full flex justify-between items-center text-left font-semibold"
                    onClick={() => setActiveIndex(activeIndex === index ? null : index)}
                  >
                    {item.label}
                    <i className={`bx ${activeIndex === index ? "bx-chevron-up" : "bx-chevron-down"}`}></i>
                  </button>
                  {activeIndex === index && (
                    <div className="pl-4 mt-2 space-y-1">
                      {megaMenuData.map((col, colIndex) => (
                        <div key={colIndex}>
                          <p className="font-medium">{col.title}</p>
                          <ul className="pl-3 space-y-1">
                            {col.items.map((sub, subIndex) => (
                              <li key={subIndex}>
                                <Link href="#" onClick={onClose}>
                                  {sub}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Link href={item.href} onClick={onClose} className="block font-semibold">
                  {item.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

