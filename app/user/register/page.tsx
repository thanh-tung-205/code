// app/user/register/page.tsx
'use client'

import { useRouter } from 'next/navigation'
import { useState, useCallback } from 'react'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Validate email format
  const isValidEmail = useCallback((email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }, [])

  // Handle email change
  const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.trim()
    setEmail(value)
    setError('')
    setSuccess('')
  }, [])

  // Submit email for registration
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email.trim()) {
      setError('Vui lòng nhập email')
      return
    }

    if (!isValidEmail(email)) {
      setError('Định dạng email không hợp lệ')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ 
          email: email.trim().toLowerCase() 
        }),
      })

      const data = await response.json()
      
      if (response.ok) {
        setSuccess('Đã gửi mã OTP đến email của bạn! Đang chuyển hướng...')
        
        // Redirect to OTP page with email param
        setTimeout(() => {
          router.push(`/user/register/otp?email=${encodeURIComponent(email.trim().toLowerCase())}`)
        }, 1500)
      } else {
        setError(data.error || 'Không thể gửi mã OTP. Vui lòng thử lại.')
      }
    } catch (error) {
      console.error('Send OTP error:', error)
      setError('Không thể kết nối đến máy chủ. Vui lòng thử lại.')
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
          <h2 className="text-2xl font-bold text-[#960130] mb-2">
            Đăng ký tài khoản
          </h2>
          <p className="text-gray-600 text-sm">
            Nhập email để nhận mã xác thực
          </p>
        </div>
  
        {/* Success message */}
        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded text-sm text-green-700">
            {success}
          </div>
        )}
  
        {/* Error message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
            {error}
          </div>
        )}
  
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email field */}
          <input
            type="email"
            placeholder="Nhập Email"
            value={email}
            onChange={handleEmailChange}
            required
            disabled={loading}
            autoComplete="email"
            className="w-full px-4 py-3 border border-gray-300 rounded-sm focus:ring-2 focus:ring-[#960130] outline-none"
          />
  
          {/* Submit button */}
          <button
            type="submit"
            disabled={loading || !email.trim() || !isValidEmail(email)}
            className={`w-full py-3 rounded-sm font-medium transition-all ${
              loading || !email.trim() || !isValidEmail(email)
                ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                : 'bg-[#960130] hover:bg-[#B3123D] text-white'
            }`}
          >
            {loading ? 'Đang gửi mã xác thực...' : 'Gửi mã xác thực'}
          </button>
        </form>
  
        {/* Back link */}
        <div className="mt-6 pt-4 border-t border-gray-200 text-center">
          <Link
            href="/user/login"
            className="text-[#960130] hover:underline font-medium text-sm"
          >
            ← Quay về đăng nhập
          </Link>
        </div>
      </div>
    </main>
  )
  
}