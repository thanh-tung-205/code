'use client';
import React from 'react';
import { useSession } from 'next-auth/react';

export default function UserInfoHandler() {
  const { data: session, status } = useSession();
  
  React.useEffect(() => {
    if (status === 'loading') return;
    
    // ✅ Đăng nhập - lưu localStorage với đầy đủ thông tin từ MongoDB
    if (status === 'authenticated' && session?.user) {
      try {
        const sessionUser = session.user as any;
        
        // ✅ Validate MongoDB _id
        const isValidMongoId = sessionUser.id && 
                              !sessionUser.id.startsWith('temp_') && 
                              sessionUser.id.length === 24; // MongoDB ObjectId length
        
        if (!isValidMongoId) {
          console.warn('⚠️ Invalid or temporary MongoDB ID detected:', sessionUser.id);
          // Có thể thực hiện retry hoặc thông báo lỗi
        }
        
        const userInfo = {
          // Core user info
          _id: sessionUser.id || '',
          username: sessionUser.username || '',
          email: sessionUser.email || '',
          role: sessionUser.role || 'customer',
          provider: sessionUser.provider || 'credentials',
          providerId: sessionUser.providerId || '',
          otpVerified: sessionUser.otpVerified || false,
          status: sessionUser.status || 1,
          
          // Validation flags
          hasValidMongoId: isValidMongoId,
          isTemporary: sessionUser.id?.startsWith('temp_') || false,
          
          // Address array - đảm bảo có đầy đủ fields bao gồm district
          address: (sessionUser.address || []).map((addr: any) => ({
            _id: addr._id || '',
            fullName: addr.fullName || '',
            phone: addr.phone || '',
            province: addr.province || '',
            district: addr.district || '', 
            ward: addr.ward || '',
            street: addr.street || '',
            isDefault: addr.isDefault || false,
            fullAddress: addr.fullAddress || `${addr.street}, ${addr.ward}${addr.district ? ', ' + addr.district : ''}, ${addr.province}`
          })),
          
          // Additional fields
          phone: sessionUser.phone || '',
          password: sessionUser.password || '',
          otp: sessionUser.otp || '',
          
          // Timestamps
          createdAt: sessionUser.createdAt || '',
          updatedAt: sessionUser.updatedAt || '',
          __v: sessionUser.__v || 0,
          
          // Login tracking
          loginAt: new Date().toISOString()
        };
        
        localStorage.setItem('user', JSON.stringify(userInfo));
        
        // Enhanced logging với MongoDB ID validation
        console.log('✅ Saved user info to localStorage:', {
          _id: userInfo._id,
          username: userInfo.username,
          email: userInfo.email,
          role: userInfo.role,
          provider: userInfo.provider,
          hasValidMongoId: userInfo.hasValidMongoId,
          isTemporary: userInfo.isTemporary,
          addressCount: userInfo.address.length
        });
        
        // Nếu là temporary ID, có thể thực hiện retry
        if (!isValidMongoId && sessionUser.provider === 'google') {
          console.log('🔄 Detected temporary Google user, may need to sync with database later');
          // Có thể set up polling hoặc retry mechanism
        }
        
      } catch (error) {
        console.warn('⚠️ Failed to save to localStorage:', error);
      }
    }
        
    // ✅ Đăng xuất - xóa localStorage
    else if (status === 'unauthenticated') {
      try {
        localStorage.removeItem('user');
        console.log('✅ Cleared localStorage on logout');
      } catch (error) {
        console.warn('⚠️ Failed to clear localStorage:', error);
      }
    }
  }, [session, status]);
  
  return null;
}

// =====================================
// Enhanced helper function với MongoDB ID validation
export function getMongoIdFromStorage(): { id: string | null; isValid: boolean; isTemporary: boolean } {
  if (typeof window === 'undefined') return { id: null, isValid: false, isTemporary: false };
    
  try {
    const stored = localStorage.getItem('user');
    if (stored) {
      const parsed = JSON.parse(stored);
      const id = parsed._id || null;
      const isValid = id && !id.startsWith('temp_') && id.length === 24;
      const isTemporary = id?.startsWith('temp_') || false;
      
      return { id, isValid, isTemporary };
    }
  } catch (error) {
    console.error('❌ Error getting MongoDB _id:', error);
  }
    
  return { id: null, isValid: false, isTemporary: false };
}

// =====================================
// Hook với MongoDB ID validation
export function useMongoIdValidation() {
  const [mongoData, setMongoData] = React.useState({
    id: null as string | null,
    isValid: false,
    isTemporary: false,
    isLoaded: false
  });
  
  React.useEffect(() => {
    const loadMongoId = () => {
      const data = getMongoIdFromStorage();
      setMongoData({
        ...data,
        isLoaded: true
      });
      
      // Debug log
      if (data.id) {
        console.log('🔍 MongoDB ID Status:', {
          id: data.id,
          isValid: data.isValid,
          isTemporary: data.isTemporary,
          length: data.id.length
        });
      }
    };
    
    loadMongoId();
        
    // Listen for storage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'user') {
        loadMongoId();
      }
    };
        
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);
  
  return mongoData;
}

// =====================================
// Enhanced UserInfo interface
export interface UserInfo {
  _id: string;
  username: string;
  email: string;
  role: string;
  provider: string;
  providerId: string;
  otpVerified: boolean;
  status: number;
  address: UserAddress[];
  phone: string;
  password: string;
  otp: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  loginAt: string;
  
  // ✅ Thêm validation fields
  hasValidMongoId: boolean;
  isTemporary: boolean;
}

export interface UserAddress {
  _id: string;
  fullName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
  fullAddress?: string;
  isDefault: boolean;
}