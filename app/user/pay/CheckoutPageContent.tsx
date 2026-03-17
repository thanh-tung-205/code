'use client';

import React, { useEffect, useMemo, useState } from 'react';

import MaxWidthWrapper from '@/components/shared/MaxWidthWrapper';
import Image from 'next/image';
import { useCartStore } from '@/store/cartStore';
import CheckoutForm from '../components/checkout/CheckoutForm';
import ShippingMethods from '../components/checkout/ShippingMethods';
import PaymentMethods from '../components/checkout/PaymentMethods';
import OrderSummary from '../components/checkout/OrderSummary';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import useClearBuyNowOrderOnLeave from '@/hooks/useClearBuyNowOrderOnLeave';
import { useSearchParams } from "next/navigation";
import Swal from 'sweetalert2';


interface Ward { name: string; mergedFrom: string[]; }
interface ProvinceData { province: string; wards: Ward[]; }

type Voucher = {
  _id: string;
  code: string;
  description?: string;
  type: 'percent' | 'amount';
  discount_percent?: number;
  discount_amount?: number;
  min_order_value?: number;
};

export default function CheckoutPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams(); // <-- lấy query từ url
  const cartItems = useCartStore((state) => state.items);
  useClearBuyNowOrderOnLeave();

  const [buyNowOrder, setBuyNowOrder] = useState<{ items: any[] } | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const order = localStorage.getItem('buyNowOrder');
      if (order) {
        try { setBuyNowOrder(JSON.parse(order)); } catch (e) { console.error('Lỗi parse buyNowOrder:', e); }
      }
    }
  }, []);

  // ==========================ĐOẠN MUA NGAY TỪ BOX CHAT=================================================== //
  useEffect(() => {
    const productId = searchParams.get("productId");
    const variantId = searchParams.get("variantId");
  
    if (!productId) return;
  
    const fetchProduct = async () => {
      try {
        const res = await fetch(`/api/product/${productId}?variantId=${variantId || ""}`);
        const data = await res.json();
  
        if (!data?.product) return;
  
        const selectedVariant = data.selectedVariant || null;
  
        const basePrice = selectedVariant ? selectedVariant.price : data.product.price;
        const salePercent = selectedVariant?.sale ?? data.product.sale ?? 0;
        const finalPrice = basePrice > 0 ? Math.floor(basePrice * (1 - salePercent / 100)) : 0;
  
        const orderItem = {
          productId: selectedVariant ? selectedVariant.id : data.product.id,
          name: data.product.name,
          image: data.product.image,
          price: finalPrice, 
          size: selectedVariant?.size || null,
          color: selectedVariant?.color || null,
          stock: selectedVariant?.stock || null,
          quantity: 1,
          sale: salePercent,
        };
  
        const newOrder = { items: [orderItem] };
        setBuyNowOrder(newOrder);
        localStorage.setItem("buyNowOrder", JSON.stringify(newOrder));
      } catch (err) {
        console.error("Lỗi khi fetch product cho Buy Now:", err);
      }
    };
  
    fetchProduct();
  }, [searchParams]);
  
  // ============================================================================= //

  const activeItems = useMemo(() => {
    return (buyNowOrder?.items?.length ? buyNowOrder.items : cartItems).map(item => ({
      ...item,
      // Nếu buyNowOrder lưu từ chatbox thì sẽ có variant
      size: item.size || item.variant?.size || null,
      color: item.color || item.variant?.color || null,
    }));
  }, [buyNowOrder, cartItems]);

  const totalPrice = useMemo(() => {
    return activeItems.reduce(
      (acc, item) => acc + item.quantity * item.price * (1 - (item.sale || 0) / 100),
      0
    );
  }, [activeItems]);

  const [data, setData] = useState<ProvinceData[]>([]);
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedWard, setSelectedWard] = useState('');
  const [shippingFee, setShippingFee] = useState<number | null>(null);
  const [shippingType, setShippingType] = useState<'road' | 'fly'>('road');

  const [shippingInfo, setShippingInfo] = useState({
    name: '',
    phone: '',
    address: '',
    note: '',
  });

  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);

  const [user, setUser] = useState<any>(null);
  const clearCart = useCartStore((state) => state.clearCart);


const finalTotal = useMemo(() => {
  const sub_total = activeItems.reduce(
    (acc, item) =>
      acc + item.price * item.quantity * (1 - (item.sale || 0) / 100),
    0
  );

  const discount = selectedVoucher
    ? selectedVoucher.type === "percent"
      ? Math.floor((sub_total * (selectedVoucher.discount_percent || 0)) / 100)
      : selectedVoucher.discount_amount || 0
    : 0;

  const shipping = shippingFee || 0;
  return sub_total + shipping - discount;
}, [activeItems, selectedVoucher, shippingFee]);



  const currentProvince = data.find((p) => p.province === selectedProvince);
  const wards = currentProvince?.wards || [];

  const [shippingFeeRoad, setShippingFeeRoad] = useState<number | null>(null);
  const [shippingFeeFly, setShippingFeeFly] = useState<number | null>(null);

  // Lấy user
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.phone?.startsWith('+84')) {
          parsedUser.phone = '0' + parsedUser.phone.slice(3);
        }
        setUser(parsedUser);
      } catch (err) {
        console.error('Lỗi khi parse user:', err);
      }
    }
  }, []);

  useEffect(() => {
    if (user) {
      setShippingInfo((prev) => ({
        ...prev,
        name: user.username || prev.name,
        phone: user.phone || prev.phone,
      }));
    }
  }, [user]);


  useEffect(() => {
  const fetchVouchers = async () => {
    try {
      const res = await fetch(`/api/voucher/pay?totalPrice=${totalPrice}`);
      const data = await res.json();
      setVouchers(data.vouchers || []); 
    } catch (error) {
      console.error("Error fetching vouchers:", error);
      setVouchers([]);
    }
  };

  if (totalPrice > 0) {
    fetchVouchers();
  }
}, [totalPrice]);

  useEffect(() => {
    fetch('https://vietnamlabs.com/api/vietnamprovince')
      .then((res) => res.json())
      .then((res) => setData(res.data))
      .catch((err) => console.error('Lỗi khi fetch tỉnh:', err));
  }, []);

  const calculateBothShippingFees = async () => {
    const fullAddress = `${shippingInfo.address}, ${selectedWard}, ${selectedProvince}`;

    const fetchFee = async (type: 'road' | 'fly') => {
      try {
        const res = await fetch('/api/calculate-shipping', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pick_province: 'TP. Hồ Chí Minh',
            pick_district: 'Quận 12',
            province: selectedProvince,
            district: 'Không rõ',
            address: fullAddress,
            weight: 1000,
            value: 500000,
            transport: type,
          }),
        });
        const data = await res.json();
        return data.success ? data.fee.fee : null;
      } catch (err) {
        console.error(`Lỗi khi tính phí ${type}:`, err);
        return null;
      }
    };

    const [roadFee, flyFee] = await Promise.all([fetchFee('road'), fetchFee('fly')]);
    setShippingFeeRoad(roadFee);
    setShippingFeeFly(flyFee);
    setShippingFee((shippingType === 'road' ? roadFee : flyFee) ?? null);
  };

  useEffect(() => {
    if (selectedProvince && selectedWard && shippingInfo.address) {
      calculateBothShippingFees();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProvince, selectedWard, shippingInfo.address, shippingType]);



  // ====== Submit đơn hàng (COD | VNPAY)
  // const handleSubmitOrder = async (method: "COD" | "VNPAY") => {
  //   const normalize = (s: string) => s?.trim()?.replace(/\s+/g, " ") || "";
  
  //   // Validate thông tin
  //   if (!normalize(shippingInfo.name)) {
  //     await Swal.fire({ icon: "warning", text: "Nhập họ tên" });
  //     return;
  //   }
  //   if (!normalize(shippingInfo.phone) || !/^0\d{9}$/.test(shippingInfo.phone)) {
  //     await Swal.fire({ icon: "warning", text: "SĐT không hợp lệ" });
  //     return;
  //   }
  //   if (!normalize(shippingInfo.address)) {
  //     await Swal.fire({ icon: "warning", text: "Nhập địa chỉ" });
  //     return;
  //   }
  //   if (!normalize(selectedProvince)) {
  //     await Swal.fire({ icon: "warning", text: "Chọn tỉnh" });
  //     return;
  //   }
  //   if (!normalize(selectedWard)) {
  //     await Swal.fire({ icon: "warning", text: "Chọn phường" });
  //     return;
  //   }
  
  //   const products = activeItems.map((item) => ({
  //     id_product_variant: item.productId,
  //     quantity: item.quantity,
  //     price: item.price * (1 - (item.sale || 0) / 100),
  //     color: item.color || item.variant?.color || null,
  //     hex: item.hex || item.variant?.hex || null,
  //     size: item.size || item.variant?.size || null,
  //   }));
  
  //   const fullAddress = `${normalize(shippingInfo.address)}, ${normalize(
  //     selectedWard
  //   )}, ${normalize(selectedProvince)}`;
  //   const userId = user?.id || user?._id?.toString();
  
  //     // Confirm trước khi submit
  //     const confirmResult = await Swal.fire({
  //       icon: "question",
  //       title: "Xác nhận đơn hàng?",
  //       html: `
  //         <p>Họ tên: ${shippingInfo.name}</p>
  //         <p>Điện thoại: ${shippingInfo.phone}</p>
  //         <p>Địa chỉ: ${fullAddress}</p>
  //         <p>Phương thức thanh toán: ${method}</p>
  //       `,
  //       showCancelButton: true,
  //       confirmButtonText: "Xác nhận",
  //       cancelButtonText: "Hủy",
  //     });
  //     if (!confirmResult.isConfirmed) return;
    
  //   try {
  //     const orderRes = await fetch("/api/order", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({
  //         id_user: userId,
  //         shipping_fee: shippingFee || 0,
  //         paymentMethod: method,
  //         shipping_type: shippingType,
  //         receiver_name: shippingInfo.name,
  //         receiver_phone: shippingInfo.phone,
  //         note: shippingInfo.note,
  //         address: fullAddress,
  //         products,
  //         amount: finalTotal,
  //         id_voucher: selectedVoucher?._id || null,
  //       }),
  //     });
  
  //     const orderResult = await orderRes.json();
  //     if (!orderResult?.success) {
  //       await Swal.fire({ icon: "error", text: "Tạo đơn hàng thất bại" });
  //       return;
  //     }
  
  //     const orderId = orderResult.order._id;
  
  //     if (method === "COD") {
  //       buyNowOrder ? localStorage.removeItem("buyNowOrder") : clearCart();
  //       router.push(`/payment/cod-return?status=success&orderId=${orderId}`);
  //       return;
  //     }
  
  //     // Thanh toán VNPAY
  //     const payRes = await fetch("/api/payment/vnpay", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  // body: JSON.stringify({ amount: finalTotal, orderId }),
  //     });
  //     const payData = await payRes.json();
  
  //     if (payData?.vnpUrl) {
  //       window.location.href = payData.vnpUrl;
  //     } else {
  //       await Swal.fire({ icon: "error", text: "Lỗi tạo link thanh toán VNPAY" });
  //     }
  //   } catch (err) {
  //     console.error(err);
  //     await Swal.fire({ icon: "error", text: "Đã có lỗi xảy ra" });
  //   }
  // };
  const handleSubmitOrder = async (method: "COD" | "VNPAY") => {
    const normalize = (s: string) => s?.trim()?.replace(/\s+/g, " ") || "";
  
    // Validate thông tin
    if (!normalize(shippingInfo.name)) {
      await Swal.fire({ icon: "warning", text: "Nhập họ tên" });
      return;
    }
    if (!normalize(shippingInfo.phone) || !/^0\d{9}$/.test(shippingInfo.phone)) {
      await Swal.fire({ icon: "warning", text: "SĐT không hợp lệ" });
      return;
    }
    if (!normalize(shippingInfo.address)) {
      await Swal.fire({ icon: "warning", text: "Nhập địa chỉ" });
      return;
    }
    if (!normalize(selectedProvince)) {
      await Swal.fire({ icon: "warning", text: "Chọn tỉnh" });
      return;
    }
    if (!normalize(selectedWard)) {
      await Swal.fire({ icon: "warning", text: "Chọn phường" });
      return;
    }
  
    const products = activeItems.map((item) => ({
      id_product_variant: item.productId,
      quantity: item.quantity,
      price: item.price * (1 - (item.sale || 0) / 100),
      color: item.color || item.variant?.color || null,
      hex: item.hex || item.variant?.hex || null,
      size: item.size || item.variant?.size || null,
    }));
  
    const fullAddress = `${normalize(shippingInfo.address)}, ${normalize(
      selectedWard
    )}, ${normalize(selectedProvince)}`;
    const userId = user?.id || user?._id?.toString();
  
  
  
    try {
      const orderRes = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id_user: userId,
          shipping_fee: shippingFee || 0,
          paymentMethod: method,
          shipping_type: shippingType,
          receiver_name: shippingInfo.name,
          receiver_phone: shippingInfo.phone,
          note: shippingInfo.note,
          address: fullAddress,
          products,
          amount: finalTotal,
          id_voucher: selectedVoucher?._id || null,
        }),
      });
  
      const orderResult = await orderRes.json();
      if (!orderResult?.success) {
        await Swal.fire({ icon: "error", text: "Tạo đơn hàng thất bại" });
        return;
      }
  
      const orderId = orderResult.order._id;
  
      if (method === "COD") {
        buyNowOrder ? localStorage.removeItem("buyNowOrder") : clearCart();
        router.push(`/payment/cod-return?status=success&orderId=${orderId}`);
        return;
      }
  
      // Thanh toán VNPAY
      const payRes = await fetch("/api/payment/vnpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: finalTotal, orderId }),
      });
      const payData = await payRes.json();
  
      if (payData?.vnpUrl) {
        window.location.href = payData.vnpUrl;
      } else {
        await Swal.fire({ icon: "error", text: "Lỗi tạo link thanh toán VNPAY" });
      }
    } catch (err) {
      console.error(err);
      await Swal.fire({ icon: "error", text: "Đã có lỗi xảy ra" });
    }
  };

  const isFreeShip = totalPrice >= 499000;

  return (
    <MaxWidthWrapper>
      <Link href="/" onClick={() => localStorage.removeItem("buyNowOrder")}>
        <div className="logo-pay mb-6">
          <Image
            src="/images/logo.png"
            alt="Aura Store"
            width={160}
            height={60}
            className="object-contain"
            priority
          />
        </div>
      </Link>
  
      {/* Bố cục 2 cột */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Cột trái - trắng */}
        <div className="bg-white">
        <nav className="text-sm text-gray-500 mb-5 flex items-center gap-2">
            <Link
              href="/"
              onClick={() => localStorage.removeItem("buyNowOrder")}
              className="hover:underline"
            >
              Trang chủ
            </Link>
  
            <span className="text-gray-400">/</span>
  
            <Link
              href="/user/cart"
              onClick={() => localStorage.removeItem("buyNowOrder")}
              className="hover:underline"
            >
              Giỏ hàng
            </Link>
  
            <span className="text-gray-400">/</span>
  
            <span className="text-[#960130] font-medium">
              Thông tin giao hàng
            </span>
          </nav>
  
          {/* Các block có khoảng cách */}
  <div className="space-y-6">
    {/* Form giao hàng */}
    <CheckoutForm
      shippingInfo={shippingInfo}
      setShippingInfo={setShippingInfo}
      selectedProvince={selectedProvince}
      setSelectedProvince={setSelectedProvince}
      selectedWard={selectedWard}
      setSelectedWard={setSelectedWard}
      provinces={data}
      wards={wards}
    />

    {/* Phương thức vận chuyển */}
    <ShippingMethods
      shippingType={shippingType}
      setShippingType={setShippingType}
      shippingFeeRoad={shippingFeeRoad}
      shippingFeeFly={shippingFeeFly}
      isFreeShip={isFreeShip}
    />

    {/* Phương thức thanh toán */}
    <PaymentMethods
      totalAmount={finalTotal}
      onSubmit={handleSubmitOrder}
    />
  </div>
        </div>
  
        {/* Cột phải - xám nhạt */}
        <div className="p-6">
          <OrderSummary
            shippingFee={shippingFee}
            shippingType={shippingType}
            totalPrice={totalPrice}
            items={activeItems}
            vouchers={vouchers}
            selectedVoucher={selectedVoucher}
            setSelectedVoucher={setSelectedVoucher}
          />
        </div>
      </div>
    </MaxWidthWrapper>
  );
  
}
