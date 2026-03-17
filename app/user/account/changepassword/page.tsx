// 'use client';

// import React, { useState, useEffect, useCallback, useMemo } from 'react';
// import { useSession } from 'next-auth/react';
// import {Eye, EyeOff, AlertTriangle } from 'lucide-react';

// interface CurrentUser {
//   id?: string;
//   phone?: string;
//   email?: string;
//   name?: string;
//   provider?: string;
// }

// interface PasswordForm {
//   oldPassword: string;
//   newPassword: string;
//   confirmPassword: string;
// }

// interface UserInfo {
//   isGoogleAccount: boolean;
//   hasPassword: boolean;
// }

// export default function ChangePasswordPage() {
//   const { data: session, status } = useSession();
//   const [loading, setLoading] = useState(true);
//   const [updating, setUpdating] = useState(false);
//   const [showSuccess, setShowSuccess] = useState(false);
//   const [errorMessage, setErrorMessage] = useState('');
//   const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  
//   const [passwordVisibility, setPasswordVisibility] = useState({
//     old: false,
//     new: false,
//     confirm: false
//   });

//   const [passwordForm, setPasswordForm] = useState<PasswordForm>({
//     oldPassword: '',
//     newPassword: '',
//     confirmPassword: ''
//   });

//   const [userInfo, setUserInfo] = useState<UserInfo>({
//     isGoogleAccount: false,
//     hasPassword: false
//   });

//   // Memoized password validation
//   const validatePassword = useCallback((password: string): string | null => {
//     if (password.length < 6) {
//       return 'Mật khẩu phải có ít nhất 6 ký tự';
//     }
//     if (!/(?=.*[a-zA-Z])(?=.*[0-9])/.test(password)) {
//       return 'Mật khẩu phải chứa ít nhất 1 chữ cái và 1 số';
//     }
//     return null;
//   }, []);

//   // Get current user info from session or localStorage
//   const getCurrentUser = useCallback(() => {
//     // Try session first
//     if (session?.user) {
//       const sessionUser = session.user as any;
//       setCurrentUser({
//         id: sessionUser.id || sessionUser._id,
//         phone: sessionUser.phone,
//         email: sessionUser.email,
//         name: sessionUser.name || sessionUser.username,
//         provider: sessionUser.provider
//       });
//       return;
//     }

//     // Fallback to localStorage
//     if (typeof window !== 'undefined') {
//       const localUser = localStorage.getItem('user');
//       if (localUser) {
//         try {
//           const userData = JSON.parse(localUser);
//           setCurrentUser({
//             id: userData._id || userData.id,
//             phone: userData.phone,
//             email: userData.email,
//             name: userData.username || userData.fullName || userData.name,
//             provider: userData.provider || 'manual'
//           });
//         } catch (error) {
//           console.error('Error parsing local user:', error);
//           setErrorMessage('Lỗi đọc thông tin người dùng');
//         }
//       }
//     }
//   }, [session]);

//   // Check user info and permissions
//   const checkUserInfo = useCallback(async () => {
//     if (!currentUser) return;

//     try {
//       setLoading(true);
//       setErrorMessage('');
      
//       const isGoogle = currentUser.provider === 'google' || currentUser.provider === 'oauth';
//       let hasPassword = !isGoogle; // Default: manual accounts have password
      
//       if (currentUser.id) {
//         try {
//           const response = await fetch(`/api/user/information?id=${currentUser.id}`, {
//             headers: {
//               'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
//             }
//           });
//           if (response.ok) {
//             const result = await response.json();
//             hasPassword = !!result.user?.password;
//           }
//         } catch (error) {
//           console.log('Không thể kiểm tra thông tin user:', error);
//         }
//       }

//       setUserInfo({
//         isGoogleAccount: isGoogle,
//         hasPassword
//       });
//     } catch (error) {
//       console.error('Error checking user info:', error);
//       setErrorMessage('Có lỗi khi kiểm tra thông tin người dùng');
//     } finally {
//       setLoading(false);
//     }
//   }, [currentUser]);

//   // Effects
//   useEffect(() => {
//     getCurrentUser();
//   }, [getCurrentUser]);

//   useEffect(() => {
//     if (currentUser) {
//       checkUserInfo();
//     } else if (status !== 'loading') {
//       setLoading(false);
//     }
//   }, [currentUser, status, checkUserInfo]);

//   useEffect(() => {
//     if (showSuccess) {
//       const timer = setTimeout(() => setShowSuccess(false), 5000);
//       return () => clearTimeout(timer);
//     }
//   }, [showSuccess]);

//   // Memoized computed values
//   const { isCreatingPassword, isChangingPassword } = useMemo(() => ({
//     isCreatingPassword: userInfo.isGoogleAccount && !userInfo.hasPassword,
//     isChangingPassword: !userInfo.isGoogleAccount || userInfo.hasPassword
//   }), [userInfo]);

//   // Form handlers
//   const handleInputChange = useCallback((field: keyof PasswordForm, value: string) => {
//     setPasswordForm(prev => ({ ...prev, [field]: value }));
//     if (errorMessage) setErrorMessage('');
//   }, [errorMessage]);

//   const togglePasswordVisibility = useCallback((field: 'old' | 'new' | 'confirm') => {
//     setPasswordVisibility(prev => ({ ...prev, [field]: !prev[field] }));
//   }, []);

//   const resetForm = useCallback(() => {
//     setPasswordForm({
//       oldPassword: '',
//       newPassword: '',
//       confirmPassword: ''
//     });
//     setErrorMessage('');
//   }, []);

//   const handleChangePassword = useCallback(async () => {
//     if (!currentUser?.id && !currentUser?.email) {
//       setErrorMessage('Không tìm thấy thông tin người dùng');
//       return;
//     }

//     setErrorMessage('');

//     // Validation
//     if (isChangingPassword && !passwordForm.oldPassword.trim()) {
//       setErrorMessage('Vui lòng nhập mật khẩu cũ');
//       return;
//     }

//     if (!passwordForm.newPassword.trim()) {
//       setErrorMessage('Vui lòng nhập mật khẩu mới');
//       return;
//     }

//     if (!passwordForm.confirmPassword.trim()) {
//       setErrorMessage('Vui lòng xác nhận mật khẩu mới');
//       return;
//     }

//     const passwordError = validatePassword(passwordForm.newPassword);
//     if (passwordError) {
//       setErrorMessage(passwordError);
//       return;
//     }

//     if (passwordForm.newPassword !== passwordForm.confirmPassword) {
//       setErrorMessage('Mật khẩu xác nhận không khớp');
//       return;
//     }

//     if (passwordForm.oldPassword && passwordForm.oldPassword === passwordForm.newPassword) {
//       setErrorMessage('Mật khẩu mới phải khác mật khẩu cũ');
//       return;
//     }

//     try {
//       setUpdating(true);

//       const requestBody = {
//         userId: currentUser.id,
//         email: currentUser.email,
//         oldPassword: passwordForm.oldPassword || undefined,
//         newPassword: passwordForm.newPassword,
//         isGoogleAccount: userInfo.isGoogleAccount && !userInfo.hasPassword
//       };

//       const response = await fetch('/api/user/change-password', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
//         },
//         body: JSON.stringify(requestBody),
//       });

//       const result = await response.json();

//       if (response.ok && result.success) {
//         resetForm();
//         setShowSuccess(true);
        
//         // Update userInfo if Google account just created password
//         if (userInfo.isGoogleAccount && !userInfo.hasPassword) {
//           setUserInfo(prev => ({ ...prev, hasPassword: true }));
//         }
//       } else {
//         setErrorMessage(result.message || `Lỗi ${response.status}: Có lỗi xảy ra khi đổi mật khẩu`);
//       }
//     } catch (error: any) {
//       console.error('Change password error:', error);
//       setErrorMessage('Lỗi kết nối khi đổi mật khẩu');
//     } finally {
//       setUpdating(false);
//     }
//   }, [currentUser, passwordForm, userInfo, isChangingPassword, validatePassword, resetForm]);

//   // Loading state
//   if (status === 'loading' || loading) {
//     return (
//       <div className="bg-white rounded-xl p-4 lg:p-6 shadow-md">
//         <div className="animate-pulse">
//           <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
//           <div className="space-y-6">
//             {Array.from({ length: 3 }, (_, i) => (
//               <div key={i} className="flex flex-col space-y-2">
//                 <div className="h-4 bg-gray-200 rounded w-32"></div>
//                 <div className="h-10 bg-gray-200 rounded"></div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // No user found
//   if (!currentUser) {
//     return (
//       <div className="bg-white rounded-xl p-4 lg:p-6 shadow-md">
//         <div className="text-center py-8">
//           <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
//           <p className="text-gray-500 text-lg mb-2">Không tìm thấy thông tin người dùng</p>
//           <div className="text-left bg-gray-50 p-4 rounded-lg text-sm text-gray-600">
//             <p><strong>Debug info:</strong></p>
//             <p>• Session status: {status}</p>
//             <p>• Session user: {session?.user ? 'Có' : 'Không'}</p>
//             <p>• Local storage: {typeof window !== 'undefined' && localStorage.getItem('user') ? 'Có' : 'Không'}</p>
//           </div>
//           <button 
//             onClick={() => window.location.reload()} 
//             className="mt-4 px-4 py-2 bg-[#960130] text-white rounded-lg hover:bg-[#7a0126]"
//           >
//             Tải lại trang
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white rounded-xl p-4 lg:p-2">
//       {/* Header */}
//       <div className="mb-6">
//         <h2 className="text-xl font-semibold text-gray-800">
//           {isCreatingPassword ? "Tạo mật khẩu" : "Đổi mật khẩu"}
//         </h2>
//         <p className="text-gray-500 text-sm">
//           {isCreatingPassword
//             ? "Tạo mật khẩu để đăng nhập bằng email/password"
//             : "Cập nhật mật khẩu để bảo mật tài khoản"}
//         </p>
//       </div>
  
//       {/* Password Form */}
//       <div className="space-y-4">
//         {isChangingPassword && (
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Mật khẩu hiện tại <span className="text-red-500">*</span>
//             </label>
//             <div className="relative">
//               <input
//                 type={passwordVisibility.old ? "text" : "password"}
//                 value={passwordForm.oldPassword}
//                 onChange={(e) => handleInputChange("oldPassword", e.target.value)}
//                 className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#960130] text-sm"
//                 placeholder="Nhập mật khẩu hiện tại"
//               />
//               <button
//                 type="button"
//                 onClick={() => togglePasswordVisibility("old")}
//                 className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//               >
//                 {passwordVisibility.old ? (
//                   <EyeOff className="w-4 h-4" />
//                 ) : (
//                   <Eye className="w-4 h-4" />
//                 )}
//               </button>
//             </div>
//           </div>
//         )}
  
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             {isCreatingPassword ? "Mật khẩu mới" : "Nhập mật khẩu mới"}{" "}
//             <span className="text-red-500">*</span>
//           </label>
//           <div className="relative">
//             <input
//               type={passwordVisibility.new ? "text" : "password"}
//               value={passwordForm.newPassword}
//               onChange={(e) => handleInputChange("newPassword", e.target.value)}
//               className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#960130] text-sm"
//               placeholder="Nhập mật khẩu mới"
//             />
//             <button
//               type="button"
//               onClick={() => togglePasswordVisibility("new")}
//               className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//             >
//               {passwordVisibility.new ? (
//                 <EyeOff className="w-4 h-4" />
//               ) : (
//                 <Eye className="w-4 h-4" />
//               )}
//             </button>
//           </div>
//         </div>
  
//         <div>
//           <label className="block text-sm font-medium text-gray-700 mb-1">
//             Xác nhận mật khẩu mới <span className="text-red-500">*</span>
//           </label>
//           <div className="relative">
//             <input
//               type={passwordVisibility.confirm ? "text" : "password"}
//               value={passwordForm.confirmPassword}
//               onChange={(e) =>
//                 handleInputChange("confirmPassword", e.target.value)
//               }
//               className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#960130] text-sm"
//               placeholder="Nhập lại mật khẩu mới"
//             />
//             <button
//               type="button"
//               onClick={() => togglePasswordVisibility("confirm")}
//               className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
//             >
//               {passwordVisibility.confirm ? (
//                 <EyeOff className="w-4 h-4" />
//               ) : (
//                 <Eye className="w-4 h-4" />
//               )}
//             </button>
//           </div>
//         </div>
//       </div>
  
//       {/* Action Buttons */}
//       <div className="flex gap-2 mt-6 justify-end">
//         <button
//           onClick={handleChangePassword}
//           disabled={updating}
//           className="px-4 py-2 bg-[#960130] text-white rounded-md text-sm hover:bg-[#7a0126] disabled:opacity-50"
//         >
//           {updating
//             ? "Đang xử lý..."
//             : isCreatingPassword
//             ? "Tạo mật khẩu"
//             : "Đổi mật khẩu"}
//         </button>
//         <button
//           type="button"
//           onClick={resetForm}
//           disabled={updating}
//           className="px-4 py-2 border border-gray-300 text-gray-600 rounded-md text-sm hover:bg-gray-100"
//         >
//           Hủy
//         </button>
//       </div>
//     </div>
//   );
  
  
// }



// bỏ đăng nhặp gg 
'use client';

import React, { useState, useCallback } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { Eye, EyeOff, AlertTriangle } from 'lucide-react';
import Swal from 'sweetalert2';

interface CurrentUser {
  id?: string;
  email?: string;
}

interface PasswordForm {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export default function ChangePasswordPage() {
  const { data: session, status } = useSession();
  const [updating, setUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [passwordVisibility, setPasswordVisibility] = useState({
    old: false,
    new: false,
    confirm: false,
  });

  const [passwordForm, setPasswordForm] = useState<PasswordForm>({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const currentUser: CurrentUser | null = session?.user
    ? { id: (session.user as any).id, email: session.user.email || '' }
    : null;

  const validatePassword = (password: string): string | null => {
    if (password.length < 6) {
      return 'Mật khẩu phải có ít nhất 6 ký tự';
    }
    if (!/(?=.*[a-zA-Z])(?=.*[0-9])/.test(password)) {
      return 'Mật khẩu phải chứa ít nhất 1 chữ cái và 1 số';
    }
    return null;
  };

  const handleInputChange = (field: keyof PasswordForm, value: string) => {
    setPasswordForm((prev) => ({ ...prev, [field]: value }));
    if (errorMessage) setErrorMessage('');
  };

  const togglePasswordVisibility = (field: 'old' | 'new' | 'confirm') => {
    setPasswordVisibility((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const resetForm = () => {
    setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    setErrorMessage('');
  };

  const handleChangePassword = useCallback(async () => {
    if (!currentUser?.id && !currentUser?.email) {
      setErrorMessage('Không tìm thấy thông tin người dùng');
      return;
    }

    if (!passwordForm.oldPassword.trim()) {
      setErrorMessage('Vui lòng nhập mật khẩu cũ');
      return;
    }
    if (!passwordForm.newPassword.trim()) {
      setErrorMessage('Vui lòng nhập mật khẩu mới');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setErrorMessage('Mật khẩu xác nhận không khớp');
      return;
    }

    const passwordError = validatePassword(passwordForm.newPassword);
    if (passwordError) {
      setErrorMessage(passwordError);
      return;
    }

    try {
      setUpdating(true);
      const response = await fetch('/api/user/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          email: currentUser.email,
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      const result = await response.json();
      if (response.ok && result.success) {
        resetForm();
        Swal.fire({
          icon: 'success',
          title: 'Đổi mật khẩu thành công 🎉',
          text: 'Vui lòng đăng nhập lại với mật khẩu mới.',
          timer: 2000,
          showConfirmButton: false,
        }).then(() => {
          signOut({ callbackUrl: '/user/login' }); // 🔑 logout & redirect
        });
      } else {
        setErrorMessage(result.message || 'Có lỗi xảy ra, vui lòng thử lại.');
      }
    } catch (error) {
      setErrorMessage('Lỗi kết nối khi đổi mật khẩu');
    } finally {
      setUpdating(false);
    }
  }, [currentUser, passwordForm]);

  if (status === 'loading') {
    return <p>Đang tải...</p>;
  }

  if (!currentUser) {
    return (
      <div className="bg-white rounded-xl p-4 shadow-md text-center">
        <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
        <p className="text-gray-600">Không tìm thấy thông tin người dùng</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-4 shadow-md">
      <h2 className="text-xl font-semibold mb-4">Đổi mật khẩu</h2>

      <div className="space-y-4">
        {/* old password */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Mật khẩu hiện tại <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={passwordVisibility.old ? 'text' : 'password'}
              value={passwordForm.oldPassword}
              onChange={(e) => handleInputChange('oldPassword', e.target.value)}
              className="w-full px-3 py-2 pr-10 border rounded-md text-sm"
              placeholder="Nhập mật khẩu hiện tại"
            />
            <button
              type="button"
              onClick={() => togglePasswordVisibility('old')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            >
              {passwordVisibility.old ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* new password */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Mật khẩu mới <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={passwordVisibility.new ? 'text' : 'password'}
              value={passwordForm.newPassword}
              onChange={(e) => handleInputChange('newPassword', e.target.value)}
              className="w-full px-3 py-2 pr-10 border rounded-md text-sm"
              placeholder="Nhập mật khẩu mới"
            />
            <button
              type="button"
              onClick={() => togglePasswordVisibility('new')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            >
              {passwordVisibility.new ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* confirm password */}
        <div>
          <label className="block text-sm font-medium mb-1">
            Xác nhận mật khẩu mới <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={passwordVisibility.confirm ? 'text' : 'password'}
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                handleInputChange('confirmPassword', e.target.value)
              }
              className="w-full px-3 py-2 pr-10 border rounded-md text-sm"
              placeholder="Nhập lại mật khẩu mới"
            />
            <button
              type="button"
              onClick={() => togglePasswordVisibility('confirm')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            >
              {passwordVisibility.confirm ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {errorMessage && (
        <p className="text-sm text-red-600 mt-2">{errorMessage}</p>
      )}

      <div className="flex gap-2 mt-6 justify-end">
        <button
          onClick={handleChangePassword}
          disabled={updating}
          className="px-4 py-2 bg-[#960130] text-white rounded-md text-sm hover:bg-[#7a0126] disabled:opacity-50"
        >
          {updating ? 'Đang xử lý...' : 'Đổi mật khẩu'}
        </button>
        <button
          type="button"
          onClick={resetForm}
          disabled={updating}
          className="px-4 py-2 border border-gray-300 text-gray-600 rounded-md text-sm hover:bg-gray-100"
        >
          Hủy
        </button>
      </div>
    </div>
  );
}
