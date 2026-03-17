"use client";
import clsx from "clsx";
import { useEffect, useState } from "react";

const cardColors = [
  "from-[#F1F2F6] to-[#DDE0E7]",
  "from-[#F5F0E1] to-[#E2D9C5]",
  "from-[#F0EBF4] to-[#D5CFE1]",
  "from-[#EAF4F4] to-[#CBD8D8]",
  "from-[#FDEDEC] to-[#FADBD8]", // màu thêm cho box doanh thu
];

export default function StatsCards() {
  const [voucherCount, setVoucherCount] = useState<number | null>(null);
  const [totalStock, setTotalStock] = useState<number | null>(null);
  const [orderStats, setOrderStats] = useState<{ total: number; delivered: number } | null>(null);
  const [codHold, setCodHold] = useState<number | null>(null);
  const [totalRevenue, setTotalRevenue] = useState<number | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch("/api/order");
        const data = await res.json();

        const total = data.length;
        const deliveredOrders = data.filter((o: any) => o.status === "delivered");
        const delivered = deliveredOrders.length;

        // ✅ tính doanh thu bằng order.total
        const revenue = deliveredOrders.reduce(
          (sum: number, o: any) => sum + (o.total || 0),
          0
        );

        setOrderStats({ total, delivered });
        setTotalRevenue(revenue);
      } catch (error) {
        console.error("Lỗi fetch order:", error);
        setOrderStats({ total: 0, delivered: 0 });
        setTotalRevenue(0);
      }
    };

    const fetchVoucher = async () => {
      try {
        const res = await fetch("/api/voucher");
        const data = await res.json();
        const activeVouchers = data.filter((v: any) => v.status === "active");
        setVoucherCount(activeVouchers.length);
      } catch (error) {
        console.error("Lỗi fetch voucher:", error);
        setVoucherCount(0);
      }
    };

    const fetchStock = async () => {
      try {
        const res = await fetch("/api/variant");
        const data = await res.json();
        const total = data.reduce((sum: number, v: any) => sum + (v.stock_quantity || 0), 0);
        setTotalStock(total);
      } catch (error) {
        console.error("Lỗi fetch stock:", error);
        setTotalStock(0);
      }
    };

    fetchOrders();
    fetchVoucher();
    fetchStock();
  }, []);

  useEffect(() => {
    const fetchCodHold = async () => {
      try {
        const res = await fetch("/api/ghtk/cod-hold");
        const data = await res.json();
        setCodHold(data.cod_hold || 0);
      } catch (error) {
        console.error("Lỗi fetch COD GHTK:", error);
        setCodHold(0);
      }
    };

    fetchCodHold();
    const interval = setInterval(fetchCodHold, 30000); // 30s fetch lại

    return () => clearInterval(interval);
  }, []);

  const stats = [
    {
      title: "Đơn đã giao/Tổng đơn",
      icon: "bx-cart",
      value: orderStats !== null ? `${orderStats.delivered} / ${orderStats.total}` : "Đang tải...",
    },
    {
      title: "Tồn kho",
      icon: "bx-package",
      value: totalStock !== null ? totalStock.toLocaleString("vi-VN") : "Đang tải...",
    },
    {
      title: "Voucher hoạt động",
      icon: "bx-gift",
      value: voucherCount !== null ? `${voucherCount} mã` : "Đang tải...",
    },
    {
      title: "Tiền thu hộ tạm giữ",
      icon: "bx-money",
      value:
        codHold !== null
          ? codHold.toLocaleString("vi-VN") + " VNĐ"
          : "Đang tải...",
    },
    {
      title: "Tổng doanh thu",
      icon: "bx-line-chart",
      value:
        totalRevenue !== null
          ? totalRevenue.toLocaleString("vi-VN") + " VNĐ"
          : "Đang tải...",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
      {stats.map((item, index) => (
        <div
          key={index}
          className={clsx(
            "p-6 rounded-2xl bg-gradient-to-br",
            cardColors[index % cardColors.length],
            "border border-gray-200 shadow-md hover:shadow-xl hover:scale-[1.02] transition-all duration-200 ease-in-out flex flex-col items-center text-center"
          )}
        >
          <div className="w-14 h-14 flex items-center justify-center bg-white/70 text-gray-700 rounded-full shadow-inner mb-3">
            <i className={`bx ${item.icon} text-2xl`} />
          </div>
          <span className="text-[14px] text-gray-600 mb-1">{item.title}</span>
          <span className="text-[18px] font-bold text-gray-800">{item.value}</span>
        </div>
      ))}
    </div>
  );
}
