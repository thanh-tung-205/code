'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import React from 'react'

export default function ResetPasswordPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') || ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  useEffect(() => {
    if (!email) {
      alert('Thiếu email. Vui lòng thực hiện lại quy trình khôi phục.')
      router.push('/user/forgotpassword')
    }
  }, [email, router])

  const validatePassword = (password: string) => {
    if (password.length < 6) {
      return 'Mật khẩu phải ít nhất 6 ký tự'
    }
    if (!/[a-zA-Z]/.test(password)) {
      return 'Mật khẩu phải chứa ít nhất một chữ cái'
    }
    if (!/[0-9]/.test(password)) {
      return 'Mật khẩu phải chứa ít nhất một chữ số'
    }
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate password
    const passwordError = validatePassword(password)
    if (passwordError) {
      alert(passwordError)
      return
    }

    if (password !== confirmPassword) {
      alert('Mật khẩu xác nhận không khớp!')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, newPassword: password }),
      })

      const data = await res.json()

      if (res.ok) {
        alert('Đổi mật khẩu thành công!')
        router.push('/user/login')
      } else {
        alert(data.error || 'Đổi mật khẩu thất bại!')
      }
    } catch (error) {
      console.error('Lỗi khi đổi mật khẩu:', error)
      alert('Có lỗi xảy ra, vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex flex-col bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-gray-100 py-3 border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 text-sm text-gray-600">
          <Link href="/" style={{ color: '#960130' }} className="hover:underline">
            Trang chủ
          </Link>{' '}
          / <span>Đặt lại mật khẩu</span>
        </div>
      </div>

      {/* Form */}
      <div className="flex flex-1 justify-center items-center px-4">
        <form
          onSubmit={handleSubmit}
          className="bg-white w-full max-w-md rounded-lg shadow-lg p-6 space-y-4"
        >
          <h2 className="text-2xl font-bold text-center" style={{ color: '#960130' }}>
            Đặt lại mật khẩu
          </h2>

          <div className="text-sm text-gray-600 text-center">
            Tạo mật khẩu mới cho tài khoản: <strong>{email}</strong>
          </div>

          <input
            type="email"
            value={email}
            readOnly
            className="w-full px-4 py-2 border rounded-lg bg-gray-100 border-gray-300 text-gray-600"
          />

          {/* Password field with show/hide toggle */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Mật khẩu mới (ít nhất 6 ký tự, có chữ và số)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none border-gray-300 pr-10"
              style={{ outlineColor: '#960130' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? '👁️' : '🙈'}
            </button>
          </div>

          {/* Confirm password field with show/hide toggle */}
          <div className="relative">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Xác nhận mật khẩu mới"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border rounded-lg focus:outline-none border-gray-300 pr-10"
              style={{ outlineColor: '#960130' }}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showConfirmPassword ? '👁️' : '🙈'}
            </button>
          </div>

          {/* Password strength indicator */}
          {password && (
            <div className="text-xs space-y-1">
              <div className={`flex items-center gap-2 ${password.length >= 6 ? 'text-green-600' : 'text-red-500'}`}>
                <span>{password.length >= 6 ? '✓' : '✗'}</span>
                <span>Ít nhất 6 ký tự</span>
              </div>
              <div className={`flex items-center gap-2 ${/[a-zA-Z]/.test(password) ? 'text-green-600' : 'text-red-500'}`}>
                <span>{/[a-zA-Z]/.test(password) ? '✓' : '✗'}</span>
                <span>Có chữ cái</span>
              </div>
              <div className={`flex items-center gap-2 ${/[0-9]/.test(password) ? 'text-green-600' : 'text-red-500'}`}>
                <span>{/[0-9]/.test(password) ? '✓' : '✗'}</span>
                <span>Có chữ số</span>
              </div>
              {confirmPassword && (
                <div className={`flex items-center gap-2 ${password === confirmPassword ? 'text-green-600' : 'text-red-500'}`}>
                  <span>{password === confirmPassword ? '✓' : '✗'}</span>
                  <span>Mật khẩu khớp</span>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full text-white py-2 rounded-lg transition disabled:opacity-50"
            style={{ backgroundColor: '#960130' }}
          >
            {loading ? 'Đang lưu...' : 'Lưu mật khẩu mới'}
          </button>

          <div className="my-4 border-t border-gray-200"></div>

          <Link
            href={`/user/forgotpassword/otp?email=${encodeURIComponent(email)}`}
            style={{ color: '#960130' }}
            className="hover:underline flex justify-center text-sm"
          >
            ← Quay về
          </Link>
        </form>
      </div>
    </main>
  )
}