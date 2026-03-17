
// File: app/admin/components/user/user-types.ts

export interface Address {
  _id?: string;
  fullName: string;
  phone: string;
  province: string;
  district?: string;
  ward: string;
  street: string;
  isDefault: boolean;
}

export interface User {
  id?: string;
  _id?: string;

 // 👇 Tách rõ 2 field
 username?: string;   // tên đăng nhập (unique, login)
 fullName?: string;   // họ tên hiển thị
 
 // 👇 name để tương thích code cũ, map sang fullName khi dùng
 name?: string;
 
  password?: string;
  phone?: string;
  email?: string;
  role?: "admin" | "product-lead" | "content-lead" | "customer";
  status?: "active" | "inactive" | "pump_1" | "pump_2" | "pump_multi";
  address?: Address[] | string; // Support both array and legacy string format
  orderCount?: number;
}

export interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (user: User) => void;
  initialData?: Partial<User> | null;
  users: User[];
}

// Legacy function for backward compatibility - parse string address to Address object
export function parseAddress(addressString?: string | Address[]): Address | null {
  // If already an array, return the default address
  if (Array.isArray(addressString)) {
    const defaultAddress = addressString.find(addr => addr.isDefault);
    return defaultAddress || addressString[0] || null;
  }

  // If string, try to parse it
  if (!addressString || typeof addressString !== 'string') {
    return null;
  }

  const parts = addressString.split(', ').map(part => part.trim());
  
  if (parts.length < 2) {
    return {
      fullName: "",
      phone: "",
      province: "",
      district: "",
      ward: "",
      street: addressString,
      isDefault: true
    };
  }

  // Try to parse as: street, ward, district, province
  const province = parts[parts.length - 1] || "";
  const district = parts.length > 3 ? parts[parts.length - 2] : "";
  const ward = parts.length > 2 ? parts[parts.length - 3] : parts[parts.length - 2] || "";
  const street = parts.slice(0, parts.length - (parts.length > 3 ? 3 : 2)).join(", ");

  return {
    fullName: "",
    phone: "",
    province,
    district,
    ward,
    street,
    isDefault: true
  };
}

// Helper function to get display address from user address
export function getDisplayAddress(user: User): string {
  if (!user.address) {
    return "Chưa có địa chỉ";
  }

  // Handle array format
  if (Array.isArray(user.address)) {
    if (user.address.length === 0) {
      return "Chưa có địa chỉ";
    }

    // Find default address or use first address
    const defaultAddress = user.address.find(addr => addr.isDefault);
    const addressToShow = defaultAddress || user.address[0];

    if (!addressToShow) return "Chưa có địa chỉ";

    // Build full address string
    const parts = [];
    if (addressToShow.street) parts.push(addressToShow.street);
    if (addressToShow.ward) parts.push(addressToShow.ward);
    if (addressToShow.district) parts.push(addressToShow.district);
    if (addressToShow.province) parts.push(addressToShow.province);

    return parts.join(", ") || "Chưa có địa chỉ";
  }

  // Handle legacy string format
  if (typeof user.address === 'string') {
    return user.address || "Chưa có địa chỉ";
  }

  return "Chưa có địa chỉ";
}

// Helper function to convert address array to string for API compatibility
export function addressArrayToString(addressArray: Address[]): string {
  if (!Array.isArray(addressArray) || addressArray.length === 0) {
    return "";
  }

  const defaultAddress = addressArray.find(addr => addr.isDefault) || addressArray[0];
  if (!defaultAddress) return "";

  const parts = [];
  if (defaultAddress.street) parts.push(defaultAddress.street);
  if (defaultAddress.ward) parts.push(defaultAddress.ward);
  if (defaultAddress.district) parts.push(defaultAddress.district);
  if (defaultAddress.province) parts.push(defaultAddress.province);

  return parts.join(", ");
}