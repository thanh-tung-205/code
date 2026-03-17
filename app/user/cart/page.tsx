'use client';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
// import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';
// import '@/public/styles/cart.css';
import { useCartStore } from '@/store/cartStore';
import { useRouter } from 'next/navigation'; 
import Header from '@/components/header/Header';
import Footer from '@/components/footer/footer';
import YouMayLike from '../components/product/YouMayLike';
import { X } from "lucide-react";
import QuantityInput from '../components/shared/QuantityInput';
import Swal from "sweetalert2";
function formatPrice(value: number) {
  return value.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
}

interface IProduct {
  _id: string;
  name: string;
  images: string[];
  price: number;
  sale: number;
  createdAt?: string;
}

interface ProductNew {
  id: string;
  name: string;
  price: string;
  originalPrice: string;
  image: string;
  hasDiscount: boolean;
}

interface Voucher {
  _id: string;
  code: string;
  description?: string;
  type: 'percent' | 'fixed';
  discount_percent?: number;
  discount_amount?: number;
  min_order_value?: number;
  max_discount_value?: number;
}


export default function CartPage() {
  const cartItems = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeFromCart);
  const [sliderProducts, setSliderProducts] = useState<ProductNew[]>([]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity * (1 - (item.sale || 0) / 100),
    0
  );

  const totalProducts = cartItems.reduce((total, item) => total + item.quantity, 0);


  const total = subtotal;

  const router = useRouter();
  const items = useCartStore((state) => state.items);

 const handleCheckoutClick = () => {
    const user = localStorage.getItem('user');
    if (!user) {
      router.push('/user/login');
      return;
    }

    if (items.length === 0) {
      alert('Giỏ hàng của bạn đang trống. Vui lòng thêm sản phẩm trước khi thanh toán.');
      return;
    }

    router.push('/user/pay');
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/product/new");
        const data: IProduct[] = await res.json();

        const mapped: ProductNew[] = data.slice(0, 12).map((p) => ({
          id: p._id,
          name: p.name,
          price: (p.price - p.sale).toLocaleString() + "VNĐ",
          originalPrice: p.sale > 0 ? p.price.toLocaleString() + "VNĐ" : "",
          image: p.images?.[0] || "/no-image.jpg",
          hasDiscount: p.sale > 0,
        }));

        setSliderProducts(mapped);
      } catch (error) {
        console.error("Lỗi fetch sản phẩm mới:", error);
      }
    };

    fetchProducts();
  }, []);


  useEffect(() => {
    const fetchVouchers = async () => {
      try {
       const res = await fetch(`/api/voucher/list`);
        const data = await res.json();
      setVouchers(data.vouchers || []);

      } catch (err) {
        console.error('Error fetching vouchers:', err);
      }
    };
    fetchVouchers();
  }, []);

  return (
    <>
    <Header/>
  
    <div className="shopping-cart font-roboto max-w-7xl mx-auto px-4 lg:px-6 py-8">
  {/* breadcrumb */}
  <nav className="text-sm text-gray-500 mb-5">
    <Link href="/" className="hover:underline">Trang chủ</Link>
    <span className="mx-2">/</span>
    <span className="text-[#960130] font-medium">Giỏ hàng</span>
  </nav>

  <div className="cart-content grid grid-cols-1 lg:grid-cols-12 gap-8">
 {/* LEFT - items */}
<div className="cart-items lg:col-span-8">
  <h2 className="text-lg font-medium mb-4">
    Giỏ hàng của bạn hiện có:{" "}
    <span className="text-[#960130] font-semibold">{totalProducts} sản phẩm</span>
  </h2>

  {cartItems.length === 0 ? (
    <div className="text-center py-10 border border-gray-200 rounded-lg bg-gray-50">
      <p className="text-gray-600 mb-4">🛒 Hiện tại không có sản phẩm nào trong giỏ hàng.</p>
      <Link
        href="/"
        className="inline-block bg-[#960130] hover:bg-[#B3123D] text-white px-6 py-3 rounded-md font-medium transition"
      >
        Tiếp tục mua sắm
      </Link>
    </div>
  ) : (
    <div className="cart-table border border-gray-200 rounded-lg overflow-hidden">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-gray-100 text-gray-600 font-medium border-b border-gray-200">
            <th className="text-left px-4 py-3 w-1/2">Sản phẩm</th>
            <th className="text-center px-4 py-3 w-1/6">Số lượng</th>
            <th className="text-right px-4 py-3 w-1/6">Giá</th>
            <th className="text-right px-4 py-3 w-1/6">Thành tiền</th>
          </tr>
        </thead>
        <tbody>
          {cartItems.map((item) => (
            <tr
              key={item.id}
              className="border-t border-gray-200 hover:bg-gray-50 transition-colors"
            >
          {/* cột sản phẩm */}
          <td className="px-4 py-5">
            <div className="flex items-start gap-4">
              <div className="relative w-20 h-20 flex-shrink-0">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover rounded-md border border-gray-200"
                />
                {/* Nút xoá */}
                <button
                  className="absolute -top-2 -right-2 bg-white border rounded-full w-5 h-5 flex items-center justify-center text-[12px] hover:bg-red-50 shadow"
                  onClick={() => {
                    Swal.fire({
                      title: "Bạn có chắc chắn?",
                      text: "Sản phẩm sẽ bị xoá khỏi giỏ hàng!",
                      icon: "warning",
                      showCancelButton: true,
                      confirmButtonColor: "#960130",
                      cancelButtonColor: "#6b7280",
                      confirmButtonText: "Xoá",
                      cancelButtonText: "Huỷ"
                    }).then((result) => {
                      if (result.isConfirmed) {
                        removeItem(item.productId);
                        Swal.fire({
                          icon: "success",
                          title: "Đã xoá!",
                          text: "Sản phẩm đã được xoá khỏi giỏ hàng.",
                          timer: 1500,
                          showConfirmButton: false
                        });
                      }
                    });
                  }}
                >
                  <X size={14} strokeWidth={2.5} />
                </button>
              </div>

              <div className="flex flex-col">
                <h3 className="text-gray-800 text-sm font-medium whitespace-normal break-words line-clamp-2">
                  {item.name}
                </h3>
                <p className="text-sm text-gray-600 flex items-center gap-1">
                  <span className="text-[12px] text-gray-500">Màu sắc:</span>
                  <span
                    className="w-5 h-5 inline-block rounded-full border border-gray-300"
                    style={{ backgroundColor: item.hex }}
                  ></span>
                  {/* <span className="font-semibold text-gray-800">{item.color}</span> */}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="text-[12px] text-gray-500">Size:</span>{" "}
                  <span className="text-[16px] text-[#960130]">{item.size}</span>
                </p>
              </div>
            </div>
          </td>

          {/* cột số lượng */}
          <td className="text-center px-4 py-5">
            <QuantityInput
              quantity={item.quantity}
              stock_quantity={item.stock_quantity}
              onQuantityChange={(newQty) => updateQuantity(item.productId, newQty)}
            />
          </td>

          {/* cột giá */}
          <td className="text-right px-4 py-5 font-medium">
            {formatPrice(item.price * (1 - (item.sale || 0) / 100))}
          </td>

          {/* cột thành tiền */}
          <td className="text-right px-4 py-5 font-semibold text-[#960130]">
            {formatPrice(item.price * item.quantity * (1 - (item.sale || 0) / 100))}
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
)}
</div>


    {/* RIGHT - summary */}
    <div className="order-summary lg:col-span-4">
      <div className="summary-card border border-gray-200 rounded-lg p-6 shadow-sm bg-white">
        <h3 className="text-lg font-semibold mb-4">Tóm tắt đơn hàng</h3>

        <div className="summary-row flex justify-between text-sm mb-2">
          <span>Tổng sản phẩm:</span>
          <span>{totalProducts}</span>
        </div>
        <div className="summary-row flex justify-between text-sm mb-2">
          <span>Tạm tính:</span>
          <span>{formatPrice(subtotal)}</span>
        </div>

        <div className="summary-row flex justify-between font-semibold text-base border-t pt-3">
          <span>Tổng cộng</span>
          <span className="text-[#960130]">{formatPrice(total)}</span>
        </div>

        <button
          className="checkout-btn mt-6 w-full bg-[#960130] hover:bg-[#B3123D] text-white py-3 rounded-md font-medium transition"
          onClick={handleCheckoutClick}
        >
          Tiến hành đặt hàng
        </button>
      </div>
    </div>
  </div>

  {/* sản phẩm gợi ý */}
  <YouMayLike />
</div>


    <Footer/>
    </>
  );
}
