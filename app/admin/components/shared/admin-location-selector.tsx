// app/admin/components/shared/admin-location-selector.tsx

"use client";

import React, { useState, useEffect } from "react";

interface LocationOption {
  code: string;
  name: string;
}

interface AdminLocationSelectorProps {
  selectedProvince: string;
  selectedWard: string;
  onProvinceChange: (provinceName: string) => void;
  onWardChange: (wardName: string) => void;
  className?: string;
}

const AdminLocationSelector: React.FC<AdminLocationSelectorProps> = ({
  selectedProvince,
  selectedWard,
  onProvinceChange,
  onWardChange,
  className = "",
}) => {
  const [provinces, setProvinces] = useState<LocationOption[]>([]);
  const [wards, setWards] = useState<LocationOption[]>([]);
  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingWards, setLoadingWards] = useState(false);

  useEffect(() => {
    loadProvinces();
  }, []);

  useEffect(() => {
    if (selectedProvince) {
      const province = provinces.find((p) => p.name === selectedProvince);
      if (province) {
        loadWards(province.code);
      }
    } else {
      setWards([]);
    }
  }, [selectedProvince, provinces]);

  const loadProvinces = async () => {
    try {
      setLoadingProvinces(true);
      const response = await fetch("/api/user/location?type=provinces");
      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        setProvinces(result.data);
      } else {
        setProvinces([]);
      }
    } catch (error) {
      console.error("Error loading provinces:", error);
      setProvinces([]);
    } finally {
      setLoadingProvinces(false);
    }
  };

  const loadWards = async (provinceCode: string) => {
    try {
      setLoadingWards(true);
      const response = await fetch(
        `/api/user/location?type=wards&province=${encodeURIComponent(provinceCode)}`
      );
      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        setWards(result.data);
      } else {
        setWards([]);
      }
    } catch (error) {
      console.error("Error loading wards:", error);
      setWards([]);
    } finally {
      setLoadingWards(false);
    }
  };

  const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const provinceCode = e.target.value;
    const province = provinces.find((p) => p.code === provinceCode);
    const provinceName = province?.name || "";
    onProvinceChange(provinceName);
    onWardChange("");
  };

  const handleWardChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const wardCode = e.target.value;
    const ward = wards.find((w) => w.code === wardCode);
    const wardName = ward?.name || "";
    onWardChange(wardName);
  };

  const getProvinceCode = () =>
    provinces.find((p) => p.name === selectedProvince)?.code || "";

  const getWardCode = () =>
    wards.find((w) => w.name === selectedWard)?.code || "";

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${className}`}>
      {/* Province Selector */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Tỉnh/Thành phố
        </label>
        <div className="relative">
          <select
            value={getProvinceCode()}
            onChange={handleProvinceChange}
            disabled={loadingProvinces}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#960130] appearance-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">Chọn tỉnh/thành phố</option>
            {provinces.map((province) => (
              <option key={province.code} value={province.code}>
                {province.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Ward Selector */}
      <div>
        <label className="block text-sm font-medium mb-1">Phường/Xã</label>
        <div className="relative">
          <select
            value={getWardCode()}
            onChange={handleWardChange}
            disabled={loadingWards || !selectedProvince}
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#960130] appearance-none disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">Chọn phường/xã</option>
            {wards.map((ward) => (
              <option key={ward.code} value={ward.code}>
                {ward.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default AdminLocationSelector;
