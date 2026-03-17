//FILE: Header.tsx

"use client";
// import HeaderLogoSearchActions from "./HeaderLogoSearchActions";
import HeaderLogoSearch from "./HeaderLogoSearchActions";
import HeaderMenu from "./HeaderMenu";
import HeaderNotice from "./HeaderNotice";


export default function Header() {
  // Nhận dữ liệu tìm kiếm

  return (
    <div>
         {/* Logo + Search + Actions */}
         <header className="bg-white shadow border-b border-gray-200">
        <HeaderLogoSearch />
        <HeaderMenu/>
      </header>
        {/* Menu */}
        {/* <HeaderMenu /> */}
       <HeaderNotice/>
    </div>
  );
}
