'use client';

interface Props {
  shippingType: 'road' | 'fly';
  setShippingType: (val: 'road' | 'fly') => void;
  shippingFeeRoad: number | null;
  shippingFeeFly: number | null;
  isFreeShip: boolean;
}

export default function ShippingMethods({
  shippingType,
  setShippingType,
  shippingFeeRoad,
  shippingFeeFly,
  isFreeShip,
}: Props) {
  return (
    <div className="shipping-methods">
      <h3 className="text-lg font-semibold mb-3">Phương thức vận chuyển</h3>
  
      <div className="space-y-4">
        {/* Giao hàng tiết kiệm */}
        <label className="flex items-center justify-between border border-gray-300 rounded-md p-4 cursor-pointer hover:border-[#960130] transition">
          <div className="flex items-center gap-3">
            <input
              type="radio"
              name="shipping"
              value="road"
              checked={shippingType === 'road'}
              onChange={() => setShippingType('road')}
              className="w-4 h-4 text-[#960130] focus:ring-[#960130] accent-[#960130]"
            />
            <div>
              <div className="font-medium text-gray-800">Giao hàng tiết kiệm</div>
              <div className="text-sm text-gray-500">Nhận hàng dự kiến: 3–5 ngày</div>
            </div>
          </div>
          <div className="text-gray-700 font-medium">
            {isFreeShip
              ? 'Miễn phí'
              : shippingFeeRoad !== null
              ? `${shippingFeeRoad.toLocaleString()}VND`
              : 'Đang tính...'}
          </div>
        </label>
  
        {/* Giao hỏa tốc */}
        <label className="flex items-center justify-between border border-gray-300 rounded-md p-4 cursor-pointer hover:border-[#960130] transition">
          <div className="flex items-center gap-3">
            <input
              type="radio"
              name="shipping"
              value="fly"
              checked={shippingType === 'fly'}
              onChange={() => setShippingType('fly')}
              className="w-4 h-4 text-[#960130] focus:ring-[#960130] accent-[#960130]"
            />
            <div>
              <div className="font-medium text-gray-800">Giao hỏa tốc</div>
              <div className="text-sm text-gray-500">Nhận hàng dự kiến: 1–2 ngày</div>
            </div>
          </div>
          <div className="text-gray-700 font-medium">
            {isFreeShip
              ? 'Miễn phí'
              : shippingFeeFly !== null
              ? `${shippingFeeFly.toLocaleString()}VND`
              : 'Đang tính...'}
          </div>
        </label>
      </div>
    </div>
  );
  
}
