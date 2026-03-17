// 'use client';

// import React, { useState } from 'react';
// import Swal from 'sweetalert2';

// interface Props {
//   totalAmount: number;
//   onSubmit: (method: 'COD' | 'VNPAY') => void;
// }

// export default function PaymentMethods({ totalAmount, onSubmit }: Props) {
//   const [selected, setSelected] = useState<'COD' | 'VNPAY'>('COD');
  
//   const handleSubmit = () => {
//     onSubmit(selected);
  
//     if (selected === 'COD') {
//       Swal.fire({
//         icon: 'success',
//         title: 'Đặt hàng thành công!',
//         text: 'Vui lòng chuẩn bị tiền mặt khi nhận hàng.',
//         confirmButtonText: 'OK',
//         confirmButtonColor: '#960130',
//       });
//     } else if (selected === 'VNPAY') {
//       Swal.fire({
//         icon: 'info',
//         title: 'Đang chuyển đến VNPAY...',
//         text: 'Vui lòng hoàn tất thanh toán qua VNPAY.',
//         showConfirmButton: false,
//         timer: 1500,
//         willClose: () => {
//           // 👉 chỗ này bạn redirect sang URL thanh toán VNPAY
//           window.location.href = '/api/payment/vnpay'; 
//         },
//       });
//     }
//   };

  
//   return (
//     <div className="payment-methods font-roboto">
//       <h3 className="text-lg font-semibold mb-3">Phương thức thanh toán</h3>

//       <div className="space-y-4">
//         {/* COD */}
//         <label className="flex items-center gap-3 border border-gray-300 rounded-md p-4 cursor-pointer hover:border-[#960130] transition">
//           <input
//             type="radio"
//             name="payment"
//             value="COD"
//             checked={selected === 'COD'}
//             onChange={() => setSelected('COD')}
//             className="w-4 h-4 text-[#960130] focus:ring-[#960130] accent-[#960130]"
//           />
//           <img src="/images/cod.png" alt="COD" className="w-8 h-8 object-contain" />
//           <span className="text-gray-800 text-sm">
//             Thanh toán khi giao hàng (COD)
//           </span>
//         </label>

//         {/* VNPAY */}
//         <label className="flex items-center gap-3 border border-gray-300 rounded-md p-4 cursor-pointer hover:border-[#960130] transition">
//           <input
//             type="radio"
//             name="payment"
//             value="VNPAY"
//             checked={selected === 'VNPAY'}
//             onChange={() => setSelected('VNPAY')}
//             className="w-4 h-4 text-[#960130] focus:ring-[#960130] accent-[#960130]"
//           />
//           <img
//             src="https://images.seeklogo.com/logo-png/42/1/vnpay-logo-png_seeklogo-428006.png"
//             alt="VNPAY"
//             className="w-8 h-8 object-contain"
//           />
//           <span className="text-gray-800 text-sm">Thanh toán VNPAY</span>
//         </label>
//       </div>

//       {/* Nút xác nhận */}
//       <div className="flex justify-end py-6">
//         <button
//           className="bg-[#960130] hover:bg-[#B3123D] text-white py-3 px-6 rounded-md 
//                      font-roboto font-medium text-[16px] transition-colors duration-200"
//           onClick={handleSubmit}
//         >
//           Hoàn tất đơn hàng
//         </button>
//       </div>
//     </div>
//   );
// }


'use client';

import React, { useState } from 'react';

interface Props {
  totalAmount: number;
  onSubmit: (method: 'COD' | 'VNPAY') => void;
}

export default function PaymentMethods({ totalAmount, onSubmit }: Props) {
  const [selected, setSelected] = useState<'COD' | 'VNPAY'>('COD');

  const handleSubmit = () => {
    // Gọi callback submit mà không hiển thị toast
    onSubmit(selected);
  };

  return (
    <div className="payment-methods font-roboto">
      <h3 className="text-lg font-semibold mb-3">Phương thức thanh toán</h3>

      <div className="space-y-4">
        {/* COD */}
        <label className="flex items-center gap-3 border border-gray-300 rounded-md p-4 cursor-pointer hover:border-[#960130] transition">
          <input
            type="radio"
            name="payment"
            value="COD"
            checked={selected === 'COD'}
            onChange={() => setSelected('COD')}
            className="w-4 h-4 text-[#960130] focus:ring-[#960130] accent-[#960130]"
          />
          <img src="/images/cod.png" alt="COD" className="w-8 h-8 object-contain" />
          <span className="text-gray-800 text-sm">Thanh toán khi giao hàng (COD)</span>
        </label>

        {/* VNPAY */}
        <label className="flex items-center gap-3 border border-gray-300 rounded-md p-4 cursor-pointer hover:border-[#960130] transition">
          <input
            type="radio"
            name="payment"
            value="VNPAY"
            checked={selected === 'VNPAY'}
            onChange={() => setSelected('VNPAY')}
            className="w-4 h-4 text-[#960130] focus:ring-[#960130] accent-[#960130]"
          />
          <img
            src="https://images.seeklogo.com/logo-png/42/1/vnpay-logo-png_seeklogo-428006.png"
            alt="VNPAY"
            className="w-8 h-8 object-contain"
          />
          <span className="text-gray-800 text-sm">Thanh toán VNPAY</span>
        </label>
      </div>

      {/* Nút xác nhận */}
      <div className="flex justify-end py-6">
        <button
          className="bg-[#960130] hover:bg-[#B3123D] text-white py-3 px-6 rounded-md 
                     font-roboto font-medium text-[16px] transition-colors duration-200"
          onClick={handleSubmit}
        >
          Hoàn tất đơn hàng
        </button>
      </div>
    </div>
  );
}