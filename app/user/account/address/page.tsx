'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import { 
  MapPin, Plus, Edit2, Trash2, Save, X, User, Phone, 
  CheckCircle, Star, AlertTriangle, ChevronDown, Loader2,
  ChevronLeft, ChevronRight
} from 'lucide-react';

interface Address {
  _id: string;
  fullName: string;
  phone: string;
  province: string;
  district?: string;
  ward: string;
  street: string;
  isDefault: boolean;
}

interface AddressForm {
  fullName: string;
  phone: string;
  province: string;
  district?: string;
  ward: string;
  street: string;
  isDefault: boolean;
}

interface LocationOption {
  code: string;
  name: string;
  codename: string;
  districtName?: string;
}

export default function AddressPage() {
  const { data: session, status } = useSession();
  
  // State management
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const addressesPerPage = 4;
  
  // Location data
  const [provinces, setProvinces] = useState<LocationOption[]>([]);
  const [wards, setWards] = useState<LocationOption[]>([]);
  const [editWards, setEditWards] = useState<LocationOption[]>([]);
  const [loadingWards, setLoadingWards] = useState(false);
  const [loadingEditWards, setLoadingEditWards] = useState(false);

  const [addressForm, setAddressForm] = useState<AddressForm>({
    fullName: '', phone: '', province: '', district: '', ward: '', street: '', isDefault: false
  });
  
  const [editForm, setEditForm] = useState<AddressForm>({
    fullName: '', phone: '', province: '', district: '', ward: '', street: '', isDefault: false
  });

  // Memoized sorted addresses - Default address always first
  const sortedAddresses = useMemo(() => {
    return [...addresses].sort((a, b) => {
      // Default address comes first
      if (a.isDefault && !b.isDefault) return -1;
      if (!a.isDefault && b.isDefault) return 1;
      // Then sort by creation order (assuming _id reflects creation time)
      return 0;
    });
  }, [addresses]);

  // Pagination calculations with sorted addresses
  const totalPages = Math.ceil(sortedAddresses.length / addressesPerPage);
  const startIndex = (currentPage - 1) * addressesPerPage;
  const endIndex = startIndex + addressesPerPage;
  const currentAddresses = sortedAddresses.slice(startIndex, endIndex);

  // Reset to first page when addresses change
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [sortedAddresses.length, currentPage, totalPages]);

  // Get current user - Memoized to prevent unnecessary re-renders
  const getUserInfo = useCallback(() => {
    if (session?.user) {
      const sessionUser = session.user as any;
      return {
        id: sessionUser.id || sessionUser._id,
        phone: sessionUser.phone,
        email: sessionUser.email,
        name: sessionUser.name || sessionUser.username,
        provider: sessionUser.provider
      };
    } else if (typeof window !== 'undefined') {
      const localUser = localStorage.getItem('user');
      if (localUser) {
        try {
          const userData = JSON.parse(localUser);
          return {
            id: userData._id || userData.id,
            phone: userData.phone,
            email: userData.email,
            name: userData.username || userData.fullName || userData.name,
            provider: userData.provider || 'manual'
          };
        } catch (error) {
          console.error('Error parsing local user:', error);
          return null;
        }
      }
    }
    return null;
  }, [session]);

  useEffect(() => {
    const user = getUserInfo();
    setCurrentUser(user);
  }, [getUserInfo]);

  // Load provinces and fetch addresses
  useEffect(() => {
    loadProvinces();
  }, []);

  useEffect(() => {
    if (currentUser?.id) {
      fetchAddresses();
    } else if (status !== 'loading') {
      setLoading(false);
    }
  }, [currentUser, status]);

  // API calls - Optimized with better error handling
  const loadProvinces = useCallback(async () => {
    try {
      const response = await fetch('/api/user/location?type=provinces');
      if (!response.ok) throw new Error('Failed to load provinces');
      
      const result = await response.json();
      if (result.success && Array.isArray(result.data)) {
        setProvinces(result.data);
      } else {
        console.error('Invalid provinces data:', result);
        setProvinces([]);
      }
    } catch (error) {
      console.error('Error loading provinces:', error);
      setProvinces([]);
    }
  }, []);

  const loadWards = useCallback(async (provinceCode: string, isEdit = false) => {
    if (!provinceCode) {
      if (isEdit) setEditWards([]);
      else setWards([]);
      return;
    }

    try {
      if (isEdit) {
        setLoadingEditWards(true);
      } else {
        setLoadingWards(true);
      }
      
      const response = await fetch(`/api/user/location?type=wards&province=${provinceCode}`);
      if (!response.ok) throw new Error('Failed to load wards');
      
      const result = await response.json();
      
      if (result.success && Array.isArray(result.data)) {
        if (isEdit) {
          setEditWards(result.data);
        } else {
          setWards(result.data);
        }
      } else {
        if (isEdit) {
          setEditWards([]);
        } else {
          setWards([]);
        }
        console.error('Failed to load wards:', result.error);
      }
    } catch (error) {
      console.error('Error loading wards:', error);
      if (isEdit) {
        setEditWards([]);
      } else {
        setWards([]);
      }
    } finally {
      if (isEdit) {
        setLoadingEditWards(false);
      } else {
        setLoadingWards(false);
      }
    }
  }, []);

  const fetchAddresses = useCallback(async () => {
    if (!currentUser?.id) return;

    try {
      setLoading(true);
      const token = localStorage.getItem('token') || '';
      const response = await fetch(`/api/user/address?userId=${currentUser.id}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && Array.isArray(result.addresses)) {
          const mappedAddresses = result.addresses.map((addr: any) => ({
            _id: addr._id,
            fullName: addr.fullName || '',
            phone: addr.phone || '',
            province: addr.province || '',
            district: addr.district || '',
            ward: addr.ward || '',
            street: addr.street || addr.detail || '',
            isDefault: Boolean(addr.isDefault)
          }));
          setAddresses(mappedAddresses);
        } else {
          console.warn('Invalid address data:', result);
          setAddresses([]);
        }
      } else {
        const errorResult = await response.json().catch(() => ({}));
        console.error('Failed to fetch addresses:', errorResult);
        setErrorMessage(errorResult.message || 'Không thể tải địa chỉ');
        setAddresses([]);
      }
    } catch (error) {
      console.error('Fetch addresses error:', error);
      setErrorMessage('Lỗi kết nối khi tải địa chỉ');
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  }, [currentUser?.id]);

  // Form handlers - Optimized
  const handleProvinceChange = useCallback((provinceCode: string, formType: 'add' | 'edit') => {
    const province = provinces.find(p => p.code === provinceCode);
    const provinceName = province?.name || '';
    
    if (formType === 'add') {
      setAddressForm(prev => ({ ...prev, province: provinceName, district: '', ward: '' }));
      setWards([]);
      if (provinceCode) loadWards(provinceCode, false);
    } else {
      setEditForm(prev => ({ ...prev, province: provinceName, district: '', ward: '' }));
      setEditWards([]);
      if (provinceCode) loadWards(provinceCode, true);
    }
  }, [provinces, loadWards]);

  const handleWardChange = useCallback((wardCode: string, formType: 'add' | 'edit') => {
    const wardList = formType === 'add' ? wards : editWards;
    const ward = wardList.find(w => w.code === wardCode);
    const wardName = ward?.name || '';
    const districtName = ward?.districtName || '';
    
    if (formType === 'add') {
      setAddressForm(prev => ({ ...prev, ward: wardName, district: districtName }));
    } else {
      setEditForm(prev => ({ ...prev, ward: wardName, district: districtName }));
    }
  }, [wards, editWards]);

  // Validation - Optimized regex
  const phoneRegex = /^[0-9+\-\s()]{10,15}$/;
  
  const validateForm = useCallback((form: AddressForm) => {
    setErrorMessage('');
    
    const trimmedFullName = form.fullName.trim();
    const trimmedPhone = form.phone.trim();
    const trimmedStreet = form.street.trim();
    
    if (!trimmedFullName) {
      setErrorMessage('Vui lòng nhập họ và tên');
      return false;
    }
    if (!trimmedPhone) {
      setErrorMessage('Vui lòng nhập số điện thoại');
      return false;
    }
    if (!phoneRegex.test(trimmedPhone.replace(/\s/g, ''))) {
      setErrorMessage('Số điện thoại không hợp lệ');
      return false;
    }
    if (!form.province) {
      setErrorMessage('Vui lòng chọn tỉnh/thành phố');
      return false;
    }
    if (!form.ward) {
      setErrorMessage('Vui lòng chọn phường/xã');
      return false;
    }
    if (!trimmedStreet) {
      setErrorMessage('Vui lòng nhập địa chỉ cụ thể');
      return false;
    }
    return true;
  }, [phoneRegex]);

  // API operations - Optimized with better error handling
  const makeAPIRequest = useCallback(async (url: string, options: RequestInit) => {
    const token = localStorage.getItem('token') || '';
    return fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...options.headers
      }
    });
  }, []);

  const handleAddAddress = useCallback(async () => {
    if (!validateForm(addressForm) || !currentUser?.id) return;

    try {
      setSaving(true);
      setErrorMessage('');
      
      const response = await makeAPIRequest(`/api/user/address?userId=${currentUser.id}`, {
        method: 'POST',
        body: JSON.stringify(addressForm)
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        await fetchAddresses();
        setShowAddForm(false);
        setAddressForm({ fullName: '', phone: '', province: '', district: '', ward: '', street: '', isDefault: false });
        setWards([]);
        showSuccessMessage('Thêm địa chỉ thành công!');
        
        // Reset to first page if needed
        if (sortedAddresses.length > 0 && addressForm.isDefault) {
          setCurrentPage(1);
        }
      } else {
        setErrorMessage(result.message || 'Không thể thêm địa chỉ');
      }
    } catch (error) {
      console.error('Add address error:', error);
      setErrorMessage('Lỗi kết nối khi thêm địa chỉ');
    } finally {
      setSaving(false);
    }
  }, [validateForm, addressForm, currentUser?.id, makeAPIRequest, fetchAddresses, sortedAddresses.length]);

  const handleEditAddress = useCallback(async (addressId: string) => {
    if (!validateForm(editForm) || !currentUser?.id) return;

    try {
      setSaving(true);
      setErrorMessage('');
      
      const response = await makeAPIRequest(`/api/user/address?userId=${currentUser.id}`, {
        method: 'PUT',
        body: JSON.stringify({ addressId, ...editForm })
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        await fetchAddresses();
        setEditingId(null);
        setEditWards([]);
        showSuccessMessage('Cập nhật thành công!');
        
        // Reset to first page if this address became default
        if (editForm.isDefault) {
          setCurrentPage(1);
        }
      } else {
        setErrorMessage(result.message || 'Không thể cập nhật địa chỉ');
      }
    } catch (error) {
      console.error('Edit address error:', error);
      setErrorMessage('Lỗi kết nối khi cập nhật địa chỉ');
    } finally {
      setSaving(false);
    }
  }, [validateForm, editForm, currentUser?.id, makeAPIRequest, fetchAddresses]);

  const handleDeleteAddress = useCallback(async (addressId: string) => {
    if (!confirm('Bạn có chắc muốn xóa địa chỉ này?') || !currentUser?.id) return;

    try {
      setDeleting(addressId);
      setErrorMessage('');
      
      const response = await makeAPIRequest(`/api/user/address?userId=${currentUser.id}`, {
        method: 'DELETE',
        body: JSON.stringify({ addressId })
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        await fetchAddresses();
        showSuccessMessage('Xóa địa chỉ thành công!');
        
        // Adjust current page if necessary
        const newTotalPages = Math.ceil((sortedAddresses.length - 1) / addressesPerPage);
        if (currentPage > newTotalPages && newTotalPages > 0) {
          setCurrentPage(newTotalPages);
        }
      } else {
        setErrorMessage(result.message || 'Không thể xóa địa chỉ');
      }
    } catch (error) {
      console.error('Delete address error:', error);
      setErrorMessage('Lỗi kết nối khi xóa địa chỉ');
    } finally {
      setDeleting(null);
    }
  }, [currentUser?.id, makeAPIRequest, fetchAddresses, sortedAddresses.length, addressesPerPage, currentPage]);

  const startEditing = useCallback(async (address: Address) => {
    setEditingId(address._id);
    setEditForm({ ...address });
    setErrorMessage('');
    setEditWards([]);

    const province = provinces.find(p => p.name === address.province);
    if (province) {
      await loadWards(province.code, true);
    }
  }, [provinces, loadWards]);

  const cancelEditing = useCallback(() => {
    setEditingId(null);
    setEditWards([]);
    setErrorMessage('');
  }, []);

  const cancelAdding = useCallback(() => {
    setShowAddForm(false);
    setAddressForm({ fullName: '', phone: '', province: '', district: '', ward: '', street: '', isDefault: false });
    setWards([]);
    setErrorMessage('');
  }, []);

  const showSuccessMessage = useCallback((message: string) => {
    setSuccessMessage(message);
    setShowSuccess(true);
    const timer = setTimeout(() => setShowSuccess(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Pagination handlers - Optimized
  const goToPage = useCallback((page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  }, [totalPages]);

  const goToPreviousPage = useCallback(() => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
    }
  }, [currentPage]);

  const goToNextPage = useCallback(() => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
    }
  }, [currentPage, totalPages]);

  // Memoized components for better performance
  const LocationSelector = React.memo(({ form, formType }: { form: AddressForm; formType: 'add' | 'edit' }) => {
    const isLoadingWards = formType === 'add' ? loadingWards : loadingEditWards;
    const wardList = formType === 'add' ? wards : editWards;
    
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Tỉnh/Thành phố *</label>
          <div className="relative">
            <select
              value={provinces.find(p => p.name === form.province)?.code || ''}
              onChange={(e) => handleProvinceChange(e.target.value, formType)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#960130] focus:border-[#960130] appearance-none bg-white transition-colors duration-200"
            >
              <option value="">Chọn tỉnh/thành phố</option>
              {provinces.map((province) => (
                <option key={province.code} value={province.code}>{province.name}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Phường/Xã *</label>
          <div className="relative">
            <select
              value={wardList.find(w => w.name === form.ward)?.code || ''}
              onChange={(e) => handleWardChange(e.target.value, formType)}
              disabled={!form.province || isLoadingWards}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#960130] focus:border-[#960130] appearance-none bg-white disabled:bg-gray-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              <option value="">Chọn phường/xã</option>
              {wardList.map((ward) => (
                <option key={ward.code} value={ward.code}>{ward.name}</option>
              ))}
            </select>
            {isLoadingWards ? (
              <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#960130] animate-spin" />
            ) : (
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            )}
          </div>
        </div>
      </div>
    );
  });

  LocationSelector.displayName = 'LocationSelector';

  // Optimized pagination component
  const PaginationControls = React.memo(() => {
    if (totalPages <= 1) return null;

    const getPageNumbers = () => {
      const pages = [];
      const maxVisiblePages = 5;
      
      if (totalPages <= maxVisiblePages) {
        for (let i = 1; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        if (currentPage <= 3) {
          pages.push(1, 2, 3, 4, '...', totalPages);
        } else if (currentPage >= totalPages - 2) {
          pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
        } else {
          pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
        }
      }
      
      return pages;
    };

    return (
      <div className="flex items-center justify-center gap-2 mt-6">
        <button
          onClick={goToPreviousPage}
          disabled={currentPage === 1}
          className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-[#B3123D] hover:text-white hover:border-[#B3123D] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-400 disabled:hover:border-gray-300 transition-colors duration-200"
          aria-label="Trang trước"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Trước</span>
        </button>

        {getPageNumbers().map((page, index) => (
          <React.Fragment key={index}>
            {page === '...' ? (
              <span className="px-2 py-1 text-gray-400">...</span>
            ) : (
              <button
                onClick={() => goToPage(page as number)}
                className={`px-3 py-2 text-sm rounded-lg transition-colors duration-200 ${
                  currentPage === page
                    ? 'bg-[#960130] text-white border border-[#960130]'
                    : 'border border-gray-300 hover:bg-[#B3123D] hover:text-white hover:border-[#B3123D]'
                }`}
                aria-label={`Trang ${page}`}
                aria-current={currentPage === page ? 'page' : undefined}
              >
                {page}
              </button>
            )}
          </React.Fragment>
        ))}

        <button
          onClick={goToNextPage}
          disabled={currentPage === totalPages}
          className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-[#B3123D] hover:text-white hover:border-[#B3123D] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-400 disabled:hover:border-gray-300 transition-colors duration-200"
          aria-label="Trang sau"
        >
          <span className="hidden sm:inline">Sau</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    );
  });

  PaginationControls.displayName = 'PaginationControls';

  // Loading state
  if (status === 'loading' || loading) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-md">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="border rounded-lg p-4">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-md text-center">
        <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
        <p className="text-gray-500 text-lg">Không tìm thấy thông tin người dùng</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 px-4 py-2 bg-[#960130] text-white rounded-lg hover:bg-[#B3123D] transition-colors duration-200"
        >
          Tải lại
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-4 sm:p-2 max-w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Địa chỉ</h2>
          <p className="text-sm text-gray-500">Quản lý địa chỉ của bạn</p>
        </div>
        <button
          onClick={() => { 
            setShowAddForm(true); 
            setErrorMessage(''); 
          }}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-[#960130] text-white rounded-lg hover:bg-[#B3123D] transition-colors duration-200 text-sm font-medium"
          aria-label="Thêm địa chỉ mới"
        >
          <Plus className="w-4 h-4" />
          Thêm địa chỉ
        </button>
      </div>

      {/* Messages */}
      {showSuccess && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3" role="alert">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
          <span className="text-green-800 text-sm">{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3" role="alert">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <span className="text-red-800 text-sm">{errorMessage}</span>
        </div>
      )}

      {/* Add Form */}
      {showAddForm && (
        <div className="mb-6 p-4 sm:p-6 border border-[#960130] rounded-lg bg-red-50">
          <h3 className="text-lg font-semibold mb-4">Thêm địa chỉ mới</h3>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4" />Họ và tên *
                </label>
                <input
                  type="text"
                  value={addressForm.fullName}
                  onChange={(e) => setAddressForm(prev => ({ ...prev, fullName: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#960130] focus:border-[#960130] transition-colors duration-200"
                  placeholder="Nhập họ và tên"
                  maxLength={100}
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4" />Số điện thoại *
                </label>
                <input
                  type="tel"
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#960130] focus:border-[#960130] transition-colors duration-200"
                  placeholder="Nhập số điện thoại"
                  maxLength={15}
                />
              </div>
            </div>

            <LocationSelector form={addressForm} formType="add" />

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4" />Địa chỉ cụ thể *
              </label>
              <textarea
                value={addressForm.street}
                onChange={(e) => setAddressForm(prev => ({ ...prev, street: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#960130] focus:border-[#960130] resize-none transition-colors duration-200"
                placeholder="Nhập số nhà, tên đường..."
                rows={3}
                maxLength={200}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="default-add"
                checked={addressForm.isDefault}
                onChange={(e) => setAddressForm(prev => ({ ...prev, isDefault: e.target.checked }))}
                className="w-4 h-4 text-[#960130] border-gray-300 rounded focus:ring-[#960130]"
              />
              <label htmlFor="default-add" className="text-sm text-gray-700 cursor-pointer">
                Đặt làm địa chỉ mặc định
              </label>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 mt-4">
            <button
              onClick={handleAddAddress}
              disabled={saving}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-[#960130] text-white rounded-lg hover:bg-[#B3123D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
            <button
              onClick={cancelAdding}
              className="flex items-center justify-center gap-2 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            >
              <X className="w-4 h-4" />
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* Address List */}
      {sortedAddresses.length === 0 ? (
        <div className="text-center py-12">
          <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg mb-2">Chưa có địa chỉ nào</p>
          <p className="text-gray-400 text-sm">Thêm địa chỉ đầu tiên để dễ dàng đặt hàng</p>
        </div>
      ) : (
        <>
          {/* Address Grid - 2 per row, default address always shows first */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            {currentAddresses.map((address, index) => (
              <div 
                key={address._id} 
                className={`border rounded-lg p-4 hover:shadow-md transition-all duration-200 bg-white ${
                  address.isDefault ? 'border-[#960130] bg-red-50' : 'border-gray-200'
                }`}
              >
                {editingId === address._id ? (
                  // Edit Form
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editForm.fullName}
                        onChange={(e) => setEditForm(prev => ({ ...prev, fullName: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#960130] focus:border-[#960130] transition-colors duration-200"
                        placeholder="Họ và tên"
                        maxLength={100}
                      />
                      <input
                        type="tel"
                        value={editForm.phone}
                        onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#960130] focus:border-[#960130] transition-colors duration-200"
                        placeholder="Số điện thoại"
                        maxLength={15}
                      />
                    </div>

                    <LocationSelector form={editForm} formType="edit" />

                    <textarea
                      value={editForm.street}
                      onChange={(e) => setEditForm(prev => ({ ...prev, street: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#960130] focus:border-[#960130] resize-none transition-colors duration-200"
                      rows={3}
                      placeholder="Địa chỉ cụ thể"
                      maxLength={200}
                    />

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id={`default-edit-${address._id}`}
                        checked={editForm.isDefault}
                        onChange={(e) => setEditForm(prev => ({ ...prev, isDefault: e.target.checked }))}
                        className="w-4 h-4 text-[#960130] border-gray-300 rounded focus:ring-[#960130]"
                      />
                      <label htmlFor={`default-edit-${address._id}`} className="text-sm text-gray-700 cursor-pointer">
                        Đặt làm địa chỉ mặc định
                      </label>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        onClick={() => handleEditAddress(address._id)}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 px-3 py-2 bg-[#960130] text-white rounded-lg hover:bg-[#B3123D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 text-sm"
                      >
                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {saving ? 'Đang lưu...' : 'Lưu'}
                      </button>
                      <button
                        onClick={cancelEditing}
                        className="flex items-center justify-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors duration-200 text-sm"
                      >
                        <X className="w-4 h-4" />
                        Hủy
                      </button>
                    </div>
                  </div>
                ) : (
               // Display Mode
<div className="h-full flex flex-col">
  <div className="flex justify-between items-start mb-4 flex-1">
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className="font-semibold text-gray-800 text-base truncate">
          {address.fullName}
        </span>
        {address.isDefault && (
          <span className="flex items-center gap-1 text-xs sm:text-sm bg-[#960130] text-white px-2 py-0.5 rounded-full whitespace-nowrap">
            <Star className="w-4 h-4 fill-current" />
            Mặc định
          </span>
        )}
      </div>

      <div className="text-gray-700 space-y-2 text-sm sm:text-base">
        <p className="flex items-center gap-2">
          <Phone className="w-4 h-4 flex-shrink-0" />
          <span>{address.phone}</span>
        </p>
        <p className="flex items-start gap-2">
          <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span className="leading-relaxed break-words">
            {address.street}, {address.ward}
            {address.district && `, ${address.district}`}, {address.province}
          </span>
        </p>
      </div>
    </div>
  </div>

  {/* Actions */}
  <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-gray-200">
    <button
      onClick={() => startEditing(address)}
      className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-[#960130] hover:bg-gray-50 rounded-md transition-colors"
    >
      <Edit2 className="w-4 h-4" /> Sửa
    </button>
    <button
      onClick={() => handleDeleteAddress(address._id)}
      disabled={deleting === address._id}
      className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-md disabled:opacity-50 transition-colors"
    >
      {deleting === address._id ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Trash2 className="w-4 h-4" />
      )}
      Xóa
    </button>
  </div>
</div>

                )}
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          <PaginationControls />

          {/* Address count info
          <div className="text-center mt-4">
            <p className="text-sm text-gray-500">
              Hiển thị {startIndex + 1}-{Math.min(endIndex, sortedAddresses.length)} của {sortedAddresses.length} địa chỉ
              {sortedAddresses.some(addr => addr.isDefault) && (
                <span className="text-[#960130] ml-1">(Địa chỉ mặc định hiển thị đầu tiên)</span>
              )}
            </p>
          </div> */}
        </>
      )}
    </div>
  );
}