// // app/admin/components/user/user-modal.tsx

// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import { toast } from "react-toastify";
// import AdminLocationSelector from "../shared/admin-location-selector";
// import type { User, Address, UserModalProps } from "./user-types";

// // interface User {
// //   id?: string;
// //   name: string;
// //   password?: string;
// //   phone: string;
// //   email: string;
// //   role: string;
// //   status: string;
// //   address: any[];
// // }

// // interface UserModalProps {
// //   isOpen: boolean;
// //   onClose: () => void;
// //   onSave: (data: User) => void;
// //   initialData?: User;
// //   users: User[];
// // }

// export default function UserModal({
//   isOpen,
//   onClose,
//   onSave,
//   initialData,
//   users,
// }: UserModalProps) {
//   const [form, setForm] = useState<User>({
//     name: "",
//     password: "",
//     phone: "",
//     email: "",
//     role: "customer",
//     status: "active",
//     address: [],
//   });

//   const [selectedProvince, setSelectedProvince] = useState("");
//   const [selectedWard, setSelectedWard] = useState("");
//   const [detailedAddress, setDetailedAddress] = useState("");
//   const nameRef = useRef<HTMLInputElement>(null);

//   const resetForm = () => {
//     setForm({
//       name: "",
//       password: "",
//       phone: "",
//       email: "",
//       role: "customer",
//       status: "active",
//       address: [],
//     });
//     setSelectedProvince("");
//     setSelectedWard("");
//     setDetailedAddress("");
//   };

//   useEffect(() => {
//     if (initialData) {
//       setForm({
//         id: initialData.id,
//         name: initialData.name || "",
//         password: "",
//         phone: initialData.phone?.startsWith("+84")
//           ? "0" + initialData.phone.slice(3)
//           : initialData.phone || "",
//         email: initialData.email || "",
//         role: initialData.role || "customer",
//         status: initialData.status || "active",
//         address: initialData.address || [],
//       });

//       // Load address data
//       if (initialData.address && initialData.address.length > 0) {
//         const defaultAddr = initialData.address.find(addr => addr.isDefault) || initialData.address[0];
//         if (defaultAddr) {
//           setSelectedProvince(defaultAddr.province || "");
//           setSelectedWard(defaultAddr.ward || "");
//           setDetailedAddress(defaultAddr.street || "");
//         }
//       }
//     } else {
//       resetForm();
//     }
    
//     setTimeout(() => nameRef.current?.focus(), 100);
//   }, [initialData]);

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
//     const { name, value } = e.target;
//     setForm(prev => ({ ...prev, [name]: value }));
//   };

//   const handleSubmit = () => {
//     // Validation
//     if (!form.name.trim() || !form.phone.trim()) {
//       toast.error("Vui lòng nhập đầy đủ họ tên và số điện thoại!");
//       return;
//     }

//     if (!/^\d{10}$/.test(form.phone)) {
//       toast.warning("Số điện thoại phải gồm đúng 10 chữ số!");
//       return;
//     }

//     if (form.email && !/^[\w-.]+@gmail\.com$/.test(form.email)) {
//       toast.warning("Email phải có định dạng @gmail.com!");
//       return;
//     }

//     if (!initialData && !form.password?.trim()) {
//       toast.warning("Vui lòng nhập mật khẩu!");
//       return;
//     }

//     if (form.password && !/(?=.*\d)[A-Za-z\d]{6,}/.test(form.password)) {
//       toast.warning("Mật khẩu phải có ít nhất 6 ký tự và ít nhất 1 số!");
//       return;
//     }

//     // Validate address - Province và Ward là bắt buộc
//     if (!selectedProvince.trim()) {
//       toast.error("Vui lòng chọn Tỉnh/Thành phố!");
//       return;
//     }

//     if (!selectedWard.trim()) {
//       toast.error("Vui lòng chọn Phường/Xã!");
//       return;
//     }

//     // Check duplicates
//     const isDuplicatePhone = users.some(u => u.phone === form.phone && u.id !== initialData?.id);
//     if (isDuplicatePhone) {
//       toast.error("Số điện thoại này đã được sử dụng!");
//       return;
//     }

//     const isDuplicateEmail = users.some(u => u.email === form.email && u.id !== initialData?.id);
//     if (isDuplicateEmail) {
//       toast.error("Email này đã được sử dụng!");
//       return;
//     }

//     // Prepare address - Luôn tạo address nếu có Province và Ward
//     let addressArray = form.address || [];
//     const newAddress = {
//       fullName: form.name,
//       phone: form.phone,
//       province: selectedProvince,
//       ward: selectedWard,
//       street: detailedAddress.trim() || "", // Có thể để trống
//       isDefault: true,
//     };

//     if (initialData) {
//       const defaultIndex = addressArray.findIndex(addr => addr.isDefault);
//       if (defaultIndex >= 0) {
//         addressArray[defaultIndex] = { ...addressArray[defaultIndex], ...newAddress };
//       } else {
//         addressArray.forEach(addr => addr.isDefault = false);
//         addressArray.push(newAddress);
//       }
//     } else {
//       addressArray = [newAddress];
//     }

//     onSave({ ...form, address: addressArray });
//     onClose();
//     if (!initialData) resetForm();
//   };

//   if (!isOpen) return null;

//   const getAddressPreview = () => {
//     const parts = [];
//     if (detailedAddress.trim()) parts.push(detailedAddress.trim());
//     if (selectedWard) parts.push(selectedWard);
//     if (selectedProvince) parts.push(selectedProvince);
    
//     // Hiển thị ngay cả khi không có địa chỉ cụ thể
//     if (parts.length === 0 && (selectedProvince || selectedWard)) {
//       if (selectedWard) parts.push(selectedWard);
//       if (selectedProvince) parts.push(selectedProvince);
//     }
    
//     return parts.join(", ");
//   };

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-2 sm:px-4">
//       <div className="bg-white w-full max-w-2xl rounded-xl shadow-lg p-4 sm:p-8 relative max-h-[90vh] overflow-y-auto">
//         <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[#960130]">
//           {initialData ? "Cập nhật tài khoản" : "Thêm tài khoản"}
//         </h2>

//         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
//           <div>
//             <label className="block text-sm font-medium mb-1">Họ và tên</label>
//             <input
//               ref={nameRef}
//               name="name"
//               value={form.name}
//               onChange={handleChange}
//               placeholder="Nhập họ và tên"
//               className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#960130]"
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium mb-1">Số điện thoại</label>
//             <input
//               name="phone"
//               value={form.phone}
//               onChange={handleChange}
//               placeholder="Nhập số điện thoại"
//               className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#960130]"
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium mb-1">Email</label>
//             <input
//               name="email"
//               type="email"
//               value={form.email}
//               onChange={handleChange}
//               placeholder="Nhập email"
//               className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#960130]"
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium mb-1">Mật khẩu</label>
//             <input
//               name="password"
//               type="password"
//               value={form.password || ""}
//               onChange={handleChange}
//               placeholder="Nhập mật khẩu"
//               className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#960130]"
//             />
//             {initialData && (
//               <small className="text-xs text-gray-500 block mt-1">
//                 Chỉ nhập khi bạn muốn đổi mật khẩu
//               </small>
//             )}
//           </div>

//           <div>
//             <label className="block text-sm font-medium mb-1">Vai trò</label>
//             <select
//               name="role"
//               value={form.role}
//               onChange={handleChange}
//               className="w-full border px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#960130]"
//             >
//               <option value="admin">Quản trị hệ thống</option>
//               <option value="product-lead">Quản lý vận hành</option>
//               <option value="content-lead">Quản lý truyền thông</option>
//               <option value="customer">Khách hàng</option>
//             </select>
//           </div>

//           {initialData && (
//             <div>
//               <label className="block text-sm font-medium mb-1">Trạng thái</label>
//               <select
//                 name="status"
//                 value={form.status}
//                 onChange={handleChange}
//                 className="w-full border rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[#960130]"
//               >
//                 <option value="active">Đang hoạt động</option>
//                 <option value="inactive">Ngưng hoạt động</option>
//               </select>
//             </div>
//           )}
//         </div>

//         <div className="mt-6">
//           <label className="block text-sm font-medium mb-3">
//             Địa chỉ <span className="text-red-500">*</span>
//           </label>
          
//           <AdminLocationSelector
//             selectedProvince={selectedProvince}
//             selectedWard={selectedWard}
//             onProvinceChange={setSelectedProvince}
//             onWardChange={setSelectedWard}
//             className="mb-4"
//           />

//           <div>
//             <label className="block text-sm font-medium mb-1">
//               Địa chỉ cụ thể <span className="text-gray-400">(không bắt buộc)</span>
//             </label>
//             <textarea
//               value={detailedAddress}
//               onChange={(e) => setDetailedAddress(e.target.value)}
//               placeholder="Nhập số nhà, tên đường... (có thể bỏ trống)"
//               className="w-full border rounded-lg px-3 py-2 min-h-[80px] resize-none focus:outline-none focus:ring-2 focus:ring-[#960130]"
//             />
//           </div>

//           {(selectedProvince || selectedWard) && (
//             <div className="mt-2 p-2 bg-gray-50 rounded text-sm text-gray-600">
//               <strong>Địa chỉ đầy đủ:</strong> {getAddressPreview() || "Chưa có thông tin địa chỉ"}
//             </div>
//           )}
//         </div>

//         <div className="flex justify-end gap-2 pt-6">
//           <button
//             onClick={() => {
//               onClose();
//               resetForm();
//             }}
//             className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-sm"
//           >
//             Đóng
//           </button>
//           <button
//             onClick={handleSubmit}
//             className="px-4 py-2 text-sm bg-[#960130] text-white rounded-md hover:bg-[#B3123D]"
//           >
//             {initialData ? "Lưu thay đổi" : "Thêm mới"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }


// app/admin/components/user/user-modal.tsx

"use client";

import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import AdminLocationSelector from "../shared/admin-location-selector";
import type { User, Address, UserModalProps } from "./user-types";
import { parseAddress } from "./user-types";

export default function UserModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  users,
}: UserModalProps) {
  const [form, setForm] = useState<User>({
    name: "",
    password: "",
    phone: "",
    email: "",
    role: "customer",
    status: "active",
    address: [],
  });

  const [selectedProvince, setSelectedProvince] = useState("");
  const [selectedWard, setSelectedWard] = useState("");
  const [detailedAddress, setDetailedAddress] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setForm({
      name: "",
      password: "",
      phone: "",
      email: "",
      role: "customer",
      status: "active",
      address: [],
    });
    setSelectedProvince("");
    setSelectedWard("");
    setDetailedAddress("");
  };

  useEffect(() => {
    if (initialData) {
      setForm({
        id: initialData.id,
        name: initialData.name || "",
        password: "",
        phone: initialData.phone?.startsWith("+84")
          ? "0" + initialData.phone.slice(3)
          : initialData.phone || "",
        email: initialData.email || "",
        role: initialData.role || "customer",
        status: initialData.status || "active",
        address: initialData.address ?? [],
      });

      // ---- Load address data (an toàn kiểu) ----
      if (Array.isArray(initialData.address) && initialData.address.length > 0) {
        const defaultAddr =
          initialData.address.find((addr) => addr.isDefault) ||
          initialData.address[0];

        if (defaultAddr) {
          setSelectedProvince(defaultAddr.province || "");
          setSelectedWard(defaultAddr.ward || "");
          setDetailedAddress(defaultAddr.street || "");
        }
      } else if (typeof initialData.address === "string") {
        const parsed = parseAddress(initialData.address);
        if (parsed) {
          setSelectedProvince(parsed.province || "");
          setSelectedWard(parsed.ward || "");
          setDetailedAddress(parsed.street || "");
        }
      }
      // -----------------------------------------
    } else {
      resetForm();
    }

    setTimeout(() => nameRef.current?.focus(), 100);
  }, [initialData]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    // Validation
    if (!form.name?.trim() || !form.phone?.trim()) {
      toast.error("Vui lòng nhập đầy đủ họ tên và số điện thoại!");
      return;
    }

    if (!/^\d{10}$/.test(form.phone)) {
      toast.warning("Số điện thoại phải gồm đúng 10 chữ số!");
      return;
    }

    if (form.email && !/^[\w-.]+@gmail\.com$/.test(form.email)) {
      toast.warning("Email phải có định dạng @gmail.com!");
      return;
    }

    if (!initialData && !form.password?.trim()) {
      toast.warning("Vui lòng nhập mật khẩu!");
      return;
    }

    if (form.password && !/(?=.*\d)[A-Za-z\d]{6,}/.test(form.password)) {
      toast.warning("Mật khẩu phải có ít nhất 6 ký tự và ít nhất 1 số!");
      return;
    }

    // Validate address - Province và Ward là bắt buộc
    if (!selectedProvince.trim()) {
      toast.error("Vui lòng chọn Tỉnh/Thành phố!");
      return;
    }

    if (!selectedWard.trim()) {
      toast.error("Vui lòng chọn Phường/Xã!");
      return;
    }

    // Check duplicates (phòng trường hợp phone/email undefined)
    const isDuplicatePhone = users.some(
      (u) => (u.phone ?? "") === form.phone && u.id !== initialData?.id
    );
    if (isDuplicatePhone) {
      toast.error("Số điện thoại này đã được sử dụng!");
      return;
    }

    const isDuplicateEmail = users.some(
      (u) => (u.email ?? "") === (form.email ?? "") && u.id !== initialData?.id
    );
    if (isDuplicateEmail) {
      toast.error("Email này đã được sử dụng!");
      return;
    }

    // ---- Chuẩn hóa Address[] an toàn kiểu ----
    let addressArray: Address[] = Array.isArray(form.address)
      ? [...form.address]
      : [];

    const newAddress: Address = {
      fullName: form.name || "",
      phone: form.phone || "",
      province: selectedProvince,
      ward: selectedWard,
      street: detailedAddress.trim() || "",
      isDefault: true,
    };

    if (initialData) {
      const defaultIndex = addressArray.findIndex((addr) => addr.isDefault);
      if (defaultIndex >= 0) {
        addressArray[defaultIndex] = {
          ...addressArray[defaultIndex],
          ...newAddress,
        };
      } else {
        addressArray = addressArray.map((addr) => ({
          ...addr,
          isDefault: false,
        }));
        addressArray.push(newAddress);
      }
    } else {
      addressArray = [newAddress];
    }
    // ------------------------------------------

    onSave({ ...form, address: addressArray });
    onClose();
    if (!initialData) resetForm();
  };

  if (!isOpen) return null;

  const getAddressPreview = () => {
    const parts: string[] = [];
    if (detailedAddress.trim()) parts.push(detailedAddress.trim());
    if (selectedWard) parts.push(selectedWard);
    if (selectedProvince) parts.push(selectedProvince);

    // Hiển thị ngay cả khi không có địa chỉ cụ thể
    if (parts.length === 0 && (selectedProvince || selectedWard)) {
      if (selectedWard) parts.push(selectedWard);
      if (selectedProvince) parts.push(selectedProvince);
    }

    return parts.join(", ");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-2 sm:px-4">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-lg p-4 sm:p-8 relative max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[#960130]">
          {initialData ? "Cập nhật tài khoản" : "Thêm tài khoản"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label className="block text-sm font-medium mb-1">Họ và tên</label>
            <input
              ref={nameRef}
              name="name"
              value={form.name || ""}
              onChange={handleChange}
              placeholder="Nhập họ và tên"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#960130]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Số điện thoại</label>
            <input
              name="phone"
              value={form.phone || ""}
              onChange={handleChange}
              placeholder="Nhập số điện thoại"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#960130]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              name="email"
              type="email"
              value={form.email || ""}
              onChange={handleChange}
              placeholder="Nhập email"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#960130]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Mật khẩu</label>
            <input
              name="password"
              type="password"
              value={form.password || ""}
              onChange={handleChange}
              placeholder="Nhập mật khẩu"
              className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#960130]"
            />
            {initialData && (
              <small className="text-xs text-gray-500 block mt-1">
                Chỉ nhập khi bạn muốn đổi mật khẩu
              </small>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Vai trò</label>
            <select
              name="role"
              value={form.role || "customer"}
              onChange={handleChange}
              className="w-full border px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#960130]"
            >
              <option value="admin">Quản trị hệ thống</option>
              <option value="product-lead">Quản lý vận hành</option>
              <option value="content-lead">Quản lý truyền thông</option>
              <option value="customer">Khách hàng</option>
            </select>
          </div>

          {initialData && (
            <div>
              <label className="block text-sm font-medium mb-1">Trạng thái</label>
              <select
                name="status"
                value={form.status || "active"}
                onChange={handleChange}
                className="w-full border rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-[#960130]"
              >
                <option value="active">Đang hoạt động</option>
                <option value="inactive">Ngưng hoạt động</option>
              </select>
            </div>
          )}
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium mb-3">
            Địa chỉ <span className="text-red-500">*</span>
          </label>

          <AdminLocationSelector
            selectedProvince={selectedProvince}
            selectedWard={selectedWard}
            onProvinceChange={setSelectedProvince}
            onWardChange={setSelectedWard}
            className="mb-4"
          />

          <div>
            <label className="block text-sm font-medium mb-1">
              Địa chỉ cụ thể <span className="text-gray-400">(không bắt buộc)</span>
            </label>
            <textarea
              value={detailedAddress}
              onChange={(e) => setDetailedAddress(e.target.value)}
              placeholder="Nhập số nhà, tên đường... (có thể bỏ trống)"
              className="w-full border rounded-lg px-3 py-2 min-h-[80px] resize-none focus:outline-none focus:ring-2 focus:ring-[#960130]"
            />
          </div>

          {(selectedProvince || selectedWard) && (
            <div className="mt-2 p-2 bg-gray-50 rounded text-sm text-gray-600">
              <strong>Địa chỉ đầy đủ:</strong>{" "}
              {getAddressPreview() || "Chưa có thông tin địa chỉ"}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-6">
          <button
            onClick={() => {
              onClose();
              resetForm();
            }}
            className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-sm"
          >
            Đóng
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 text-sm bg-[#960130] text-white rounded-md hover:bg-[#B3123D]"
          >
            {initialData ? "Lưu thay đổi" : "Thêm mới"}
          </button>
        </div>
      </div>
    </div>
  );
}
