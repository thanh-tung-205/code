"use client";
import { Minus, Plus } from "lucide-react";
import { useState, useEffect } from "react";

type QuantityInputProps = {
  quantity: number;
  stock_quantity: number;
  onQuantityChange: (qty: number) => void;
  className?: string;
};

export default function QuantityInput({
  quantity,
  stock_quantity,
  onQuantityChange,
  className = "",
}: QuantityInputProps) {
  const [inputValue, setInputValue] = useState(quantity);

  // đồng bộ khi prop quantity thay đổi từ ngoài
  useEffect(() => {
    setInputValue(quantity);
  }, [quantity]);

  // Giảm số lượng
  const decrease = () => {
    if (inputValue > 1) {
      const newQty = inputValue - 1;
      setInputValue(newQty);
      onQuantityChange(newQty);
    }
  };

  // Tăng số lượng
  const increase = () => {
    if (inputValue < stock_quantity) {
      const newQty = inputValue + 1;
      setInputValue(newQty);
      onQuantityChange(newQty);
    }
  };

// Khi nhập thủ công
const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const val = e.target.value;

  if (/^\d*$/.test(val)) {
    let newQty = val === "" ? 0 : parseInt(val, 10);

    // clamp giá trị không vượt quá stock_quantity
    if (newQty > stock_quantity) {
      newQty = stock_quantity;
    }

    setInputValue(newQty);

    if (newQty >= 1 && newQty <= stock_quantity) {
      onQuantityChange(newQty);
    }
  }
};


  // Khi blur thì fix lại giá trị
  const handleBlur = () => {
    let newQty = inputValue;
    if (!newQty || newQty < 1) newQty = 1;
    if (newQty > stock_quantity) newQty = stock_quantity;
    setInputValue(newQty);
    onQuantityChange(newQty);
  };

  return (
    <div className={`flex items-center border rounded-md overflow-hidden shadow-sm ${className}`}>
      {/* nút - */}
      <button
        type="button"
        onClick={decrease}
        className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 transition disabled:opacity-40"
        disabled={inputValue <= 1}
      >
        <Minus size={16} strokeWidth={2.5} />
      </button>

      {/* input */}
      <input
        type="text"
        value={inputValue}
        onChange={handleChange}
        onBlur={handleBlur}
        className="w-12 h-8 text-center text-base font-medium outline-none border-x"
      />

      {/* nút + */}
      <button
        type="button"
        onClick={increase}
        className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 transition disabled:opacity-40"
        disabled={inputValue >= stock_quantity}
      >
        <Plus size={16} strokeWidth={2.5} />
      </button>
    </div>
  );
}
