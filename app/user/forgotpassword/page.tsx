// app/user/forgotpassword/page.tsx
'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Link from 'next/link'
import Image from "next/image";
export default function ForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const isValidEmail = (email: string): boolean =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Kiểm tra định dạng email
    if (!isValidEmail(email)) {
      setError('Email không hợp lệ!')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')
    
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      })

      const data = await res.json()

      if (res.ok) {
        setSuccess('Mã OTP đã được gửi đến email của bạn! Đang chuyển hướng...')
        setTimeout(() => {
          router.push(`/user/forgotpassword/otp?email=${encodeURIComponent(email)}`)
        }, 1500)
      } else {
        setError(data.error || 'Không thể gửi mã OTP, vui lòng thử lại')
      }
    } catch (error) {
      console.error('Lỗi gửi OTP:', error)
      setError('Không thể kết nối server, vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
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
  
      {/* Form */}
      <div className="w-full max-w-lg bg-white border border-gray-200 shadow-lg rounded-sm p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-[#960130] mb-2">
            Phục hồi mật khẩu
          </h2>
          <p className="text-gray-600 text-sm">
            Nhập email để nhận mã xác thực
          </p>
        </div>
  
        {/* Success message */}
        {success && (
          <div className="mb-4 p-3 bg-green-50 rounded-md border border-green-200 text-sm text-green-700">
            ✅ {success}
          </div>
        )}
  
        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 rounded-md border border-red-200 text-sm text-red-700">
            ❌ {error}
          </div>
        )}
  
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email field */}
          <input
            type="email"
            placeholder="Nhập email của bạn"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-sm focus:ring-2 focus:ring-[#960130] outline-none"
            disabled={loading}
          />
  
          {/* Submit button */}
          <button
            type="submit"
            disabled={loading || !email.trim() || !isValidEmail(email)}
            className={`w-full py-3 rounded-sm font-medium transition-all ${
              loading || !email.trim() || !isValidEmail(email)
                ? "bg-gray-400 cursor-not-allowed text-gray-200"
                : "bg-[#960130] hover:bg-[#B3123D] text-white"
            }`}
          >
            {loading ? "Đang gửi mã xác thực..." : "Gửi mã xác nhận"}
          </button>
        </form>
  
        {/* Back link */}
        <div className="mt-6 pt-4 border-t border-gray-200 text-center">
          <Link
            href="/user/login"
            className="text-[#960130] hover:underline text-sm font-medium"
          >
            ← Quay về đăng nhập
          </Link>
        </div>
      </div>
    </main>
  );
  
}