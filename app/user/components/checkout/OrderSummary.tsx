'use client';

import React, { useState } from 'react';

type CartItem = {
  productId: string | number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  color?: string;
  hex?: string;
  size?: string;
  sale?: number;
};

type Voucher = {
  _id: string;
  code: string;
  description?: string;
  type: 'percent' | 'amount';
  discount_percent?: number;
  discount_amount?: number;
  min_order_value?: number;
};

interface Props {
  items: CartItem[];
  shippingFee: number | null;
  shippingType: 'road' | 'fly';
  totalPrice: number;
  vouchers?: Voucher[];
  selectedVoucher?: Voucher | null;
  setSelectedVoucher?: (voucher: Voucher | null) => void;
}

export default function OrderSummary({
  items,
  shippingFee,
  totalPrice,
  vouchers = [],
  selectedVoucher: propSelectedVoucher,
  setSelectedVoucher: propSetSelectedVoucher,
}: Props) {
  // Nếu cha không truyền props thì component tự quản lý state
  const [internalVoucher, setInternalVoucher] = useState<Voucher | null>(null);

  const selectedVoucher = propSelectedVoucher ?? internalVoucher;
  const setSelectedVoucher = propSetSelectedVoucher ?? setInternalVoucher;

  // ✅ Nếu >= 499k thì free ship
  const effectiveShippingFee = totalPrice >= 499000 ? 0 : (shippingFee ?? 0);

  // ✅ Tính discount
  const discount = (() => {
    if (!selectedVoucher) return 0;
    if (selectedVoucher.min_order_value && totalPrice < selectedVoucher.min_order_value) {
      return 0;
    }
    let d = 0;
    if (selectedVoucher.type === 'percent') {
      d = Math.floor((totalPrice * (selectedVoucher.discount_percent || 0)) / 100);
    } else {
      d = selectedVoucher.discount_amount || 0;
    }
    return Math.min(d, totalPrice); // không vượt quá tạm tính
  })();

  const grandTotal = Math.max(totalPrice + effectiveShippingFee - discount, 0);

  return (
    <div className="order-summary bg-white border border-gray-200 rounded-md p-5 shadow-sm space-y-5">
      {/* Danh sách sản phẩm */}
   <div className="space-y-4">
        {items.map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between pb-4 border-b border-gray-200 last:border-none"
          >
            {/* Ảnh + thông tin */}
            <div className="flex items-start gap-3">
              <img
                src={item.image || "https://via.placeholder.com/60"}
                alt={item.name}
                className="w-18 h-18 object-cover"
              />
              <div className="text-sm">
                <div className="font-medium text-gray-800">{item.name}</div>
                {item.color && (
  <div className="text-xs text-gray-600 flex items-center gap-2">
    <span>
      Màu sắc:
    </span>
    {item.hex && (
      <span
        className="w-5 h-5 rounded-full border border-gray-300 inline-block"
        style={{ backgroundColor: item.hex }}
      />
    )}
  </div>
)}

                {item.size && (
                  <div className="text-xs text-gray-600">
                Size: <span className="text-[16px] text-[#960130]">{item.size}</span>
                  </div>
                )}
              </div>
            </div>
  
            {/* Giá bên phải */}
            <div className="font-semibold text-sm whitespace-nowrap">
              <span className="text-gray-500">{item.quantity} x </span>
              <span className="text-[#960130]">
                {(item.price * (1 - (item.sale || 0) / 100)).toLocaleString("vi-VN")}VNĐ
              </span>
            </div>
          </div>
        ))}
      </div>
  
{/* Danh sách voucher */}
{vouchers.length > 0 && (
  <div className="voucher-section mt-4">
    <h4 className="text-sm font-medium text-gray-700 mb-2">Mã giảm giá</h4>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {vouchers.map((v) => (
        <button
          key={v._id}
          type="button"
          onClick={() => setSelectedVoucher && setSelectedVoucher(v)}
          className={`flex items-center border rounded-xl px-4 py-3 transition w-full
            ${
              selectedVoucher?._id === v._id
                ? "border-[#960130] text-[#960130] font-semibold bg-[#FFF5F7]"
                : "border-[#960130] text-[#960130] hover:bg-[#FFF0F3]"
            }`}
        >
          {/* Icon voucher */}
          <img
            src="/images/voucher1.png"
            alt="Voucher"
            className="w-6 h-6 object-contain mr-3"
          />

          {/* Nội dung */}
          <div className="flex-1 flex items-center justify-between">
          <span className="text-[12px] font-semibold">
            {v.code || "Mã giảm giá"}
          </span>

            <span className="text-[12px]">
              {v.type === "percent"
                ? `-${v.discount_percent}%`
                : `-${v.discount_amount?.toLocaleString()} VNĐ`}
            </span>
          </div>
        </button>
      ))}
    </div>
  </div>
  
)}
{/* Mã đang áp dụng */}
{selectedVoucher && (
  <div className="flex items-center gap-2 mt-3 p-3 rounded-md bg-blue-50 border border-blue-200 text-sm">
    {/* Icon voucher */}
    <span className="text-gray-700">
      Đang áp dụng mã:{" "}
      <strong className="text-[#960130]">{selectedVoucher.code}</strong>
    </span>
  </div>
)}



  {/* Tổng cộng */}
<div className="space-y-3 text-sm border-t border-gray-200 pt-4">
  <div className="flex justify-between">
    <span className="text-[12px] font-xs text-gray-700">Tạm tính</span>
    <span className="text-[15px] font-semibold text-gray-800">
      {totalPrice.toLocaleString("vi-VN")} VNĐ
    </span>
  </div>

  <div className="flex justify-between">
    <span className="text-[12px] font-xs text-gray-700">Phí vận chuyển</span>
    <span className="text-[15px] font-semibold text-gray-800">
      {effectiveShippingFee === 0
        ? "Miễn phí"
        : `${effectiveShippingFee.toLocaleString("vi-VN")} VNĐ`}
    </span>
  </div>

  {discount > 0 && (
    <div className="flex justify-between text-green-600">
      <span className="text-[12px] font-xs">Giảm giá</span>
      <span className="text-[15px] font-semibold">
        -{discount.toLocaleString("vi-VN")} VNĐ
      </span>
    </div>
  )}

  <div className="flex justify-between font-semibold text-lg border-t border-gray-200 pt-3">
    <span className="text-[14px] font-bold">Tổng cộng</span>
    <span className="text-[18px] font-bold text-[#960130]">
      {grandTotal.toLocaleString("vi-VN")} VNĐ
    </span>
  </div>
</div>

  
    
    </div>
  );
  
  
}
