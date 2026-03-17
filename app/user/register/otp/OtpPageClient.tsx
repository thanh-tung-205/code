// app/user/register/otp/page.tsx
'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

export default function OtpPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendLoading, setResendLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [resendTimer, setResendTimer] = useState(0)

  // Initialize email from URL params
  useEffect(() => {
    const emailParam = searchParams.get('email')
    if (emailParam) {
      setEmail(emailParam)
    }
  }, [searchParams])

  // Resend timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [resendTimer])

  // Validate email format
  const isValidEmail = useCallback((email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  }, [])

  // Handle OTP input (auto-format and limit to 6 digits)
  const handleOtpChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6)
    setOtp(value)
    setError('') // Clear error when user types
  }, [])

  // Handle email change
  const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.trim()
    setEmail(value)
    setError('')
  }, [])

  // Submit OTP verification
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

    if (!otp || otp.length !== 6) {
      setError('Vui lòng nhập đầy đủ 6 chữ số mã OTP')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ 
          email: email.trim().toLowerCase(), 
          otp: otp.trim() 
        }),
      })

      const data = await response.json()
      
      if (response.ok) {
        setSuccess('Xác thực OTP thành công! Đang chuyển hướng...')
        
        // Store verified email in sessionStorage
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('verified_email', email.trim().toLowerCase())
        }
        
        // Redirect to password page with email param
        setTimeout(() => {
          router.push(`/user/register/password?email=${encodeURIComponent(email.trim().toLowerCase())}`)
        }, 1500)
      } else {
        setError(data.error || 'Mã OTP không hợp lệ hoặc đã hết hạn')
      }
    } catch (error) {
      console.error('OTP verification error:', error)
      setError('Không thể kết nối đến máy chủ. Vui lòng thử lại.')
    } finally {
      setLoading(false)
    }
  }

  // Resend OTP
  const resendOTP = async () => {
    if (!email.trim()) {
      setError('Vui lòng nhập email trước khi gửi lại OTP')
      return
    }

    if (!isValidEmail(email)) {
      setError('Định dạng email không hợp lệ')
      return
    }

    if (resendTimer > 0) {
      return // Still in cooldown
    }

    setResendLoading(true)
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
        setSuccess('Đã gửi lại mã OTP thành công!')
        setResendTimer(60) // 60 second cooldown
        setOtp('') // Clear current OTP
      } else {
        setError(data.error || 'Không thể gửi lại mã OTP')
      }
    } catch (error) {
      console.error('Resend OTP error:', error)
      setError('Không thể kết nối đến máy chủ. Vui lòng thử lại.')
    } finally {
      setResendLoading(false)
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
            Xác thực OTP
          </h2>
          <p className="text-gray-600 text-sm">
            Nhập email và mã OTP để hoàn tất đăng ký
          </p>
        </div>
  
        {/* Success */}
        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded text-sm text-green-700">
            {success}
          </div>
        )}
  
        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
            {error}
          </div>
        )}
  
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <input
            type="email"
            placeholder="Nhập EMAIL"
            value={email}
            onChange={handleEmailChange}
            required
            disabled={loading}
            autoComplete="email"
            className="w-full px-4 py-3 border border-gray-300 rounded-sm focus:ring-2 focus:ring-[#960130] outline-none"
          />
  
          {/* OTP */}
          <input
            type="text"
            placeholder="Nhập mã OTP (6 số)"
            value={otp}
            onChange={handleOtpChange}
            required
            maxLength={6}
            pattern="[0-9]{6}"
            disabled={loading}
            autoComplete="one-time-code"
            className="tracking-widest text-center text-lg font-mono w-full px-4 py-3 border border-gray-300 rounded-sm focus:ring-2 focus:ring-[#960130] outline-none"
          />
  
          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !email.trim() || otp.length !== 6}
            className={`w-full py-3 rounded-sm font-medium transition-all ${
              loading || !email.trim() || otp.length !== 6
                ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                : 'bg-[#960130] hover:bg-[#B3123D] text-white'
            }`}
          >
            {loading ? 'Đang xác thực...' : 'Xác thực mã OTP'}
          </button>
        </form>
  
        {/* Resend OTP */}
        <div className="mt-4 text-center">
          <button
            onClick={resendOTP}
            disabled={resendLoading || resendTimer > 0 || !email.trim() || !isValidEmail(email)}
            className={`text-sm font-medium ${
              resendLoading || resendTimer > 0 || !email.trim() || !isValidEmail(email)
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-[#960130] hover:text-[#7d0129] hover:underline'
            }`}
          >
            {resendLoading ? 'Đang gửi...' : resendTimer > 0 ? `Gửi lại sau ${resendTimer}s` : 'Gửi lại mã OTP'}
          </button>
        </div>
  
        {/* Back */}
        <div className="mt-6 pt-4 border-t border-gray-200 text-center">
          <Link
            href="/user/register"
            className="text-[#960130] hover:underline font-medium text-sm"
          >
            ← Quay về đăng ký
          </Link>
        </div>
      </div>
    </main>
  )
  
}