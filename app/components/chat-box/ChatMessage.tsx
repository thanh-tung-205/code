// "use client";
// import { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { useRouter } from "next/navigation";
// import Image from "next/image";
// import { useSession } from "next-auth/react"; // 👈 thêm

// interface Variant {
//   id: string;
//   size: string;
//   color: string;
//   stock: number;
//   price?: number;
//   sale?: number;
// }

// interface Product {
//   id: string;
//   name: string;
//   price: number;
//   image: string;
//   description: string;
//   sale?: number;
//   variants?: Variant[];
// }

// interface ChatMessageProps {
//   message: {
//     sender: "user" | "bot";
//     text: string;
//     product?: Product | null;
//     variant?: Variant | null;
//     variants?: Variant[];
//     otherProducts?: Product[];
//     quickReplies?: string[];
//   };
//   onNewMessage: (msg: any) => void;
// }

// export default function ChatMessage({ message, onNewMessage }: ChatMessageProps) {
//   const [showVariants, setShowVariants] = useState(false);
//   const router = useRouter();
//   const { data: session } = useSession(); // 👈 lấy session đăng nhập

//   const handleBuyNow = (product: Product, variant?: Variant) => {
//     if (!product) return;

//       // 🔑 Nếu chưa login → ép chuyển sang login kèm callbackUrl
//       if (!session) {
//         router.push(`/user/login?callbackUrl=${encodeURIComponent("/user/pay")}`);
//         return;
//       }

//     const basePrice = variant?.price ?? product.price;
//     const salePercent = variant?.sale ?? product.sale ?? 0;
//     const finalPrice = basePrice > 0 ? Math.floor(basePrice * (1 - salePercent / 100)) : 0;

//     const order = {
//       items: [
//         {
//           productId: variant?.id || product.id,
//           name: product.name,
//           price: finalPrice,
//           quantity: 1,
//           image: product.image,
//           size: variant?.size || null,
//           color: variant?.color || null,
//           sale: salePercent,
//         },
//       ],
//     };

//     localStorage.setItem("buyNowOrder", JSON.stringify(order));
//     router.push("/user/pay");
//   };

//   return (
//     <div
//       className={`mb-3 flex ${
//         message.sender === "user" ? "justify-end" : "justify-start"
//       }`}
//     >
//       <motion.div
//         initial={{ scale: 0.9, opacity: 0 }}
//         animate={{ scale: 1, opacity: 1 }}
//         transition={{ duration: 0.2 }}
//         className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-md ${
//           message.sender === "user"
//             ? "bg-[#960130] text-white rounded-br-none"
//             : "bg-gray-100 text-gray-800 rounded-bl-none"
//         }`}
//       >
//         <p className="leading-relaxed">{message.text}</p>

//         {/* Quick replies */}
//         {message.quickReplies?.length ? (
//           <div className="mt-3 flex flex-wrap gap-2">
//             {message.quickReplies.map((reply, idx) => (
//               <button
//                 key={idx}
//                 onClick={() =>
//                   onNewMessage({
//                     sender: "user",
//                     text: reply,
//                   })
//                 }
//                 className="px-3 py-1 rounded-full border border-[#960130] text-[#960130] text-xs font-medium hover:bg-[#960130] hover:text-white transition active:scale-95"
//               >
//                 {reply}
//               </button>
//             ))}
//           </div>
//         ) : null}

//         {/* Product card */}
//         {message.product && (
//           <div className="mt-3 rounded-2xl border bg-white shadow-md p-4 hover:shadow-lg transition">
//             <div className="relative overflow-hidden rounded-xl">
//               {/* Badge giảm giá */}
//               {((message.variant?.sale || message.product.sale) ?? 0) > 0 && (
//                 <span className="absolute top-2 left-2 bg-[#960130] text-white text-xs font-bold px-2 py-1 rounded-md shadow">
//                   -{message.variant?.sale || message.product.sale}%
//                 </span>
//               )}

//               <div className="relative w-full h-44">
//                 <Image
//                   src={message.product.image}
//                   alt={message.product.name}
//                   fill
//                   className="object-cover rounded-xl transform transition duration-300 hover:scale-105"
//                 />
//               </div>
//             </div>

//             <h4 className="mt-3 font-semibold text-gray-900 leading-snug">
//               {message.product.name}
//             </h4>

//             {/* Giá sản phẩm */}
//             {(message.variant?.price || message.product.price) > 0 && (
//               <div className="mt-1 flex items-center gap-2">
//                 <p className="text-base font-bold text-[#960130]">
//                   {(
//                     (message.variant?.price || message.product.price) *
//                     (1 - ((message.variant?.sale || message.product.sale || 0) / 100))
//                   ).toLocaleString("vi-VN")}
//                   VNĐ
//                 </p>

//                 {((message.variant?.sale || message.product.sale) ?? 0) > 0 && (
//                   <p className="text-sm text-gray-400 line-through">
//                     {(message.variant?.price || message.product.price).toLocaleString("vi-VN")} VNĐ
//                   </p>
//                 )}
//               </div>
//             )}

//             {/* Biến thể được chọn */}
//             {message.variant && (
//               <p className="text-xs text-gray-500 mt-1">
//                 Size: <b>{message.variant.size}</b> | Màu:{" "}
//                 <b>{message.variant.color}</b> | Còn:{" "}
//                 <b>{message.variant.stock}</b>
//               </p>
//             )}

//             {/* Action buttons */}
//             <div className="flex gap-2 mt-4">
//                   <button
//                 onClick={() =>
//                   handleBuyNow(message.product!, message.variant || undefined)
//                 }
//                 className="flex-[0.4] h-10 flex items-center justify-center bg-[#960130] text-white rounded-lg text-sm font-semibold shadow-md transition hover:bg-[#7a0127] hover:shadow-lg active:scale-95 whitespace-nowrap"
//               >
//                 Mua ngay
//               </button>

//               {message.variants?.length ? (
//                 <button
//                   onClick={() => setShowVariants(!showVariants)}
//                   className="flex-[0.6] h-10 flex items-center justify-center border-2 border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:border-[#960130] hover:text-[#960130] hover:bg-gray-50 transition active:scale-95 whitespace-nowrap"
//                 >
//                   {showVariants ? "Đóng" : "Chọn size/màu"}
//                 </button>
//               ) : null}
//             </div>

//             {/* Xem sản phẩm khác */}
//             {message.otherProducts?.length ? (
//               <button
//                 onClick={() => {
//                   const next = message.otherProducts![0];
//                   const rest = message.otherProducts!.slice(1);

//                   onNewMessage({
//                     sender: "bot",
//                     text: "Đây là sản phẩm khác bạn có thể tham khảo:",
//                     product: next,
//                     variants: next.variants,
//                     otherProducts: rest,
//                   });
//                 }}
//                 className="mt-3 w-full border-2 border-dashed border-gray-300 text-gray-600 rounded-lg text-sm py-2 hover:border-[#960130] hover:text-[#960130] transition active:scale-95"
//               >
//                 Xem sản phẩm khác
//               </button>
//             ) : null}

//             {/* Dropdown chọn biến thể */}
//             <AnimatePresence>
//               {showVariants && message.variants && (
//                 <motion.div
//                   initial={{ opacity: 0, height: 0 }}
//                   animate={{ opacity: 1, height: "auto" }}
//                   exit={{ opacity: 0, height: 0 }}
//                   transition={{ duration: 0.3 }}
//                   className="mt-3 overflow-hidden"
//                 >
//                   <div className="flex flex-wrap gap-2">
//                     {message.variants.map((v) => (
//                       <motion.button
//                         key={v.id}
//                         whileTap={{ scale: 0.95 }}
//                         onClick={() => {
//                           onNewMessage({
//                             sender: "bot",
//                             text: `Bạn đã chọn ${v.size} - ${v.color}`,
//                             product: message.product,
//                             variant: v,
//                             variants: message.variants,
//                             otherProducts: message.otherProducts,
//                             localOnly: true,
//                           });
//                           setShowVariants(false);
//                         }}
//                         className="border px-3 py-2 rounded-lg text-xs font-medium hover:bg-[#960130] hover:text-white transition"
//                       >
//                         {v.size} - {v.color} ({v.stock} sp)
//                       </motion.button>
//                     ))}
//                   </div>
//                 </motion.div>
//               )}
//             </AnimatePresence>
//           </div>
//         )}
//       </motion.div>
//     </div>
//   );
// }




"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useSession } from "next-auth/react";

interface Variant {
  id: string;
  size: string;
  color: string;
  stock: number;
  hex: string; 
  price?: number;
  sale?: number;
}

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
  sale?: number;
  variants?: Variant[];
}

interface ChatMessageProps {
  message: {
    sender: "user" | "bot";
    text: string;
    product?: Product | null;
    products?: Product[]; // 👈 thêm list nhiều sản phẩm
    variant?: Variant | null;
    variants?: Variant[];
    otherProducts?: Product[];
    quickReplies?: string[];
  };
  onNewMessage: (msg: any) => void;
}

export default function ChatMessage({ message, onNewMessage }: ChatMessageProps) {
  const [showVariants, setShowVariants] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();

  const handleBuyNow = (product: Product, variant?: Variant) => {
    if (!product) return;

    if (!session) {
      router.push(`/user/login?callbackUrl=${encodeURIComponent("/user/pay")}`);
      return;
    }

    const basePrice = variant?.price ?? product.price;
    const salePercent = variant?.sale ?? product.sale ?? 0;
    const finalPrice = basePrice > 0 ? Math.floor(basePrice * (1 - salePercent / 100)) : 0;

    const order = {
      items: [
        {
          productId: variant?.id || product.id,
          name: product.name,
          price: finalPrice,
          quantity: 1,
          image: product.image,
          size: variant?.size || null,
          color: variant?.color || null,
          hex: variant?.hex || "#000000",  
          sale: salePercent,
        },
      ],
    };

    localStorage.setItem("buyNowOrder", JSON.stringify(order));
    router.push("/user/pay");
  };

  return (
    <div
      className={`mb-3 flex ${
        message.sender === "user" ? "justify-end" : "justify-start"
      }`}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm shadow-md ${
          message.sender === "user"
            ? "bg-[#960130] text-white rounded-br-none"
            : "bg-gray-100 text-gray-800 rounded-bl-none"
        }`}
      >
        <p className="leading-relaxed">{message.text}</p>

        {/* Quick replies */}
        {message.quickReplies?.length ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {message.quickReplies.map((reply, idx) => (
              <button
                key={idx}
                onClick={() =>
                  onNewMessage({
                    sender: "user",
                    text: reply,
                  })
                }
                className="px-3 py-1 rounded-full border border-[#960130] text-[#960130] text-xs font-medium hover:bg-[#960130] hover:text-white transition active:scale-95"
              >
                {reply}
              </button>
            ))}
          </div>
        ) : null}

      {/* 🆕 Block hiển thị nhiều sản phẩm */}
      {message.products?.length ? (
        <div className="mt-3 grid grid-cols-1 gap-3">
          {message.products?.map((p) => (   // 👈 thêm ? ở đây
            <div
              key={p.id}
              className="rounded-xl border bg-white shadow-md p-3 hover:shadow-lg transition"
            >
              <div className="relative w-full h-40 rounded-lg overflow-hidden">
                <Image
                  src={p.image}
                  alt={p.name}
                  fill
                  className="object-cover"
                />
              </div>
              <h4 className="mt-2 font-semibold text-gray-900">{p.name}</h4>
              <p className="text-sm text-[#960130] font-bold">
                {p.price.toLocaleString("vi-VN")} VNĐ
              </p>

              <button
                onClick={() => handleBuyNow(p)}
                className="mt-2 w-full bg-[#960130] text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-[#7a0127] transition"
              >
                Mua ngay
              </button>
            </div>
          ))}
        </div>
      ) : null}


        {/* Product card (1 sản phẩm) */}
        {message.product && (
          <div className="mt-3 rounded-2xl border bg-white shadow-md p-4 hover:shadow-lg transition">
            <div className="relative overflow-hidden rounded-xl">
              {((message.variant?.sale || message.product.sale) ?? 0) > 0 && (
                <span className="absolute top-2 left-2 bg-[#960130] text-white text-xs font-bold px-2 py-1 rounded-md shadow">
                  -{message.variant?.sale || message.product.sale}%
                </span>
              )}
              <div className="relative w-full h-44">
                <Image
                  src={message.product.image}
                  alt={message.product.name}
                  fill
                  className="object-cover rounded-xl transform transition duration-300 hover:scale-105"
                />
              </div>
            </div>

            <h4 className="mt-3 font-semibold text-gray-900 leading-snug">
              {message.product.name}
            </h4>

            {(message.variant?.price || message.product.price) > 0 && (
              <div className="mt-1 flex items-center gap-2">
                <p className="text-base font-bold text-[#960130]">
                  {(
                    (message.variant?.price || message.product.price) *
                    (1 - ((message.variant?.sale || message.product.sale || 0) / 100))
                  ).toLocaleString("vi-VN")}
                  VNĐ
                </p>
                {((message.variant?.sale || message.product.sale) ?? 0) > 0 && (
                  <p className="text-sm text-gray-400 line-through">
                    {(message.variant?.price || message.product.price).toLocaleString("vi-VN")} VNĐ
                  </p>
                )}
              </div>
            )}

            {message.variant && (
              <p className="text-xs text-gray-500 mt-1">
                Size: <b>{message.variant.size}</b> | Màu:{" "}
                <b>{message.variant.color}</b> | Còn:{" "}
                <b>{message.variant.stock}</b>
              </p>
            )}

            <div className="flex gap-2 mt-4">
              <button
                onClick={() =>
                  handleBuyNow(message.product!, message.variant || undefined)
                }
                className="flex-[0.4] h-10 flex items-center justify-center bg-[#960130] text-white rounded-lg text-sm font-semibold shadow-md transition hover:bg-[#7a0127] hover:shadow-lg active:scale-95 whitespace-nowrap"
              >
                Mua ngay
              </button>

              {message.variants?.length ? (
                <button
                  onClick={() => setShowVariants(!showVariants)}
                  className="flex-[0.6] h-10 flex items-center justify-center border-2 border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:border-[#960130] hover:text-[#960130] hover:bg-gray-50 transition active:scale-95 whitespace-nowrap"
                >
                  {showVariants ? "Đóng" : "Chọn size/màu"}
                </button>
              ) : null}
            </div>

            {message.otherProducts?.length ? (
              <button
                onClick={() => {
                  const next = message.otherProducts![0];
                  const rest = message.otherProducts!.slice(1);

                  onNewMessage({
                    sender: "bot",
                    text: "Đây là sản phẩm khác bạn có thể tham khảo:",
                    product: next,
                    variants: next.variants,
                    otherProducts: rest,
                  });
                }}
                className="mt-3 w-full border-2 border-dashed border-gray-300 text-gray-600 rounded-lg text-sm py-2 hover:border-[#960130] hover:text-[#960130] transition active:scale-95"
              >
                Xem sản phẩm khác
              </button>
            ) : null}

            <AnimatePresence>
              {showVariants && message.variants && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mt-3 overflow-hidden"
                >
                  <div className="flex flex-wrap gap-2">
                    {message.variants.map((v) => (
                      <motion.button
                        key={v.id}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          onNewMessage({
                            sender: "bot",
                            text: `Bạn đã chọn ${v.size} - ${v.color}`,
                            product: message.product,
                            variant: v,
                            variants: message.variants,
                            otherProducts: message.otherProducts,
                            localOnly: true,
                          });
                          setShowVariants(false);
                        }}
                        className="border px-3 py-2 rounded-lg text-xs font-medium hover:bg-[#960130] hover:text-white transition"
                      >
                        {v.size} - {v.color} ({v.stock} sp)
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </div>
  );
}
