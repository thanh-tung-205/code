'use client';
import React, { useState, useEffect, Suspense } from 'react';
import '@/public/styles/login.css';
import Link from "next/link";
import { signIn, useSession, getSession } from "next-auth/react";
import Swal from 'sweetalert2';
import { useRouter, useSearchParams } from 'next/navigation';

import Image from "next/image";
// Ngăn Next prerender tĩnh trang login
export const dynamic = 'force-dynamic';

const LoginPage: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // ✅ State cho hiển thị mật khẩu
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{[key: string]: string}>({});
  const [touched, setTouched] = useState<{[key: string]: boolean}>({});

  const { status, data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const isFromLogout = searchParams.get('logout') === 'true';
  const callbackUrl = searchParams.get('callbackUrl') || '/';
  const urlError = searchParams.get('error'); // ✅ Lấy lỗi từ URL

  // ✅ Xử lý lỗi từ URL khi component mount
  useEffect(() => {
    if (urlError && !isFromLogout) {
      const errorMsg = translateError(urlError);
      setErrorMessage(errorMsg);
      Swal.fire({
        icon: 'error',
        title: 'Đăng nhập thất bại',
        text: errorMsg,
        confirmButtonText: 'Thử lại',
        confirmButtonColor: '#960130'
      });
      
      // Clean URL sau khi hiển thị lỗi
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('error');
      window.history.replaceState({}, '', newUrl.toString());
    }
  }, [urlError, isFromLogout]);

  // ✅ Helper functions để validate
  const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const isValidUsername = (username: string): boolean => {
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    return usernameRegex.test(username);
  };

  // ✅ Real-time validation
  const validateField = (field: string, value: string): string => {
    switch (field) {
      case 'identifier':
        if (!value.trim()) {
          return 'Vui lòng nhập email hoặc tên đăng nhập';
        }
        if (value.trim().length < 3) {
          return 'Email hoặc tên đăng nhập phải có ít nhất 3 ký tự';
        }
        // Kiểm tra xem có phải email không
        if (value.includes('@')) {
          if (!isValidEmail(value)) {
            return 'Email không đúng định dạng (ví dụ: user@gmail.com)';
          }
        } else {
          // Nếu không phải email thì kiểm tra username
          if (!isValidUsername(value)) {
return 'Tên đăng nhập chỉ chứa chữ, số và dấu gạch dưới (3-20 ký tự)';
          }
        }
        return '';

      case 'password':
        if (!value) {
          return 'Vui lòng nhập mật khẩu';
        }
        if (value.length < 6) {
          return 'Mật khẩu phải có ít nhất 6 ký tự';
        }
        if (!/(?=.*[0-9])(?=.*[a-zA-Z])/.test(value)) {
          return 'Mật khẩu phải bao gồm cả chữ và số';
        }
        return '';

      default:
        return '';
    }
  };

  // ✅ Real-time validation khi user nhập
  useEffect(() => {
    if (touched.identifier) {
      const identifierError = validateField('identifier', identifier);
      setFieldErrors(prev => ({
        ...prev,
        identifier: identifierError
      }));
    }
  }, [identifier, touched.identifier]);

  useEffect(() => {
    if (touched.password) {
      const passwordError = validateField('password', password);
      setFieldErrors(prev => ({
        ...prev,
        password: passwordError
      }));
    }
  }, [password, touched.password]);

  // ✅ Clear general error khi user thay đổi input
  useEffect(() => {
    if (identifier || password) {
      setErrorMessage('');
    }
  }, [identifier, password]);

  // ✅ Redirect nếu đã đăng nhập
  useEffect(() => {
    if (status === 'authenticated' && session?.user && !isFromLogout) {
      console.log('🔄 User already authenticated, redirecting...', session.user.role);
      
      const userRole = session.user.role as string;
      if (['admin', 'product-lead', 'content-lead'].includes(userRole)) {
        router.replace('/admin');
      } else if (callbackUrl && callbackUrl !== '/user/login') {
        router.replace(callbackUrl);
      } else {
        router.replace('/user/account');
      }
    }
  }, [status, session, isFromLogout, router, callbackUrl]);

  // ✅ Sync session với localStorage
  useEffect(() => {
    try {
      if (session?.user) {
        localStorage.setItem("user", JSON.stringify(session.user));
      } else {
        localStorage.removeItem("user");
      }
    } catch (error) {
      console.error('localStorage error:', error);
    }
  }, [session]);

  // ✅ Hàm translate lỗi sang tiếng Việt - UPDATED
  const translateError = (error: string): string => {
    const errorMap: {[key: string]: string} = {
      'CredentialsSignin': 'Email/tên đăng nhập hoặc mật khẩu không đúng',
      'CallbackRouteError': 'Có lỗi xảy ra trong quá trình đăng nhập',
      'Default': 'Email hoặc mật khẩu không chính xác',
      'Configuration': 'Lỗi cấu hình hệ thống',
      'AccessDenied': 'Truy cập bị từ chối - tài khoản có thể bị khóa',
      'Verification': 'Lỗi xác thực tài khoản',
      'OAuthSignin': 'Lỗi đăng nhập Google',
      'OAuthCallback': 'Lỗi callback OAuth',
      'OAuthCreateAccount': 'Không thể tạo tài khoản Google',
      'EmailCreateAccount': 'Không thể tạo tài khoản email',
'Callback': 'Lỗi callback',
      'OAuthAccountNotLinked': 'Tài khoản Google chưa được liên kết',
      'EmailSignin': 'Lỗi đăng nhập email',
      'CredentialsCreateAccount': 'Không thể tạo tài khoản',
      'SessionRequired': 'Yêu cầu đăng nhập',
      'USER_NOT_FOUND': 'Tài khoản không tồn tại trong hệ thống',
      'INVALID_PASSWORD': 'Mật khẩu không chính xác',
      'PASSWORD_INVALID': 'Mật khẩu phải ít nhất 6 ký tự, bao gồm cả chữ và số',
      'ACCOUNT_DISABLED': 'Tài khoản đã bị vô hiệu hóa hoặc tạm khóa',
      'TOO_MANY_ATTEMPTS': 'Quá nhiều lần đăng nhập sai. Vui lòng thử lại sau 15 phút',
      'NETWORK_ERROR': 'Lỗi kết nối mạng. Vui lòng kiểm tra internet và thử lại',
      'SERVER_ERROR': 'Lỗi server. Vui lòng thử lại sau ít phút',
    };

    return errorMap[error] || 'Đăng nhập thất bại. Vui lòng kiểm tra thông tin và thử lại';
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setErrorMessage('');
      setFieldErrors({});
  
      await signIn("google", {
        redirect: true,
        callbackUrl: "/",
      });
    } catch (error: any) {
      console.error('Google login error:', error);
      const errorMsg = error?.message || 'Không thể đăng nhập bằng Google. Vui lòng thử lại';
      setErrorMessage(errorMsg);
      Swal.fire({
        icon: 'error',
        title: 'Lỗi đăng nhập Google',
        text: errorMsg,
        confirmButtonText: 'Thử lại',
        confirmButtonColor: '#960130'
      });
    } finally {
      setLoading(false);
    }
  };

  // ✅ Handle blur events
  const handleBlur = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  };

  // ✅ UPDATED validateForm function
  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    
    const identifierError = validateField('identifier', identifier);
    const passwordError = validateField('password', password);
    
    if (identifierError) errors.identifier = identifierError;
    if (passwordError) errors.password = passwordError;

    setFieldErrors(errors);
    setTouched({ identifier: true, password: true });
    
    // ✅ Hiển thị SweetAlert cho lỗi validation đầu tiên
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      Swal.fire({
        icon: 'warning',
        title: 'Thông tin chưa hợp lệ',
        text: firstError,
        confirmButtonText: 'OK',
        confirmButtonColor: '#960130'
      });
    }
    
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
  
    setErrorMessage('');
    setFieldErrors({});
  
    if (!validateForm()) return;
  
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        redirect: false, // Không tự redirect để bắt lỗi
        identifier: identifier.trim(),
        password,
      });
if (result?.error) {
        const errorMsg = translateError(result.error);
        setErrorMessage(errorMsg);
        Swal.fire({
          icon: 'error',
          title: 'Đăng nhập thất bại',
          text: errorMsg,
          confirmButtonText: 'Thử lại',
          confirmButtonColor: '#960130'
        });
      } else if (result?.ok) {
        // Đăng nhập thành công
        Swal.fire({
          icon: 'success',
          title: 'Đăng nhập thành công!',
          text: 'Đang chuyển hướng...',
          timer: 1500,
          showConfirmButton: false,
          confirmButtonColor: '#960130'
        });
        
        // Refresh session để lấy thông tin user mới
        const session = await getSession();
        if (session?.user) {
          const userRole = session.user.role as string;
          if (['admin', 'product-lead', 'content-lead'].includes(userRole)) {
            router.push('/admin');
          } else if (callbackUrl && callbackUrl !== '/user/login') {
            router.push(callbackUrl);
          } else {
            router.push('/user/account');
          }
        } else {
          router.push('/');
        }
      }
    } catch (error: any) {
      console.error("Login error:", error);
      const errorMsg = error?.message || 'Có lỗi xảy ra khi đăng nhập. Vui lòng thử lại';
      setErrorMessage(errorMsg);
      Swal.fire({
        icon: 'error',
        title: 'Có lỗi xảy ra',
        text: errorMsg,
        confirmButtonText: 'Thử lại',
        confirmButtonColor: '#960130'
      });
    } finally {
      setLoading(false);
    }
  };
  

  // ✅ Loading state
  if (status === 'loading') {
    return (
      <main className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-2"></div>
          <p>Đang kiểm tra đăng nhập...</p>
        </div>
      </main>
    );
  }

  // ✅ Đã đăng nhập và không phải từ logout
  if (status === 'authenticated' && !isFromLogout) {
    return (
      <main className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p>Đang chuyển hướng...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen bg-gray-50 flex items-center justify-center px-4">
      {/* Logo Desktop - góc trái */}
      <div className="absolute top-6 left-6 hidden md:block">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/images/logoAura.png"
            alt="Aura Store"
            width={120}
            height={60}
            priority
            className="object-contain"
          />
        </Link>
      </div>
      {/* Logo Mobile - căn giữa trên form */}
<div className="absolute top-6 left-1/2 -translate-x-1/2 block md:hidden">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/images/logoAura.png"
            alt="Aura Store"
            width={100}
            height={50}
            priority
            className="object-contain"
          />
        </Link>
      </div>
  
      {/* Form chính giữa màn hình */}
      <form
        className="w-full max-w-lg bg-white border border-gray-200 shadow-lg rounded-sm p-12"
        onSubmit={handleLogin}
      >
        <h1 className="text-2xl font-bold text-center text-[#960130] mb-6">
          Đăng nhập
        </h1>

        {/* ✅ Hiển thị lỗi chung từ server */}
        {errorMessage && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-sm">
            <p className="text-red-600 text-sm text-center font-medium">
              {errorMessage}
            </p>
          </div>
        )}
  
        {/* Google button */}
        <button
          type="button"
          className="w-full flex items-center justify-center border border-gray-300 py-3 mb-4 rounded-sm hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          <img
            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
            alt="Google logo"
            className="w-5 h-5 mr-2"
          />
          {loading ? "Đang xử lý..." : "Đăng nhập bằng Google"}
        </button>
  
        {/* Divider */}
        <div className="flex items-center mb-4">
          <div className="flex-grow border-t border-gray-300"></div>
          <span className="px-3 text-gray-500 text-sm">hoặc</span>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>
  
        {/* ✅ UPDATED Email/Username Input với validation */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Email hoặc tên người dùng"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            onBlur={() => handleBlur('identifier')}
            disabled={loading}
            autoComplete="username"
            className={`w-full px-3 py-3 border rounded-sm focus:ring-2 focus:ring-[#960130] outline-none transition ${
              fieldErrors.identifier 
                ? 'border-red-500 bg-red-50 focus:ring-red-500' 
                : 'border-gray-300'
            }`}
          />
          {/* ✅ Hiển thị lỗi validation chi tiết */}
          {fieldErrors.identifier && (
            <div className="mt-1 flex items-center">
              <svg className="w-4 h-4 text-red-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
<path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <p className="text-red-600 text-xs">
                {fieldErrors.identifier}
              </p>
            </div>
          )}
          {/* ✅ Hiển thị gợi ý format nếu hợp lệ */}
          {!fieldErrors.identifier && identifier && identifier.length >= 3 && (
            <p className="text-green-600 text-xs mt-1 flex items-center">
              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              {identifier.includes('@') ? 'Email hợp lệ' : 'Tên đăng nhập hợp lệ'}
            </p>
          )}
        </div>
  
        {/* ✅ UPDATED Password Input với validation và toggle visibility */}
        <div className="mb-4 password-field">
          <div className="password-input-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => handleBlur('password')}
              required
              disabled={loading}
              autoComplete="current-password"
              className={`w-full px-3 py-3 border rounded-sm focus:ring-2 focus:ring-[#960130] outline-none transition ${
                fieldErrors.password 
                  ? 'border-red-500 bg-red-50 focus:ring-red-500' 
                  : 'border-gray-300'
              }`}
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
              disabled={loading}
              tabIndex={-1}
            >
              {showPassword ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              )}
            </button>
</div>
          {/* ✅ Hiển thị lỗi validation chi tiết */}
          {fieldErrors.password && (
            <div className="mt-1 flex items-center">
              <svg className="w-4 h-4 text-red-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <p className="text-red-600 text-xs">
                {fieldErrors.password}
              </p>
            </div>
          )}
          {/* ✅ Hiển thị gợi ý nếu hợp lệ */}
          {!fieldErrors.password && password && password.length >= 6 && /(?=.*[0-9])(?=.*[a-zA-Z])/.test(password) && (
            <p className="text-green-600 text-xs mt-1 flex items-center">
              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Mật khẩu hợp lệ
            </p>
          )}
        </div>
  
        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-[#960130] text-white py-3 font-medium rounded-sm hover:bg-[#B3123D] transition disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={loading || !identifier.trim() || !password}
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Đang đăng nhập...
            </div>
          ) : (
            "Đăng nhập"
          )}
        </button>
  
        {/* Links */}
        <div className="flex justify-between mt-4 text-sm">
          <Link href="/user/forgotpassword" className="text-[#960130] hover:underline">
            Quên mật khẩu?
          </Link>
          <Link href="/user/register" className="text-[#960130] hover:underline">
            Đăng ký tài khoản
          </Link>
        </div>
      </form>

      {/* ✅ CSS cho error styling và password toggle */}
      <style jsx>{`
        .field-login input.error {
          border-color: #ef4444 !important;
          background-color: #fef2f2;
        }
        .field-login input.error:focus {
          border-color: #ef4444 !important;
          box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.1);
        }
        
        /* ✅ Styles cho password field */
        .password-field {
          position: relative;
        }
        
        .password-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }
        
        .password-input-wrapper input {
          padding-right: 50px !important;
          width: 100%;
        }
.password-toggle-btn {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #6b7280;
          cursor: pointer;
          padding: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s ease;
        }
        
        .password-toggle-btn:hover {
          color: #374151;
        }
        
        .password-toggle-btn:disabled {
          cursor: not-allowed;
          opacity: 0.5;
        }
        
        .password-toggle-btn:focus {
          outline: none;
          color: #2563eb;
        }
      `}</style>
    </main>
  );
  
  
  

};

// 👇 Bọc component dùng useSearchParams trong Suspense
export default function Page() {
  return (
    <Suspense fallback={
      <main className="flex justify-center items-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-2"></div>
          <p>Đang tải trang đăng nhập...</p>
        </div>
      </main>
    }>
      <LoginPage />
    </Suspense>
  );
}