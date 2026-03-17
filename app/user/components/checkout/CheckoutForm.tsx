'use client';

import React, { useEffect, useState } from 'react';

interface Ward { name: string; mergedFrom?: string[]; }
interface ProvinceData { province: string; wards: Ward[]; }
interface ShippingInfo { name: string; phone: string; address: string; note: string; }
interface Address { _id: string; fullName: string; phone: string; province: string; ward: string; street: string; isDefault?: boolean; }

interface Props {
  shippingInfo: ShippingInfo;
  setShippingInfo: React.Dispatch<React.SetStateAction<ShippingInfo>>;
  selectedProvince: string;
  setSelectedProvince: (val: string) => void;
  selectedWard: string;
  setSelectedWard: (val: string) => void;
  provinces: ProvinceData[];
  wards: Ward[];
}

export default function CheckoutForm({
  shippingInfo,
  setShippingInfo,
  selectedProvince,
  setSelectedProvince,
  selectedWard,
  setSelectedWard,
  provinces,
  wards,
}: Props) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState('');

  // Lấy danh sách địa chỉ đã lưu
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) return;

    const user = JSON.parse(userData);
    const userId = user?.id || user?._id;
    if (!userId) return;

    setLoading(true);
    fetch(`/api/user/address?userId=${userId}`)
      .then((res) => res.json())
      .then((data) => setAddresses(data.addresses || []))
      .catch((err) => console.error('Lỗi lấy địa chỉ:', err))
      .finally(() => setLoading(false));
  }, []);

  // Chọn địa chỉ đã lưu
  const handleSelectAddress = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    setSelectedAddressId(selectedId);
    const addr = addresses.find((a) => a._id === selectedId);
    if (!addr) return;

    setShippingInfo({
      name: addr.fullName,
      phone: addr.phone,
      address: addr.street,
      note: shippingInfo.note,
    });
    setSelectedProvince(addr.province);
    setSelectedWard(addr.ward);
  };

  // Khi user sửa form, cập nhật ngay dropdown nếu đang chọn địa chỉ
  const handleChangeField = (field: keyof ShippingInfo, value: string) => {
    setShippingInfo(prev => ({ ...prev, [field]: value }));

    if (selectedAddressId) {
      setAddresses(prev =>
        prev.map(a =>
          a._id === selectedAddressId
            ? {
                ...a,
                fullName: field === 'name' ? value : a.fullName,
                phone: field === 'phone' ? value : a.phone,
                street: field === 'address' ? value : a.street,
              }
            : a
        )
      );
    }
  };

  // Cập nhật province/ward
  const handleChangeProvince = (province: string) => {
    setSelectedProvince(province);
    setSelectedWard('');

    if (selectedAddressId) {
      setAddresses(prev =>
        prev.map(a =>
          a._id === selectedAddressId ? { ...a, province } : a
        )
      );
    }
  };

  const handleChangeWard = (ward: string) => {
    setSelectedWard(ward);

    if (selectedAddressId) {
      setAddresses(prev =>
        prev.map(a =>
          a._id === selectedAddressId ? { ...a, ward } : a
        )
      );
    }
  };

  // Kiểm tra và lưu địa chỉ mới nếu chưa có
  const handleSaveAddress = async () => {
  const userData = localStorage.getItem('user');
  if (!userData) return;
  const user = JSON.parse(userData);
  const userId = user?.id || user?._id;
  if (!userId) return;

  if (selectedAddressId) {
    // Cập nhật địa chỉ đã có → PUT
    try {
      const res = await fetch(`/api/user/address?userId=${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addressId: selectedAddressId,
          fullName: shippingInfo.name,
          phone: shippingInfo.phone,
          province: selectedProvince,
          ward: selectedWard,
          street: shippingInfo.address,
          isDefault: addresses.find(a => a._id === selectedAddressId)?.isDefault || false
        }),
      });
      const data = await res.json();
      if (data.success && data.address) {
        setAddresses(prev =>
          prev.map(a => (a._id === selectedAddressId ? data.address : a))
        );
      }
    } catch (err) {
      console.error('Lỗi cập nhật địa chỉ:', err);
    }
  } else {
    // Thêm mới → POST
    const exists = addresses.some(
      a =>
        a.fullName === shippingInfo.name &&
        a.phone === shippingInfo.phone &&
        a.province === selectedProvince &&
        a.ward === selectedWard &&
        a.street === shippingInfo.address
    );
    if (exists) return;

    try {
      const res = await fetch(`/api/user/address?userId=${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: shippingInfo.name,
          phone: shippingInfo.phone,
          province: selectedProvince,
          ward: selectedWard,
          street: shippingInfo.address,
          isDefault: false,
        }),
      });
      const data = await res.json();
      if (data.success && data.address) {
        setAddresses(prev => [...prev, data.address]);
        setSelectedAddressId(data.address._id);
      }
    } catch (err) {
      console.error('Lỗi lưu địa chỉ mới:', err);
    }
  }
};


return (
  <div className="checkoutForm-methods font-roboto">
    {/* Cột trái - Form giao hàng */}
    <div> 
   
      {/* Tiêu đề */}
      <h2 className="text-xl font-semibold mb-6 font-roboto text-gray-900">
        Thông tin giao hàng
      </h2>

      {/* Chọn địa chỉ đã lưu */}
      <select
        value={selectedAddressId}
        onChange={handleSelectAddress}
        className="w-full p-3 border border-gray-300 rounded-md mb-6 text-sm 
                   focus:border-[#960130] focus:ring-1 focus:ring-[#960130] outline-none"
      >
        <option value="">Chọn địa chỉ đã lưu</option>
        {addresses.map((a) => (
          <option key={a._id} value={a._id}>
            {`${a.fullName} - ${a.phone} - ${a.street}, ${a.ward}, ${a.province}`}
          </option>
        ))}
      </select>

      {/* Form nhập thông tin */}
      <form
        className="space-y-4"
        onBlur={handleSaveAddress}
        onSubmit={(e) => e.preventDefault()}
      >
        {/* Họ tên */}
        <input
          type="text"
          placeholder="Họ và tên"
          required
          value={shippingInfo.name}
          onChange={(e) => handleChangeField("name", e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-md text-sm 
                     focus:border-[#960130] focus:ring-1 focus:ring-[#960130] outline-none"
        />

        {/* SĐT */}
        <input
          type="tel"
          placeholder="Số điện thoại"
          required
          value={shippingInfo.phone}
          onChange={(e) => handleChangeField("phone", e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-md text-sm 
                     focus:border-[#960130] focus:ring-1 focus:ring-[#960130] outline-none"
        />

        {/* Địa chỉ */}
        <input
          type="text"
          placeholder="Địa chỉ (số nhà, tên đường...)"
          required
          value={shippingInfo.address}
          onChange={(e) => handleChangeField("address", e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-md text-sm 
                     focus:border-[#960130] focus:ring-1 focus:ring-[#960130] outline-none"
        />

        {/* Tỉnh/Thành + Phường/Xã */}
        <div className="flex gap-4">
          <select
            value={selectedProvince}
            onChange={(e) => handleChangeProvince(e.target.value)}
            className="w-1/2 p-3 border border-gray-300 rounded-md text-sm 
                       focus:border-[#960130] focus:ring-1 focus:ring-[#960130] outline-none"
          >
            <option value="">Tỉnh / Thành</option>
            {provinces.map((p) => (
              <option key={p.province} value={p.province}>
                {p.province}
              </option>
            ))}
          </select>

          <select
            value={selectedWard}
            onChange={(e) => handleChangeWard(e.target.value)}
            disabled={!wards.length}
            className="w-1/2 p-3 border border-gray-300 rounded-md text-sm 
                       focus:border-[#960130] focus:ring-1 focus:ring-[#960130] 
                       outline-none disabled:bg-gray-100"
          >
            <option value="">Phường / Xã</option>
            {wards.map((w) => (
              <option key={w.name} value={w.name}>
                {w.name}
              </option>
            ))}
          </select>
        </div>

        {/* Ghi chú */}
        <textarea
          placeholder="Ghi chú đơn hàng (tuỳ chọn)"
          value={shippingInfo.note}
          onChange={(e) => handleChangeField("note", e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-md text-sm min-h-[100px] 
                     focus:border-[#960130] focus:ring-1 focus:ring-[#960130] outline-none"
        />
      </form>
    </div>
  </div>
);

}
