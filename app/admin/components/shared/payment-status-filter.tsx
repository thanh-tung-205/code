// File: app/admin/components/shared/payment-status-filter.tsx
"use client";

import React from "react";

interface PaymentStatusFilterProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}

const paymentStatusOptions = [
  { label: "Trạng thái dòng tiền", value: "all" },
  { label: "Chưa thanh toán", value: "unpaid" },
  { label: "Đang chờ đối soát", value: "pending" },
  { label: "Đã thanh toán", value: "paid" },
  { label: "Thanh toán thất bại", value: "failed" },
  { label: "Đã hoàn tiền", value: "refunded" },
];

export default function PaymentStatusFilter({
  value,
  onChange,
  label = "Thanh toán",
}: PaymentStatusFilterProps) {
  return (
    <div className="relative w-full sm:w-auto">
      {/* Icon */}
      <div className="absolute inset-y-0 left-3 flex items-center text-gray-500 pointer-events-none">
        <i className="bx bx-credit-card text-xl" />
      </div>

      {/* Select */}
      <select
        className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary appearance-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {paymentStatusOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {/* Mũi tên */}
      <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}
