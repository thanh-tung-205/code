'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { SquarePen , User, AlertCircle, CheckCircle } from 'lucide-react';

interface ExtendedUser {
  id?: string;
  name?: string | null;
  email?: string | null;
  username?: string;
  phone?: string;
  image?: string | null;
  provider?: string;
}

interface UserInfo {
  id?: string;
  name: string;
  email: string;
  phone: string;
  address: string[];
  provider?: string;
}

interface EditForm {
  name: string;
  email: string;
  phone: string;
}

interface UpdateMessage {
  text: string;
  type: 'success' | 'error';
}

export default function AccountInfoPage() {
  const { data: session, status, update } = useSession();
  const [userInfo, setUserInfo] = useState<UserInfo>({
    name: '',
    email: '',
    phone: '',
    address: []
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<EditForm>({
    name: '',
    email: '',
    phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [loadError, setLoadError] = useState<string>('');
  const [updateMessage, setUpdateMessage] = useState<UpdateMessage | null>(null);

  // Optimized fetch user data function
  const fetchUserData = useCallback(async (userId: string, userEmail?: string) => {
    if (!userId && !userEmail) return null;

    try {
      setLoading(true);
      setLoadError('');
      
      const queryParam = userId ? `id=${userId}` : `email=${encodeURIComponent(userEmail!)}`;
      const response = await fetch(`/api/user/information?${queryParam}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      if (data.success && data.user) {
        const userData: UserInfo = {
          id: data.user.id,
          name: data.user.name || data.user.username || '',
          email: data.user.email || '',
          phone: data.user.phone || '',
          address: data.user.address || [],
          provider: data.user.provider || 'credentials'
        };
        
        setUserInfo(userData);
        setEditForm({
          name: userData.name,
          email: userData.email,
          phone: userData.phone
        });
        return userData;
      }
    } catch (error) {
      console.error('Failed to fetch user data:', error);
      setLoadError('Không thể tải thông tin người dùng từ database');
    } finally {
      setLoading(false);
    }
    return null;
  }, []);

  // Initialize user data
  useEffect(() => {
    if (typeof window === 'undefined' || status === 'loading') return;

    const initializeUserData = async () => {
      if (status === 'authenticated' && session?.user) {
        const sessUser = session.user as ExtendedUser;
        if (sessUser.id) {
          await fetchUserData(sessUser.id, sessUser.email || '');
        } else {
          // Fallback to session data
          const userData = {
            id: '',
            name: sessUser.name || sessUser.username || '',
            email: sessUser.email || '',
            phone: sessUser.phone || '',
            address: [],
            provider: sessUser.provider || 'google'
          };
          setUserInfo(userData);
          setEditForm({
            name: userData.name,
            email: userData.email,
            phone: userData.phone
          });
        }
      } else {
        // Check localStorage for unauthenticated users
        const localUser = localStorage.getItem('user');
        if (localUser) {
          try {
            const userData = JSON.parse(localUser);
            const userId = userData._id || userData.id;
            
            if (userId) {
              await fetchUserData(userId, userData.email);
            } else {
              // Fallback to localStorage data
              const userInfoData = {
                id: userId || '',
                name: userData.fullName || userData.name || userData.username || '',
                email: userData.email || '',
                phone: userData.phone || '',
                address: userData.address || [],
                provider: userData.provider || 'credentials'
              };
              setUserInfo(userInfoData);
              setEditForm({
                name: userInfoData.name,
                email: userInfoData.email,
                phone: userInfoData.phone
              });
            }
          } catch {
            setLoadError('Dữ liệu người dùng bị lỗi');
          }
        }
      }
    };

    initializeUserData();
  }, [session, status, fetchUserData]);

  // Auto-clear update message
  useEffect(() => {
    if (updateMessage) {
      const timer = setTimeout(() => setUpdateMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [updateMessage]);

  // Validation functions
  const validatePhone = (phone: string): boolean => {
    return !phone || /^[0-9+\-\s()]{10,15}$/.test(phone.replace(/\s/g, ''));
  };

  const handleEdit = () => {
    setIsEditing(true);
    setUpdateMessage(null);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditForm({
      name: userInfo.name,
      email: userInfo.email,
      phone: userInfo.phone
    });
    setUpdateMessage(null);
  };

  const handleSave = async () => {
    setUpdateMessage(null);

    // Determine user info and account type
    let userId = (session?.user as any)?.id || userInfo.id;
    let userEmail = session?.user?.email || userInfo.email;
    let isGoogleAccount = false;

    if (session?.user) {
      isGoogleAccount = (session.user as ExtendedUser)?.provider === 'google';
    } else if (userInfo.provider) {
      isGoogleAccount = userInfo.provider === 'google';
    } else if (typeof window !== 'undefined') {
      const localUser = localStorage.getItem('user');
      if (localUser) {
        try {
          const userData = JSON.parse(localUser);
          userId = userData._id || userData.id;
          userEmail = userData.email;
          isGoogleAccount = userData.provider === 'google';
        } catch {
          // Ignore parse errors
        }
      }
    }

    // Validation for non-Google accounts
    if (!isGoogleAccount && !editForm.name.trim()) {
      setUpdateMessage({ text: 'Vui lòng nhập họ và tên', type: 'error' });
      return;
    }

    if (!validatePhone(editForm.phone)) {
      setUpdateMessage({
        text: 'Vui lòng nhập số điện thoại hợp lệ (10-15 số)',
        type: 'error',
      });
      return;
    }

    try {
      setUpdating(true);

      if (!userId) {
        setUpdateMessage({
          text: 'Không tìm thấy ID người dùng để cập nhật',
          type: 'error',
        });
        return;
      }

      // Prepare API call
      let response: Response;

      if (isGoogleAccount) {
        // Google account: only update phone
        response = await fetch('/api/user/oauth', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: userId,
            email: userEmail,
            phone: editForm.phone.trim(),
          }),
        });
      } else {
        // Manual account: update all fields
        const trimmedData = {
          name: editForm.name.trim(),
          email: editForm.email.trim(),
          phone: editForm.phone.trim()
        };

        response = await fetch(`/api/user/information?id=${userId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: trimmedData.name,
            email: trimmedData.email,
            phone: trimmedData.phone,
          }),
        });
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || errorData.message || `Lỗi ${response.status}`);
      }

      const result = await response.json();
      if (result.success === false) {
        throw new Error(result.message || 'Cập nhật thất bại');
      }

      // Fetch fresh data from database
      const freshData = await fetchUserData(userId, userEmail);
      if (!freshData) {
        throw new Error('Không thể tải dữ liệu mới từ database');
      }

      // Update localStorage
      if (typeof window !== 'undefined' && localStorage.getItem('user')) {
        try {
          const localUser = JSON.parse(localStorage.getItem('user') || '{}');
          const updatedLocalUser = {
            ...localUser,
            fullName: freshData.name,
            name: freshData.name,
            username: freshData.name,
            phone: freshData.phone,
            email: freshData.email,
            provider: freshData.provider
          };
          localStorage.setItem('user', JSON.stringify(updatedLocalUser));
        } catch (err) {
          console.error('localStorage update failed:', err);
        }
      }

      // Update NextAuth session
      if (session && update) {
        try {
          await update({
            ...session,
            user: {
              ...session.user,
              name: freshData.name,
              phone: freshData.phone,
            },
          });
        } catch (err) {
          console.error('Session update failed:', err);
        }
      }

      setIsEditing(false);
      setUpdateMessage({
        text: 'Cập nhật thông tin thành công!',
        type: 'success',
      });

    } catch (error: any) {
      console.error('Update error:', error);
      setUpdateMessage({
        text: `Có lỗi xảy ra: ${error.message}`,
        type: 'error',
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleInputChange = (field: keyof EditForm, value: string) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  // Loading state
  if (status === 'loading' || loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="animate-pulse">
          <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
            <div className="h-6 bg-gray-200 rounded w-48"></div>
          </div>
          <div className="p-6 space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start">
                <div className="h-4 bg-gray-200 rounded w-24 mr-4"></div>
                <div className="h-4 bg-gray-200 rounded flex-1"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Unauthenticated state
  const hasAnyUserData = session?.user || userInfo.name || userInfo.email;
  if (status === 'unauthenticated' && !hasAnyUserData) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="text-center py-12">
          <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Bạn chưa đăng nhập</p>
          <p className="text-gray-400 text-sm mt-2">
            Vui lòng đăng nhập để xem thông tin tài khoản
          </p>
        </div>
      </div>
    );
  }

  const isGoogleAccount = userInfo.provider === 'google';

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      
      {/* Update Message */}
      {updateMessage && (
        <div className={`mx-6 mt-6 p-4 rounded-lg border ${
          updateMessage.type === 'success' 
            ? 'bg-green-50 border-green-200 text-green-800'
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          <div className="flex items-center gap-2">
            {updateMessage.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <p className="text-sm font-medium">{updateMessage.text}</p>
          </div>
        </div>
      )}

      {/* Load Error Warning */}
      {loadError && (
        <div className="mx-6 mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800 text-sm">⚠️ {loadError}</p>
        </div>
      )}

{/* Header */}
<div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
  <h3 className="text-lg font-semibold text-gray-800">Thông tin tài khoản</h3>
  {!isEditing && (
    <button
      onClick={handleEdit}
      className="flex items-center gap-1 text-sm text-gray-600 hover:text-[#960130] transition-colors"
    >
      <SquarePen className="w-5 h-5" />
      <span>Cập nhật</span>
    </button>
  )}
</div>

{/* Content */}
<div className="px-6 py-6 space-y-4">
  {/* Name */}
  <div>
    <span className="text-gray-500 text-sm block mb-1">Họ và tên</span>
    {isEditing && !isGoogleAccount ? (
      <input
        type="text"
        value={editForm.name}
        onChange={(e) => handleInputChange("name", e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#960130] text-sm"
        placeholder="Nhập họ và tên"
        required
      />
    ) : (
      <div>
        <span className="text-gray-800 text-base font-medium">
          {userInfo.name || "Chưa có tên"}
        </span>
        {isGoogleAccount && isEditing && (
          <p className="text-xs text-gray-500 mt-1">
            Tên tài khoản Google không thể thay đổi
          </p>
        )}
      </div>
    )}
  </div>

  {/* Email */}
  <div>
    <span className="text-gray-500 text-sm block mb-1">Email</span>
    {isEditing && !isGoogleAccount ? (
      <input
        type="email"
        value={editForm.email}
        onChange={(e) => handleInputChange("email", e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#960130] text-sm"
        placeholder="Nhập email"
      />
    ) : (
      <div>
        <span className="text-gray-800 text-base block break-all">
          {userInfo.email || "Chưa có email"}
        </span>
        {isGoogleAccount && (
          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full inline-block mt-1">
            Google Account
          </span>
        )}
      </div>
    )}
  </div>

  {/* Phone */}
  <div>
    <span className="text-gray-500 text-sm block mb-1">Số điện thoại</span>
    {isEditing ? (
      <input
        type="tel"
        value={editForm.phone}
        onChange={(e) => handleInputChange("phone", e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#960130] text-sm"
        placeholder="Nhập số điện thoại"
      />
    ) : (
      <span className="text-gray-800 text-base">
        {userInfo.phone || "Chưa có số điện thoại"}
      </span>
    )}
  </div>
</div>

{/* Footer */}
{isEditing && (
  <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex gap-2 justify-end">
    <button
      onClick={handleSave}
      disabled={updating}
      className="px-4 py-2 bg-[#960130] text-white rounded-md text-sm hover:bg-[#B3123D] disabled:opacity-50"
    >
      {updating ? "Đang lưu..." : "Cập nhật"}
    </button>
    <button
      onClick={handleCancel}
      disabled={updating}
      className="px-4 py-2 border border-gray-300 text-gray-600 rounded-md text-sm hover:bg-gray-100"
    >
      Hủy
    </button>
  </div>
)}

    </div>
  );
}