"use client";

import Footer from "@/components/footer/footer";
import Header from "@/components/header/Header";
import { QRCodeCanvas } from "qrcode.react";

export default function PaymentGuidePage() {
  return (
    <>
    <Header/>
    <div className="bg-gray-50 py-12 px-6 lg:px-12 pb-[100px]">
      <div className="max-w-4xl mx-auto space-y-10">

        {/* Tiêu đề */}
        <h1 className="text-3xl font-bold text-gray-900 text-center">
          Hướng Dẫn Thanh Toán
        </h1>
        <p className="text-center text-gray-600">
          Quý khách có thể thanh toán qua chuyển khoản ngân hàng hoặc quét mã QR bên dưới.
        </p>

        {/* Chuyển khoản ngân hàng */}
        <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">1. Chuyển khoản ngân hàng</h2>
          <p className="text-gray-600">
            Vui lòng chuyển khoản theo thông tin bên dưới và ghi rõ nội dung:
          </p>
          <ul className="space-y-2 text-gray-700">
            <li><strong>Ngân hàng:</strong> Vietcombank (VCB)</li>
            <li><strong>Số tài khoản:</strong> 0123456789</li>
            <li><strong>Chủ tài khoản:</strong> NGUYEN VAN A</li>
            <li><strong>Nội dung CK:</strong> SĐT + Mã đơn hàng</li>
          </ul>
        </div>

        {/* Thanh toán QR */}
        <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">2. Thanh toán qua mã QR</h2>
          <p className="text-gray-600">
            Quý khách có thể quét mã QR bằng ứng dụng ngân hàng hoặc ví điện tử (Momo, ZaloPay, ShopeePay...).
          </p>
          <div className="flex justify-center py-4">
            <QRCodeCanvas
              value="STK:0123456789|NGUYEN VAN A|VCB|Noi dung: 0987654321 + DH1234"
              size={200}
              bgColor="#ffffff"
              fgColor="#000000"
              level="H"
              includeMargin={true}
            />
          </div>
          <p className="text-center text-gray-600 text-sm">
            Nội dung QR: 0123456789 | NGUYEN VAN A | VCB | 0987654321 + DH1234
          </p>
        </div>

        {/* Lưu ý */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-yellow-700">Lưu ý quan trọng</h2>
          <ul className="list-disc list-inside text-yellow-800 space-y-2">
            <li>Vui lòng giữ lại biên lai/ảnh chụp sau khi chuyển khoản.</li>
            <li>Đơn hàng sẽ được xác nhận sau khi thanh toán thành công.</li>
            <li>Nếu có vấn đề, vui lòng liên hệ CSKH qua hotline: <strong>+84 866 817 644</strong>.</li>
          </ul>
        </div>

      </div>
    </div>
    <Footer/>
    </>
  );
}
