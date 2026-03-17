// app/user/register/password/page.tsx
'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Suspense } from 'react'
import { toast } from "react-toastify";

function PasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const emailParam = searchParams.get('email')
    const verifiedEmail = sessionStorage.getItem('verified_email')

    if (emailParam) {
      setEmail(emailParam)
    } else if (verifiedEmail) {
      setEmail(verifiedEmail)
    } else {
      toast.error('Vui lòng xác thực email trước')
      router.push('/user/register')
    }
  }, [router, searchParams])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!username.trim()) {
      toast.error('Vui lòng nhập tên người dùng')
      return
    }
    if (password.length < 6) {
      toast.error('Mật khẩu phải ít nhất 6 ký tự')
      return
    }
    if (!/(?=.*[0-9])(?=.*[a-zA-Z])/.test(password)) {
      toast.error('Mật khẩu phải có cả chữ và số')
      return
    }
    if (password !== confirmPassword) {
      toast.error('Mật khẩu không khớp')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          email,
          password,
        }),
      })

      const data = await res.json()
      if (res.ok) {
        toast.success('Đăng ký thành công!')
        sessionStorage.removeItem('verified_email')
        router.push('/user/login')
      } else {
        toast.error(data.error || 'Đăng ký thất bại')
      }
    } catch {
      toast.error('Có lỗi xảy ra, vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative min-h-screen bg-gray-50 flex items-center justify-center px-4">
      {/* Logo Desktop */}
      <div className="absolute top-6 left-6 hidden md:block">
        <Link href="/" className="flex items-center gap-2">
          <img
            src="/images/logoAura.png"
            alt="Aura Store"
            className="w-[120px] h-auto object-contain"
          />
        </Link>
      </div>
  
      {/* Logo Mobile */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 block md:hidden">
        <Link href="/" className="flex items-center gap-2">
          <img
            src="/images/logoAura.png"
            alt="Aura Store"
            className="w-[100px] h-auto object-contain"
          />
        </Link>
      </div>
  
      {/* Form */}
      <div className="w-full max-w-lg bg-white border border-gray-200 shadow-lg rounded-sm p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-[#960130] mb-2">Tạo tài khoản</h2>
          <p className="text-gray-600 text-sm">Hoàn tất thông tin để đăng ký</p>
        </div>
  
        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
            ❌ {error}
          </div>
        )}
  
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email (readonly) */}
          <input
            type="email"
            value={email}
            disabled
            className="w-full px-4 py-3 border border-gray-300 rounded-sm bg-gray-100 text-gray-600 text-sm"
          />
  
          {/* Username */}
          <input
            type="text"
            placeholder="Họ và tên"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-sm focus:ring-2 focus:ring-[#960130] outline-none"
          />
  
          {/* Password */}
          <input
            type="password"
            placeholder="Mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-sm focus:ring-2 focus:ring-[#960130] outline-none"
          />
  
          {/* Confirm Password */}
          <input
            type="password"
            placeholder="Xác nhận mật khẩu"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-sm focus:ring-2 focus:ring-[#960130] outline-none"
          />
  
          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-sm font-medium transition-all ${
              loading
                ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                : 'bg-[#960130] hover:bg-[#B3123D] text-white'
            }`}
          >
            {loading ? 'Đang tạo...' : 'Lưu'}
          </button>
        </form>
  
        {/* Back */}
        <div className="mt-6 pt-4 border-t border-gray-200 text-center">
          <Link
            href="/user/register/otp"
            className="text-[#960130] hover:underline font-medium text-sm flex items-center justify-center"
          >
            ← Quay về
          </Link>
        </div>
      </div>
    </main>
  )
  
}

export default function PasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-600">Đang tải...</div>
      </div>
    }>
      <PasswordForm />
    </Suspense>
  )
}