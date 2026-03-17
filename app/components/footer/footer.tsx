"use client";

import Link from "next/link";
import Image from "next/image";
import MaxWidthWrapper from "../maxWidthWrapper";
export default function Footer() {
  return (
    
    <footer className="bg-gray-50 mt-10">
      <MaxWidthWrapper>
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 text-sm text-gray-700">
        {/* Logo + slogan */}
       <div className="md:col-span-3 text-center">
  <Link href="/" className="inline-block mx-auto">
    <Image
      src="/images/logo.png"
      alt="Aura Store"
      width={150}
      height={70}
      className="mb-4 mx-auto"
    />
  </Link>
  <p className="italic text-gray-600">
    "Thời trang AURA – Tự tin là chính bạn"
  </p>
</div>

        {/* Menu */}
        <div className="md:col-span-2 text-center md:text-left">
          <h3 className="font-normal mb-3 border-b inline-block">Menu</h3>
          <ul className="space-y-2">
            <li><Link href="#" className="text-[12px] font-normal hover:text-[#B3123D]">Bộ Sưu Tập</Link></li>
            <li><Link href="#" className="text-[12px] font-normal hover:text-[#B3123D]">Áo Thun Nam | Nữ</Link></li>
            <li><Link href="#" className="text-[12px] font-normal hover:text-[#B3123D]">Khuyến Mãi - Giảm Giá</Link></li>
            <li><Link href="#" className="text-[12px] font-normal hover:text-[#B3123D]">Phụ Kiện Thời Trang</Link></li>
            <li><Link href="#" className="text-[12px] font-normal hover:text-[#B3123D]">Xu Hướng Mới</Link></li>
          </ul>
        </div>

        {/* Hỗ trợ khách hàng */}
        <div className="md:col-span-2 text-center md:text-left">
          <h3 className="font-normal mb-3 border-b inline-block">Hỗ trợ khách hàng</h3>
          <ul className="space-y-2">
            <li><Link href="../../user/faq" className="text-[12px] font-normal hover:text-[#B3123D]">Hỏi đáp</Link></li>
            <li><Link href="../../user/shipping-policy" className="text-[12px] font-normal hover:text-[#B3123D]">Chính sách vận chuyển</Link></li>
            <li><Link href="../../user/size-guide" className="text-[12px] font-normal hover:text-[#B3123D]">Hướng dẫn chọn kích cỡ</Link></li>
            <li><Link href="../../user/payment-guide" className="text-[12px] font-normal hover:text-[#B3123D]">Hướng dẫn thanh toán</Link></li>
            <li><Link href="../../user/exchange-policy" className="text-[12px] font-normal hover:text-[#B3123D]">Quy định đổi hàng</Link></li>
          </ul>
        </div>

        {/* Theo dõi */}
        <div className="md:col-span-2 text-center md:text-left">
          <h3 className="font-normal mb-3 border-b inline-block">Theo dõi chúng tôi</h3>
          <ul className="space-y-2">
            <li>
              <Link href="https://www.facebook.com/profile.php?id=61579784751710" className="flex justify-center md:justify-start items-center gap-2 text-[12px] font-normal hover:text-[#B3123D]">
                <i className="bx bxl-facebook text-lg"></i>
                <span>Facebook</span>
              </Link>
            </li>
            <li>
              <Link href="https://www.tiktok.com/@shopaura5" className="flex justify-center md:justify-start items-center gap-2 text-[12px] font-normal hover:text-[#B3123D]">
                <i className="bx bxl-tiktok text-lg"></i>
                <span>TikTok</span>
              </Link>
            </li>
            <li>
              <Link href="https://www.instagram.com/shop_aura5/" className="flex justify-center md:justify-start items-center gap-2 text-[12px] font-normal hover:text-[#B3123D]">
                <i className="bx bxl-instagram text-lg"></i>
                <span>Instagram</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Liên hệ */}
        <div className="md:col-span-3 text-center md:text-left">
          <h3 className="font-normal mb-3 border-b inline-block">Thông tin liên hệ</h3>
          <ul className="space-y-2">
            <li className="flex justify-center md:justify-start items-center gap-2">
              <i className="bx bx-map text-lg"></i>
              <span>4/ P.Trung Mỹ Tây - Q12 - Tp.HCM</span>
            </li>
            <li className="flex justify-center md:justify-start items-center gap-2">
              <i className="bx bx-phone text-lg"></i>
              <span>0353525020</span>
            </li>
            <li className="flex justify-center md:justify-start items-center gap-2">
              <i className="bx bx-envelope text-lg"></i>
              <span>aurashop.cloud1@gmail.com</span>
            </li>
            <li className="flex justify-center md:justify-start items-center gap-2">
              <i className="bx bx-time-five text-lg"></i>
              <span>9:00 - 21:00 (T2-CN)</span>
            </li>
          </ul>
        </div>
      </div>
 <div className="flex gap-3 justify-center xl:justify-end items-center">
  <Link href="#">
    <Image src="/images/visa.png" alt="Visa" width={40} height={24} />
  </Link>
  <Link href="#">
    <Image src="/images/mastercard.png" alt="MasterCard" width={40} height={24} />
  </Link>
  <Link href="#">
    <Image src="/images/momo.png" alt="Momo" width={40} height={24} />
  </Link>
  <Link href="#">
    <Image src="/images/zalopay.png" alt="ZaloPay" width={40} height={24} />
  </Link>
  <Link href="#">
    <Image src="/images/cod.png" alt="COD" width={40} height={24} />
  </Link>
</div>


      {/* Bản quyền + Thanh toán */}
      <div className="border-t py-4 px-6 flex items-center justify-between text-xs text-gray-600">
  <p className="text-left">
    © 2025 AURA | Created by NguyenThanhQui
  </p>
  {/* <div className="flex gap-3">
    <Link href="#">
      <Image src="/images/visa.png" alt="Visa" width={40} height={24} />
    </Link>
    <Link href="#">
      <Image src="/images/mastercard.png" alt="MasterCard" width={40} height={24} />
    </Link>
    <Link href="#">
      <Image src="/images/momo.png" alt="Momo" width={40} height={24} />
    </Link>
    <Link href="#">
      <Image src="/images/zalopay.png" alt="ZaloPay" width={40} height={24} />
    </Link>
    <Link href="#">
      <Image src="/images/cod.png" alt="COD" width={40} height={24} />
    </Link>
  </div> */}
</div>
</MaxWidthWrapper>
    </footer>
    
  );
}
