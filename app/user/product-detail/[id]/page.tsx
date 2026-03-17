'use client';

import { use, useEffect, useState } from 'react';
import Image from 'next/image';
import { Star, Truck, RotateCcw, HeadphonesIcon, X } from 'lucide-react';
import '@/public/styles/product-detail.css';
import { useCartStore } from '@/store/cartStore';
import '@/public/styles/cart.css';
import { useRouter } from 'next/navigation';
import Header from '@/components/header/Header';
import { useSession } from "next-auth/react";
import Footer from '@/components/footer/footer';
import { ShoppingBasket, Zap } from "lucide-react";
import QuantityInput from '@/user/components/shared/QuantityInput';
import RelatedProducts from '@/user/components/product/RelatedProducts';
import Link from 'next/link';
import ChatBox from '@/components/chat-box/ChatBox';
import MaxWidthWrapper from '@/components/maxWidthWrapper';
import { Roboto } from "next/font/google";
import Swal from "sweetalert2";

const roboto = Roboto({ subsets: ["latin"], weight: ["500"] });

interface Product {
  _id: string;
  name: string;
  price: number;
  sale: number;
  images: string[];
  variants: Variant[];
 
  id_category?: {
    _id: string;
    typeId?: {
      _id: string;
      name: string;
    };
  };
  description: string; 
}


interface Variant {
  _id: string;
  color: string;
  size: string;
  quantity: number;
  name?: string;
  stock_quantity: number;

}

interface CartItem {
  id?: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  sale: number;
  quantity: number;
  color: string;
  size: string;
  hex: string;
  stock_quantity: number;
}

interface ColorOption {
  _id?: string;
  name: string;
  hex: string;
  categoryType: string;
  isActive: boolean;
}


const ProductDetail = ({ params }: { params: Promise<{ id: string }> }) => {
   const { id } = use(params);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [colorOptions, setColorOptions] = useState<ColorOption[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [mounted, setMounted] = useState(false);
  const [sizes, setSizes] = useState<string[]>([]); 
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const addToCart = useCartStore((state) => state.addToCart);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [filter, setFilter] = useState<number | 'all'>('all');
  const [ratingStats, setRatingStats] = useState({
    average: 0,
    total: 0,
    breakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  });

  // const [filter, setFilter] = useState<string | number>(""); 
const [showBreakdown, setShowBreakdown] = useState(false);



  const router = useRouter();


  const { data: session } = useSession();


useEffect(() => {
  setMounted(true);
}, []);

useEffect(() => {
  const fetchProductAndColors = async () => {
    try {
      const res = await fetch(`/api/product/${id}`);
      const productData = await res.json();
      setProduct(productData);

     // 👉 Thứ tự chuẩn cho size
      const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL"];

      // Ép kiểu cho Set để TS biết đây là string
      const sizes = Array.from(
        new Set<string>(productData.variants.map((v: Variant) => v.size))
      ).sort((a, b) => sizeOrder.indexOf(a) - sizeOrder.indexOf(b));

      setSizes(sizes);


      const typeName = productData?.id_category?.typeId?.name;
      if (!typeName) return;

      const colorRes = await fetch("/api/color-option");
      const colorData = await colorRes.json();

      const matchedColorOption = colorData.find(
        (item: any) =>
          item.categoryType.toLowerCase() === typeName.toLowerCase() &&
          item.isActive
      );

      if (matchedColorOption) {
        const productColorNames = Array.from(
          new Set(productData.variants.map((v: any) => v.color))
        );

        const filteredColors = matchedColorOption.values.filter((colorItem: any) =>
          productColorNames.includes(colorItem.name)
        );

        setColorOptions(filteredColors);
      } else {
        setColorOptions([]);
      }
    } catch (err) {
      console.error("Lỗi khi lấy dữ liệu:", err);
    }
  };

  fetchProductAndColors();
}, [id]);



useEffect(() => {
  if (!id) return;

  const loadComments = async () => {
    try {
      const res = await fetch(`/api/comment/product/${id}`);
      if (!res.ok) throw new Error('Failed to load comments');
      const data = await res.json();
      const list = data.data || [];

      // tính thống kê
      let sum = 0;
      const breakdown = {1:0,2:0,3:0,4:0,5:0};
      list.forEach((c: any) => {
        const r = Math.min(Math.max(c.rating || 5, 1), 5) as 1|2|3|4|5;
        sum += r;
        breakdown[r] += 1;
      });
      const avg = list.length ? sum / list.length : 0;

      setComments(list);
      setRatingStats({ average: avg, total: list.length, breakdown });
    } catch (err) {
      console.error(err);
      setComments([]);
      setRatingStats({ average: 0, total: 0, breakdown: {1:0,2:0,3:0,4:0,5:0} });
    }
  };

  loadComments();
}, [id]);

// giả sử comments là toàn bộ danh sách đánh giá
const filteredComments = comments.filter((c: any) => {
  if (filter === "all") return true;
  return c.rating === filter; // lọc theo số sao
});

// ================== Thêm giỏ hàng ==================
const handleAddToCart = () => {
  if (!product) {
    Swal.fire({
      icon: "error",
      title: "Không tìm thấy sản phẩm",
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end",
    });
    return;
  }

  if (!selectedSize || selectedColor === null) {
    Swal.fire({
      icon: "warning",
      title: "Vui lòng chọn màu và size",
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end",
    });
    return;
  }

  if (quantity <= 0) {
    Swal.fire({
      icon: "warning",
      title: "Số lượng phải lớn hơn 0",
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end",
    });
    return;
  }

  const selectedColorObj = colorOptions[selectedColor];
  const variant = product.variants?.find(
    (v) => v.size === selectedSize && v.color === selectedColorObj?.name
  );

  if (!variant) {
    Swal.fire({
      icon: "error",
      title: "Không tìm thấy biến thể phù hợp",
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end",
    });
    return;
  }

  if (variant.stock_quantity === 0) {
    Swal.fire({
      icon: "info",
      title: "Sản phẩm này đã hết hàng",
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end",
    });
    return;
  }

  if (quantity > variant.stock_quantity) {
    Swal.fire({
      icon: "info",
      title: `Chỉ còn lại ${variant.stock_quantity} sản phẩm trong kho`,
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end",
    });
    return;
  }

  if (!product?.price || product.price <= 0) {
    Swal.fire({
      icon: "error",
      title: "Sản phẩm chưa có giá hợp lệ",
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end",
    });
    return;
  }

  addToCart({
    id: variant._id,
    productId: variant._id,
    name: product?.name || "",
    image: product?.images?.[0] || "",
    price: product?.price || 0,
    sale: product?.sale || 0,
    quantity,
    color: selectedColorObj?.name || "",
    size: selectedSize,
    hex: selectedColorObj?.hex || "",
    stock_quantity: variant.stock_quantity,
  });

  setQuantity(1);

  Swal.fire({
    icon: "success",
    title: "Đã thêm vào giỏ hàng!",
    timer: 1500,
    showConfirmButton: false,
    toast: true,
    position: "top-end",
  });
};


  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const stars = [];

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<Star key={i} className="star-filled" size={16} />);
      } else if (i === fullStars && hasHalfStar) {
        stars.push(<Star key={i} className="star-half" size={16} />);
      } else {
        stars.push(<Star key={i} className="star-empty" size={16} />);
      }
    }
    return stars;
  };

  // xác định variant đã chọn
const selectedColorObj =
selectedColor !== null ? colorOptions[selectedColor] : null;

const variant = product?.variants?.find(
(v) =>
  v.size === selectedSize &&
  v.color === selectedColorObj?.name
);


useEffect(() => {
  if (!product?.id_category?._id) return;

  const fetchRelatedProducts = async () => {
    try {
      const res = await fetch(`/api/product/category/${product?.id_category?._id}`);
      const data = await res.json();

      const filtered = data.filter((p: Product) => p._id !== product._id);

      setRelatedProducts(filtered);
    } catch (error) {
      console.error("Lỗi khi fetch sản phẩm liên quan:", error);
    }
  };

  fetchRelatedProducts();
}, [product]);


// ================== Mua ngay ==================
const handleBuyNow = () => {
  if (!session) {
    Swal.fire({
      icon: "warning",
      title: "Vui lòng đăng nhập để tiếp tục mua hàng",
      confirmButtonText: "Đăng nhập",
      confirmButtonColor: "#960130",
    }).then(() => {
      router.push("/user/login");
    });
    return;
  }

  if (!product) {
    Swal.fire({
      icon: "error",
      title: "Không tìm thấy sản phẩm",
      confirmButtonText: "OK",
      confirmButtonColor: "#960130",
    });
    return;
  }

  if (!selectedSize || selectedColor === null) {
    Swal.fire({
      icon: "warning",
      title: "Vui lòng chọn màu và size",
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end",
    });
    return;
  }

  if (quantity <= 0) {
    Swal.fire({
      icon: "warning",
      title: "Số lượng phải lớn hơn 0",
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end",
    });
    return;
  }

  const selectedColorObj = colorOptions[selectedColor];
  const variant = product.variants?.find(
    (v) => v.size === selectedSize && v.color === selectedColorObj?.name
  );

  if (!variant) {
    Swal.fire({
      icon: "error",
      title: "Không tìm thấy biến thể phù hợp",
      confirmButtonText: "OK",
      confirmButtonColor: "#960130",
    });
    return;
  }

  if (variant.stock_quantity === 0) {
    Swal.fire({
      icon: "info",
      title: "Sản phẩm này đã hết hàng",
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end",
    });
    return;
  }

  if (quantity > variant.stock_quantity) {
    Swal.fire({
      icon: "info",
      title: `Chỉ còn lại ${variant.stock_quantity} sản phẩm trong kho`,
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end",
    });
    return;
  }

  if (!product?.price || product.price <= 0) {
    Swal.fire({
      icon: "error",
      title: "Sản phẩm chưa có giá hợp lệ",
      confirmButtonText: "OK",
      confirmButtonColor: "#960130",
    });
    return;
  }

  const order = {
    items: [
      {
        id: variant._id,
        productId: variant._id,
        name: product?.name || "",
        image: product?.images?.[0] || "",
        price: product?.price || 0,
        sale: product?.sale || 0,
        quantity,
        color: selectedColorObj?.name || "",
        size: selectedSize,
        hex: selectedColorObj?.hex || "",
        stock_quantity: variant.stock_quantity,
      },
    ],
  };

  localStorage.setItem("buyNowOrder", JSON.stringify(order));

  // ✅ Hiển thị thông báo thành công trước khi chuyển trang
  Swal.fire({
    icon: "success",
    title: "Đang chuyển đến trang thanh toán...",
    timer: 1500,
    showConfirmButton: false,
    willClose: () => {
      router.push("/user/pay");
    },
  });
};


    return (
      <>
    <Header/>
   
    <div className="max-w-[1280px] mx-auto p-5 font-sans">

    <nav className="text-sm text-gray-500 mb-5">
    <Link href="/" className="hover:underline">Trang chủ</Link>
    <span className="mx-2">/</span>
    {product && <span className="text-[#960130] font-medium">{product.name}</span>}
    </nav>

  <div className="flex flex-col md:flex-row gap-10">
    {/* Product Images */}
    <div className="flex gap-4">
      <div className="flex flex-col gap-3 ">
        {product?.images?.map((img, index) => (
          <div
            key={index}
            className={`cursor-pointer border-2 rounded-md overflow-hidden ${
              selectedImage === index
                ? "border-[#910933]"
                : "border-transparent"
            }`}
            onClick={() => setSelectedImage(index)}
          >
            <Image
              src={img}
              alt={`Ảnh sản phẩm ${index + 1}`}
              width={80}
              height={100}
              className="object-cover"
            />
          </div>
        ))}
      </div>

    <div className="relative w-full h-[630px] flex items-center justify-center rounded-lg bg-white mt-8">
  <Image
    src={product?.images?.[selectedImage] || "/no-image.jpg"}
    alt="Ảnh chính"
    width={500}
    height={700}
    className="object-contain p-2 rounded-[12px]"
  />
</div>

    </div>

    {/* Product Info */}
    {product && (
      <div className="flex-1">
        <h1 className="text-2xl font-bold mb-2">{product.name}</h1>
        <div className="text-gray-500 text-sm mb-3">
          Đã bán được: 996 sản phẩm
        </div>

        {/* Price */}
        <div className="flex items-center gap-3 mb-5">
        <span className="text-2xl font-bold text-[#910933]">
        {(product.price * (1 - product.sale / 100))
          .toLocaleString("vi-VN")} VNĐ
      </span>
      {product.sale > 0 && (
        <span className="text-gray-400 line-through">
          {product.price.toLocaleString("vi-VN")} VNĐ
        </span>
      )}
        </div>


{/* Description */}
<div className="mb-5">
  <h3 className="font-semibold text-lg mb-2">Mô tả:</h3>
  
  <div
    className={`text-[#666666] text-sm leading-relaxed transition-all duration-300 ${
      showFullDescription ? "" : "line-clamp-4"
    }`}
    dangerouslySetInnerHTML={{ __html: product.description }}
  />

  {/* Nút xem thêm */}
  {product.description && (
  <button
    onClick={() => setShowFullDescription(!showFullDescription)}
    className="flex items-center gap-1 mt-3 text-gray-700 font-medium text-sm hover:text-[#960130] hover:underline transition-all"
  >
    {showFullDescription ? (
      <>
        Thu gọn
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4 inline-block"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 15l7-7 7 7"
          />
        </svg>
      </>
    ) : (
      <>
        Xem đầy đủ
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4 inline-block"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </>
    )}
  </button>
)}

</div>


        {/* Color Selection */}
        {mounted && colorOptions.length > 0 && (
          <div className="mb-5">
            <label className="block mb-2 font-medium">Màu sắc:</label>
            <div className="flex gap-3">
              {colorOptions.map((color, index) => {
                if (!color?.hex) return null;
                const isSelected = selectedColor === index;
                const colorName = color.name;
                const isOutOfStock = !product.variants.some(
                  (v) => v.color === colorName && v.stock_quantity > 0
                );

                return (
                  <div
                    key={color._id || index}
                    className={`w-8 h-8 rounded-full border-2 relative transition-all duration-150 
                      ${
                        isOutOfStock
                          ? "cursor-not-allowed opacity-50 grayscale"
                          : "cursor-pointer"
                      } 
                      ${
                        isSelected && !isOutOfStock
                          ? "border-[#910933] ring-2 ring-offset-2 ring-[#910933] shadow-md scale-110"
                          : "border-gray-300"
                      }`}
                    onClick={() => !isOutOfStock && setSelectedColor(index)}
                    title={color.name}
                  >
                    <div
                      className="w-full h-full rounded-full"
                      style={{ backgroundColor: color.hex }}
                    ></div>
                    {isOutOfStock && (
                      <div className="absolute w-[2px] h-full bg-red-600 rotate-45 top-0 left-1/2 -translate-x-1/2"></div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Size Selection */}
        <div className="mt-4 mb-5">
          <label className="block mb-2 font-semibold text-lg">Size:</label>
          <div className="flex flex-wrap gap-3 items-center">
            {sizes.map((size) => {
              const selectedColorName = colorOptions[selectedColor]?.name;
              const variantForSize = product?.variants?.find(
                (v) => v.size === size && v.color === selectedColorName
              );
              const isOutOfStock =
                !variantForSize || variantForSize.quantity <= 0;
              const isSelected = selectedSize === size;

              return (
                <button
                  key={size}
                  onClick={() => !isOutOfStock && setSelectedSize(size)}
                  disabled={isOutOfStock}
                  className={`relative min-w-[48px] px-4 py-2 rounded-xl font-semibold border-2 text-sm transition-all duration-200
                    ${
                      isOutOfStock
                        ? "bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed opacity-50"
                        : isSelected
                        ? "border-[#910933] ring-2 ring-[#910933] text-[#910933] font-bold shadow-md scale-110"
                        : "bg-white text-black border-gray-400 hover:text-[#910933] hover:border-[#910933] hover:scale-105"
                    }`}
                >
                  {size}
                  {isOutOfStock && (
                    <span className="absolute w-[2px] h-full bg-red-600 rotate-45 top-0 left-1/2 -translate-x-1/2"></span>
                  )}
                </button>
              );
            })}

            <button
              className="underline text-[#666666] hover:text-[#B3123D] ml-4"
              onClick={() => setShowSizeGuide(true)}
            >
              📏 Hướng dẫn chọn size
            </button>
          </div>
        </div>

     
      {/* Quantity */}
      <div className="mb-5">
        <label className="block mb-2 font-medium">Số lượng:</label>
        <div className="flex items-center gap-3">
          <QuantityInput
            quantity={quantity}
            stock_quantity={variant?.stock_quantity || 1}
            onQuantityChange={setQuantity}
          />
          {variant && (
            <span className="text-gray-600 text-sm ml-3">
              Còn lại: {variant.stock_quantity} sản phẩm
            </span>
          )}
        </div>
      </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-6">
          {/* Add to cart */}
          <button
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-white border border-[#960130] text-[#960130] rounded-lg hover:bg-[#960130] hover:text-white transition font-medium"
            onClick={handleAddToCart}
          >
          <ShoppingBasket size={24} /> 
            Thêm vào giỏ hàng
          </button>

          {/* Buy now */}
          <button
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#960130] text-white rounded-lg border border-[#960130] hover:bg-white hover:text-[#960130] transition font-medium"
            onClick={handleBuyNow}
          >
            <Zap size={24} />
            Mua ngay
          </button>
        </div>

{/* Service Info */}
<div className="bg-white shadow-md rounded-xl mt-8 font-roboto">
  <div className="grid grid-cols-1 md:grid-cols-3 text-center">
    {/* Item */}
    <div className="flex flex-col items-center p-4">
      <Truck className="w-12 h-12 text-[#960130] mb-4" />
      <h4 className="font-regular text-[14px] uppercase tracking-wide">
        FREE SHIP
      </h4>
      <p className="text-[12px] text-gray-500 mt-1">
        Áp dụng cho đơn hàng từ 299.000VNĐ
      </p>
    </div>

    {/* Item */}
    <div className="flex flex-col items-center p-4">
      <RotateCcw className="w-12 h-12 text-[#960130] mb-4" />
      <h4 className="font-regular text-[14px] uppercase tracking-wide">
        HOÀN TIỀN 100%
      </h4>
      <p className="text-[12px] text-gray-500 mt-1">
        Đổi trả miễn phí nếu sản phẩm lỗi hoặc hư hỏng
      </p>
    </div>

    {/* Item */}
    <div className="flex flex-col items-center p-4">
      <HeadphonesIcon className="w-12 h-12 text-[#960130] mb-4" />
      <h4 className="font-regular text-[14px] uppercase tracking-wide">
        HỖ TRỢ 24/7
      </h4>
      <p className="text-[12px] text-gray-500 mt-1">
        Luôn sẵn sàng lắng nghe & hỗ trợ mọi thắc mắc
      </p>
    </div>
  </div>
</div>

        </div>
     
    )}
  </div>
      </div>


      <MaxWidthWrapper>
        <div className="reviews-section mt-6 bg-gray-100 py-6 px-4 rounded-lg mx-auto">
        <h2 className={`${roboto.className} text-[28px] sm:text-[36px] font-medium text-[#960130] text-center mb-6`}
          >
            Đánh giá sản phẩm
          </h2>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Cột trái */}
        <div className="md:col-span-3 rounded p-4 -mt-4">
          <div className="text-center mb-4 border-2 border-[#960130] p-4">
            <div className="text-3xl font-bold">
              {ratingStats.average.toFixed(1)}/5
            </div>
            <div className="text-gray-500">({ratingStats.total} đánh giá)</div>
            <div className="flex justify-center text-yellow-500 my-2 text-[40px]">
              {renderStars(ratingStats.average)}
            </div>
          </div>
<div className="space-y-2 flex flex-col items-end">
  {/* Button "Tất cả" */}
  <button
    className={`inline-flex justify-end border p-2 rounded ${
      filter === "all"
        ? "bg-[#960130] text-white border-[#960130]"
        : "bg-white text-[#960130] border-[#960130]"
    }`}
    onClick={() => {
      setFilter("all");
      setShowBreakdown(prev => !prev);
    }}
  >
    <span>Tất cả ({ratingStats.total} đánh giá)</span>
  </button>

  {/* Breakdown: chỉ render khi showBreakdown = true */}
  {showBreakdown &&
    [5, 4, 3, 2, 1].map((star) => {
      const count = ratingStats.breakdown[star as 1 | 2 | 3 | 4 | 5] || 0;
      return (
        <button
          key={star}
          className={`inline-flex justify-end border p-2 rounded ${
            filter === star
              ? "bg-[#960130] text-white border-[#960130]"
              : "bg-white text-[#960130] border-[#960130]"
          }`}
          onClick={() => setFilter(star)}
        >
          <span>
            {star} sao ({count})
          </span>
        </button>
      );
    })}
</div>
        </div>

  {/* Cột phải */}
<div className="md:col-span-9 rounded p-4 border border-gray-200 shadow-sm bg-white">
  <h3 className="font-semibold mb-4 text-lg text-gray-800">
    Đánh giá từ người mua
  </h3>

  <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2">
  {filteredComments.length > 0 ? (
    filteredComments.map((c: any) => (
      <div
        key={c._id}
        className="border-b border-gray-100 pb-5 last:border-0"
      >
        <div className="flex items-start gap-3">
          {/* Nội dung bên phải */}
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div>
              <p className="font-medium text-gray-800">
                  {c.userId?.fullName || c.userId?.username || "Người dùng"}
                </p>
                <div className="flex items-center text-yellow-500 text-sm">
                  {renderStars(c.rating)}
                </div>
              </div>
              <span className="text-xs text-gray-400">
                {new Date(c.createdAt).toLocaleDateString("vi-VN")}
              </span>
            </div>

            {/* Nội dung comment */}
            <p className="text-gray-700 mt-2">{c.content}</p>

            {/* Hình ảnh */}
            {c.images?.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-3">
                {c.images.map((img: string, idx: number) => (
                  <div key={idx} className="relative w-full aspect-square">
                    <Image
                      src={img}
                      alt="Review"
                      fill
                      className="rounded-md border object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    ))
  ) : (
    <p className="text-center text-gray-500">Không có đánh giá nào.</p>
  )}
</div>
</div>


      </div>
    </div>
    </MaxWidthWrapper>


      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div className="modal-overlay" onClick={() => setShowSizeGuide(false)}>
          <div className="modal-content size-guide-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Hướng dẫn chọn size</h2>
              <button className="close-btn" onClick={() => setShowSizeGuide(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="size-guide-image">
                {/* Placeholder for size guide image - user will replace this */}
              <div className="relative w-full max-w-[1000px] h-[400px] mx-auto">
                <Image 
                  src="/images/size.jpg" 
                  alt="Size Guide"
                  fill
                  className="object-contain"
                />
              </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <RelatedProducts />
      <Footer/>
      <ChatBox />
  </>
  );
};

export default ProductDetail;