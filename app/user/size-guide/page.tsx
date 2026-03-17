"use client";

import Footer from "@/components/footer/footer";
import Header from "@/components/header/Header";
import React from "react";

export default function SizeGuidePage() {
  return (
    <>
    <Header/>
    <div className="bg-gray-50 py-12 px-6 lg:px-12 pb-[100px]">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Tiêu đề */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            Hướng dẫn chọn kích cỡ
          </h1>
          <p className="text-gray-600 mt-2">
            Tham khảo bảng thông số để chọn size áo và quần phù hợp
          </p>
        </div>

        {/* Bảng Áo Nam */}
        <div className="overflow-hidden rounded-lg shadow-lg">
          <div className="grid grid-cols-7">
            {/* Sidebar đen */}
            <div className="row-span-6 bg-[#333333] text-white font-bold text-xl flex items-center justify-center text-center p-6">
              BẢNG<br />THÔNG SỐ<br />CHỌN SIZE<br />ÁO NAM
            </div>

            {/* Header */}
            <div className="bg-[#333333] text-white font-semibold flex items-center justify-center p-3">
              SIZE CHỮ
            </div>
            <div className="bg-gray-100 font-semibold flex items-center justify-center p-3">S</div>
            <div className="bg-gray-100 font-semibold flex items-center justify-center p-3">M</div>
            <div className="bg-gray-100 font-semibold flex items-center justify-center p-3">L</div>
            <div className="bg-gray-100 font-semibold flex items-center justify-center p-3">XL</div>
            <div className="bg-gray-100 font-semibold flex items-center justify-center p-3">XXL</div>

            {/* Dữ liệu */}
            {[
              ["Size số", ["38 - 39", "39 - 40", "40 - 41", "41 - 42", "42 - 43"]],
              ["Chiều cao (cm)", ["160 - 165", "165 - 170", "170 - 173", "173 - 175", "175 - 177"]],
              ["Cân nặng (kg)", ["55 - 60", "60 - 65", "65 - 70", "70 - 75", "75 - 80"]],
              ["A - Vòng ngực (cm)", ["86 - 90", "90 - 94", "94 - 98", "98 - 102", "102 - 106"]],
              ["B - Vòng bụng (cm)", ["72 - 75", "75 - 78", "78 - 81", "81 - 84", "84 - 87"]],
            ].map((row, idx) => (
              <>
                <div
                  key={idx}
                  className="border-t bg-[#333333] text-white font-medium flex items-center px-4 py-3"
                >
                  {row[0]}
                </div>
                {(row[1] as string[]).map((val: string, i: number) => (
              <div key={i} className="border-t flex items-center justify-center px-3 py-3">
                {val}
              </div>
            ))}
              </>
            ))}
          </div>
        </div>

        {/* Bảng Quần Nam */}
        <div className="overflow-hidden rounded-lg shadow-lg">
          <div className="grid grid-cols-7">
            {/* Sidebar đen */}
            <div className="row-span-6 bg-[#333333] text-white font-bold text-xl flex items-center justify-center text-center p-6">
              BẢNG<br />THÔNG SỐ<br />CHỌN SIZE<br />QUẦN NAM
            </div>

            {/* Header */}
            <div className="bg-[#333333] text-white font-semibold flex items-center justify-center p-3">
              SIZE CHỮ
            </div>
            <div className="bg-gray-100 font-semibold flex items-center justify-center p-3">S</div>
            <div className="bg-gray-100 font-semibold flex items-center justify-center p-3">M</div>
            <div className="bg-gray-100 font-semibold flex items-center justify-center p-3">L</div>
            <div className="bg-gray-100 font-semibold flex items-center justify-center p-3">XL</div>
            <div className="bg-gray-100 font-semibold flex items-center justify-center p-3">XXL</div>

            {[
              ["Size số", ["38 - 39", "39 - 40", "40 - 41", "41 - 42", "42 - 43"]],
              ["Chiều cao (cm)", ["160 - 165", "165 - 170", "170 - 173", "173 - 175", "175 - 177"]],
              ["Cân nặng (kg)", ["55 - 60", "60 - 65", "65 - 70", "70 - 75", "75 - 80"]],
              ["A - Vòng ngực (cm)", ["86 - 90", "90 - 94", "94 - 98", "98 - 102", "102 - 106"]],
              ["B - Vòng bụng (cm)", ["72 - 75", "75 - 78", "78 - 81", "81 - 84", "84 - 87"]],
            ].map((row, idx) => (
              <React.Fragment key={idx}>
                <div className="border-t bg-[#333333] text-white font-medium flex items-center px-4 py-3">
                  {row[0]}
                </div>
                {(row[1] as string[]).map((val: string, i: number) => (
                  <div key={i} className="border-t flex items-center justify-center px-3 py-3">
                    {val}
                  </div>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
    <Footer/>
    </>
  );
}
