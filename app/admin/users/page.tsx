// File: app/admin/users/page.tsx
"use client";

import React, { useState, useMemo, useEffect } from "react";
import SearchInput from "../components/shared/search-input";
import Pagination from "../components/shared/pagination";
import StatusFilter from "../components/shared/status-filter";
import RoleFilter from "../components/user/role-filter";
import UserModal from "../components/user/user-modal";
import UserOrdersModal from "../components/user/user-orders-modal";
import NoData from "../components/shared/no-data";
import clsx from "clsx";
import { User, Address, parseAddress } from "../components/user/user-types";
import { toast } from "react-toastify";
import { convertRoleToDb, roleMap } from "@/app/admin/components/user/role-utils";

export default function UserPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const [showOrdersModal, setShowOrdersModal] = useState(false);
  const [ordersUser, setOrdersUser] = useState<User | null>(null);

  const [orders, setOrders] = useState<any[]>([]); // thêm state lưu danh sách đơn hàng

  const [orderCountsAll, setOrderCountsAll] = useState<Record<string, number>>({});
  const [orderCountsFailed, setOrderCountsFailed] = useState<Record<string, number>>({});

// Đặt ngay dưới các useState ở đầu component, trước mọi chỗ dùng
function getUserId(u: any) {
  return u?._id ?? u?.id;
}

  const handleViewOrders = async (user: User) => {
    try {
      const userId = user?._id ?? (user as any)?.id;
      if (!userId) throw new Error("User không có ID");
  
      const res = await fetch(`/api/user/${userId}/orders`, { cache: "no-store" });
      const data = await res.json();
  
      if (!Array.isArray(data)) throw new Error("Dữ liệu không hợp lệ");
  
      setOrdersUser(user);
      setOrders(data);
      setShowOrdersModal(true);
    } catch (error) {
      console.error("Lỗi tải đơn hàng:", error);
      toast.error("Không thể tải đơn hàng của người dùng này");
    }
  };
  
  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/user");
      const response = await res.json();
  
      // Fix: Access the data property from the API response
      const data = response.data || response;
      
      const mapped: User[] = data.map((user: any) => ({
        id: user.id || user._id,
        _id: user._id,
        name: user.name || "",
        username: user.name || "",
        password: "",
        phone: user.phone || "",
        email: user.email || "",
        role: user.role || "customer",
        status: user.status || "active",
        address: user.address || [],
        orderCount: user.orderCount || 0,
      }));
  
      setUsers(mapped);
    } catch (error) {
      console.error("Lỗi khi fetch users:", error);
      toast.error("Không thể tải danh sách người dùng");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSave = async (user: any) => {
    try {
      const url = user.id ? `/api/user/${user.id}` : "/api/user";
      const method = user.id ? "PUT" : "POST";
  
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...user, role: convertRoleToDb(user.role) }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        toast.error(result.message || "Lỗi không xác định");
        return;
      }

      await fetchUsers();
      toast.success(user.id ? "Cập nhật thành công" : "Thêm người dùng thành công");
    } catch (error) {
      toast.error("Lỗi khi lưu người dùng");
    }
  };

  const ITEMS_PER_PAGE = 5;

  const enrichedUsers = useMemo(() => {
    return users.map((user) => {
      const uid = user._id ?? (user as any)?.id;
      const failedCount = orderCountsFailed[uid] || 0;
  
      let dynamicStatus: typeof user.status = user.status;
      if (failedCount === 1) dynamicStatus = "pump_1";
      else if (failedCount === 2) dynamicStatus = "pump_2";
      else if (failedCount >= 3) dynamicStatus = "pump_multi";
  
      return { ...user, status: dynamicStatus };
    });
  }, [users, orderCountsFailed]);
  

  // 🔧 Fixed getDisplayAddress function
  const getDisplayAddress = (user: User): string => {
    if (!user.address || !Array.isArray(user.address) || user.address.length === 0) {
      return "Chưa có địa chỉ";
    }

    // Tìm địa chỉ mặc định hoặc lấy địa chỉ đầu tiên
    const defaultAddress = user.address.find((addr: any) => addr.isDefault);
    const addressToShow = defaultAddress || user.address[0];

    if (!addressToShow) return "Chưa có địa chỉ";

    // Xây dựng chuỗi địa chỉ đầy đủ - bao gồm tất cả các trường
    const parts = [];
    if (addressToShow.street) parts.push(addressToShow.street);
    if (addressToShow.ward) parts.push(addressToShow.ward);
    if (addressToShow.district) parts.push(addressToShow.district); // 🔧 Đã thêm district
    if (addressToShow.province) parts.push(addressToShow.province);

    return parts.length > 0 ? parts.join(", ") : "Chưa có địa chỉ";
  };

  const filteredUsers = useMemo(() => {
    const filtered = enrichedUsers.filter((user) => {
      const searchLower = search.toLowerCase();
      const displayAddress = getDisplayAddress(user);

      const matchSearch =
        user.name?.toLowerCase().includes(searchLower) ||
        user.phone?.toLowerCase().includes(searchLower) ||
        user.email?.toLowerCase().includes(searchLower) ||
        displayAddress.toLowerCase().includes(searchLower) ||
        user.role?.toLowerCase().includes(searchLower);

      const matchStatus = status === "all" || user.status === status;
      const matchRole = roleFilter === "all" || user.role === roleFilter;

      return matchSearch && matchStatus && matchRole;
    });

return filtered.sort((a, b) => {
  // inactive xuống cuối
  if (a.status === "inactive" && b.status !== "inactive") return 1;
  if (a.status !== "inactive" && b.status === "inactive") return -1;

  const aTotal = orderCountsAll[getUserId(a)] ?? 0;
  const bTotal = orderCountsAll[getUserId(b)] ?? 0;
  return bTotal - aTotal;
});
  }, [enrichedUsers, search, status, roleFilter]);

  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);

  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredUsers.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredUsers, currentPage]);

  useEffect(() => {
    const fetchCounts = async () => {
      const countsAll: Record<string, number> = {};
      const countsFailed: Record<string, number> = {};
  
      await Promise.all(
        users.map(async (user) => {
          try {
            const id = user?._id ?? (user as any)?.id;
            if (!id) return;
  
            // Tổng tất cả đơn
            const resAll = await fetch(`/api/user/${id}/orders-count?type=all`, { cache: "no-store" });
            const dataAll = await resAll.json();
            const total = dataAll.count ?? 0;
            countsAll[id] = total;
  
            // Chỉ cancelled/failed (mặc định API)
            const resFailed = await fetch(`/api/user/${id}/orders-count`, { cache: "no-store" });
            const dataFailed = await resFailed.json();
            const failed = dataFailed.count ?? 0;
            countsFailed[id] = failed;
  
            // Quy tắc inactive: dựa trên **tổng** (không phải failed)
            if (total >= 3 && user.status === "active") {
              await fetch(`/api/user/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  name: user.name,
                  phone: user.phone,
                  email: user.email,
                  role: user.role,
                  status: "inactive",
                  address: user.address,
                }),
              });
            }
          } catch (err) {
            console.error("Lỗi khi xử lý user:", user?.name, err);
          }
        })
      );
  
      setOrderCountsAll(countsAll);
      setOrderCountsFailed(countsFailed);
    };
  
    if (users.length > 0) fetchCounts();
  }, [users]);
  
  
  useEffect(() => {
    setCurrentPage(1);
  }, [search, status, roleFilter]);
  
  function displayPhone(phone?: string) {
    return phone?.startsWith("+84") ? "0" + phone.slice(3) : phone || "";
  }

  return (
    <>
      <section className="p-4 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-h3 font-semibold text-gray-800">Quản lý tài khoản</h1>
  
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <SearchInput
              value={search}
              placeholder="Tìm theo tên, email..."
              onChange={setSearch}
            />
            <StatusFilter
              value={status}
              onChange={(val) =>
                setStatus(
                  val as
                    | "all"
                    | "active"
                    | "inactive"
                    | "pump_1"
                    | "pump_2"
                    | "pump_multi"
                )
              }
              options={[
                { label: "Tất cả trạng thái", value: "all" },
                { label: "Hoạt động", value: "active" },
                { label: "Tạm ngưng", value: "inactive" },
                { label: "Bơm 1 đơn", value: "pump_1" },
                { label: "Bơm 2 đơn", value: "pump_2" },
                { label: "Bơm nhiều đơn", value: "pump_multi" },
              ]}
            />
            <RoleFilter value={roleFilter} onChange={setRoleFilter} />
          </div>
        </div>
  
        <div className="flex justify-end">
          <button
            onClick={() => {
              setSelectedUser(null);
              setShowModal(true);
            }}
            className="px-4 py-2 text-sm bg-[#960130] text-white rounded-md hover:bg-[#B3123D]"
          >
            + Thêm tài khoản
          </button>
        </div>
  
        <div className="bg-white rounded-md shadow-[0_4px_12px_rgba(0,0,0,0.1)] p-4 space-y-4">
          <h1 className="text-lg font-semibold mb-4">Danh sách tài khoản</h1>
  
          <div className="hidden lg:grid grid-cols-[40px_3fr_2.5fr_2fr_1.5fr_1.5fr_110px] gap-4 px-2 py-3 bg-[#F9F9F9] rounded-md font-semibold text-gray-800 text-sm">
            <div>STT</div>
            <div>Họ tên</div>
            <div>Số điện thoại</div>
            <div>Vai trò</div>
            <div>Đơn hàng</div>
            <div>Trạng thái</div>
            <div className="text-center">Thao tác</div>
          </div>
  
          {paginatedUsers.length === 0 ? (
            <div className="py-10">
              <NoData message="Không tìm thấy tài khoản nào với bộ lọc hiện tại." />
            </div>
          ) : (
            <>
              {paginatedUsers.map((user, index) => {
                const stt = (currentPage - 1) * ITEMS_PER_PAGE + index + 1;
                const displayAddress = getDisplayAddress(user);

                const uid = getUserId(user);
              const failed = orderCountsFailed[uid] ?? 0;


                return (
                  <div
                    key={user.id ?? index}
                    className="hidden lg:grid grid-cols-[40px_3fr_2fr_2fr_1.5fr_1.5fr_110px] gap-4 px-2 py-3 items-center border-b border-gray-200 text-sm"
                  >
                    <div className="text-gray-700">{stt}</div>
                
                    <div className="flex flex-col">
                      <span className="font-medium max-w-[200px] line-clamp-1">{user.name}</span>
                      <span className="text-xs text-gray-500 max-w-[200px] line-clamp-1">{user.email}</span>
                      <span className="text-xs text-gray-500 max-w-[200px] line-clamp-1" title={displayAddress}>
                        {displayAddress}
                      </span>
                    </div>

                    <div className="break-words whitespace-normal text-gray-600 text-xs max-w-xs max-w-[200px] line-clamp-1">
                      {displayPhone(user.phone)}
                    </div>

                    <div>
                      <span
                        className={clsx(
                          "inline-block max-w-xs px-3 py-1 rounded-full text-xs font-semibold leading-tight capitalize whitespace-normal break-words text-center",
                          {
                            "bg-gray-100 text-gray-700": user.role === "customer",
                            "bg-red-100 text-red-700": user.role === "admin",
                            "bg-purple-100 text-purple-700": user.role === "product-lead",
                            "bg-yellow-100 text-yellow-800": user.role === "content-lead",
                          }
                        )}
                      >
                        {roleMap[user.role as keyof typeof roleMap]}
                      </span>
                    </div>

                    {/* <div className="font-medium text-[color:var(--primary)] bg-[color:var(--primary)/10] px-2 py-1 rounded">
                      {user.orderCount}
                    </div> */}

<div className="font-medium text-[color:var(--primary)] bg-[color:var(--primary)/10] px-2 py-1 rounded">
  {orderCountsAll[getUserId(user)] ?? 0}
</div>

                    <div className="">
                      {/* <span
                        className={clsx(
                          "px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap",
                          orderCounts[user._id!] === 1
                            ? "bg-yellow-100 text-yellow-700"
                            : orderCounts[user._id!] === 2
                            ? "bg-orange-100 text-orange-700"
                            : orderCounts[user._id!] >= 3
                            ? "bg-red-800 text-white"
                            : user.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-600"
                        )}
                      >
                      {orderCounts[user._id!] === 1 ? (
                        <>
                          <i className="bx bx-error-alt" />
                          Đã bơm 1 đơn
                        </>
                      ) : orderCounts[user._id!] === 2 ? (
                        <>
                          <i className="bx bx-error-alt" />
                          Đã bơm 2 đơn
                        </>
                      ) : orderCounts[user._id!] >= 3 ? (
                        <>
                          <i className="bx bx-error-alt" />
                          Bơm nhiều đơn
                        </>
                      ) : user.status === "active" ? (
                        "Hoạt động"
                      ) : (
                        "Tạm ngưng"
                      )}
                      </span> */}
                      <span
  className={clsx(
    "px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap",
    failed === 1
      ? "bg-yellow-100 text-yellow-700"
      : failed === 2
      ? "bg-orange-100 text-orange-700"
      : failed >= 3
      ? "bg-red-800 text-white"
      : user.status === "active"
      ? "bg-green-100 text-green-700"
      : "bg-red-100 text-red-600"
  )}
>
  {failed === 1 ? (
    <> <i className="bx bx-error-alt" /> Bơm 1 đơn </>
  ) : failed === 2 ? (
    <> <i className="bx bx-error-alt" /> Bơm 2 đơn </>
  ) : failed >= 3 ? (
    <> <i className="bx bx-error-alt" /> Bơm nhiều đơn </>
  ) : user.status === "active" ? (
    "Hoạt động"
  ) : (
    "Tạm ngưng"
  )}
</span>
                    </div>
                
                    <div className="flex gap-2 justify-center">
                      <button
                        className="bg-yellow-400 hover:bg-yellow-500 text-black px-3 py-1.5 rounded-md transition inline-flex items-center justify-center"
                        onClick={() => {
                          setSelectedUser(user);
                          setShowModal(true);
                        }}
                        title="Chỉnh sửa"
                      >
                        <i className="bx bx-pencil text-lg" />
                      </button>
                      <button
                       className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-3 py-2 rounded-md transition inline-flex items-center justify-center"
                        onClick={() => handleViewOrders(user)}
                        title="Xem đơn hàng"
                      >
                     <i className="bx bx-receipt text-lg" />
                      </button>
                    </div>
                  </div>                
                );
              })}
            </>
          )}
        </div>
  
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
  
        <UserModal
          users={[]} isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            setSelectedUser(null);
          } }
          onSave={handleSave}
          {...(selectedUser && { initialData: selectedUser })}        
          />

        <UserOrdersModal
          isOpen={showOrdersModal}
          onClose={() => {
            setShowOrdersModal(false);
            setOrdersUser(null);
            setOrders([]);
          }}
          userName={ordersUser?.name || "Không rõ"}
          orders={orders}
        />
      </section>
    </>
  );
}