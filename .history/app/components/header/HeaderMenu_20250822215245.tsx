
"use client";
import Link from "next/link";
import MaxWidthWrapper from "../maxWidthWrapper";
import { menuItems, megaMenuData } from "./menuData";
import Image from "next/image";
import { useState } from "react";
import HeaderMobileMenu from "./HeaderMobileMenu";

export default function HeaderMenu() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="bg-white relative border-t border-gray-200">
      <MaxWidthWrapper>
        {/* Desktop Menu */}
        <ul className="hidden md:flex items-center justify-center gap-16 text-black text-base font-roboto h-[48px] relative">
          {menuItems.map((item, index) => (
            <li key={index} className="relative group">
              <Link
                href={item.href}
                className="inline-block transition-all duration-300 group-hover:text-[#B3123D] group-hover:-translate-y-[4px]"
              >
                {item.label}
              </Link>
              <span className="absolute left-1/2 -translate-x-1/2 -bottom-[6px] w-0 h-[2px] bg-[#B3123D] transition-all duration-300 group-hover:w-full max-w-[80%]"></span>

{/* Mega menu */}
{item.hasMegaMenu && (
  <div className="fixed left-0 right-0 top-[159px] bg-[#343A3F] text-white opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
    <MaxWidthWrapper>
      <div className="max-w-[1600px] mx-auto px-8 py-6 grid gap-8"
           style={{ gridTemplateColumns: "repeat(4, 1fr) 250px" }} // 4 cột text + 1 cột ảnh rộng 400px
      >
        {megaMenuData.map((col, colIndex) => (
          <div key={colIndex} className="font-roboto">
            <h3 className="font-bold text-lg mb-3">{col.title}</h3>
            <ul className="space-y-2">
              {col.items.map((sub, subIndex) => (
                <li key={subIndex}>
                  <Link
                    href="#"
                    className="hover:text-[#B3123D] transition-colors font-light text-base tracking-wide font-roboto"
                  >
                    {sub}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {item.img && (
          <div className="flex justify-center items-center">
            <Image
              src={item.img}
              alt={item.label}
              width={1000}
              height={1000}
              className="object-contain w-full h-auto"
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

        {/* Mobile Hamburger */}
        <div className="flex md:hidden justify-end px-4 py-2">
          <button onClick={() => setMobileOpen(true)}>
            <i className="bx bx-menu text-3xl"></i>
          </button>
        </div>

        {/* Mobile Menu */}
        <HeaderMobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
      </MaxWidthWrapper>
    </nav>
  );
}
