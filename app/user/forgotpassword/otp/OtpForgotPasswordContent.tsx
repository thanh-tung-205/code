// app/user/forgotpassword/otp/page.tsx
'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function OtpForgotPasswordPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const emailParam = searchParams.get('email') || ''
  const [otp, setOtp] = useState('')
  const [email] = useState(emailParam)
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [resendTimer, setResendTimer] = useState(0)

  useEffect(() => {
    if (!email) {
      alert('Thiếu email. Vui lòng quay lại bước phục hồi.')
      router.push('/user/forgotpassword')
    }
  }, [email, router])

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!otp.trim()) {
      setError('Vui lòng nhập mã OTP')
      return
    }

    if (otp.trim().length !== 6) {
      setError('Mã OTP phải có 6 chữ số')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')
    
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otp.trim() }),
      })

      const data = await res.json()
      if (res.ok) {
        setSuccess('OTP hợp lệ! Đang chuyển hướng...')
        setTimeout(() => {
          router.push(`/user/forgotpassword/reset?email=${encodeURIComponent(email)}`)
        }, 1500)
      } else {
        setError(data.error || 'OTP không hợp lệ')
      }
    } catch (error) {
      console.error('Lỗi xác thực OTP:', error)
      setError('Có lỗi xảy ra, vui lòng thử lại')
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    if (resendTimer > 0) return

    setResending(true)
    setError('')
    setSuccess('')
    
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await res.json()
      if (res.ok) {
        setSuccess('Mã OTP mới đã được gửi đến email của bạn')
        setOtp('') // Clear current OTP
        setResendTimer(60) // 60 second cooldown
      } else {
        setError(data.error || 'Không thể gửi lại mã OTP')
      }
    } catch (error) {
      console.error('Lỗi gửi lại OTP:', error)
      setError('Có lỗi xảy ra, vui lòng thử lại')
    } finally {
      setResending(false)
    }
  }

  return (
    <main className="min-h-screen flex flex-col bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-gray-100 py-2 sm:py-3 border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 text-xs sm:text-sm text-gray-600">
          <Link href="/" className="hover:text-[#960130] transition-colors">
            Trang chủ
          </Link>
          <span className="mx-2">/</span>
          <span>Phục hồi mật khẩu / OTP</span>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 justify-center items-center px-4 py-6 sm:py-8">
        <div className="bg-white w-full max-w-sm sm:max-w-md rounded-xl shadow-lg p-6 sm:p-8 mx-auto">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-[#960130] mb-2">
              Tạo tài khoản
            </h2>
            <p className="text-gray-600 text-sm">
              Mã OTP đã được gửi đến email: <strong className="text-gray-800">{email}</strong>
            </p>
          </div>

          {/* Success message */}
          {success && (
            <div className="mb-4 p-3 bg-green-50 rounded-md border border-green-200">
              <p className="text-green-700 text-sm flex items-center">
                <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                {success}
              </p>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 rounded-md border border-red-200">
              <p className="text-red-700 text-sm flex items-center">
                <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {error}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
            {/* Email field (readonly) */}
            <div>
              <input
                type="email"
                value={email}
                readOnly
                className="w-full px-4 py-3 sm:py-4 border-2 border-gray-200 rounded-lg bg-gray-100 text-gray-600 text-sm sm:text-base cursor-not-allowed"
              />
            </div>

            {/* OTP field */}
            <div>
              <input
                type="text"
                placeholder="Nhập mã OTP"
                value={otp}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 6)
                  setOtp(value)
                  setError('')
                }}
                required
                maxLength={6}
                className="w-full px-4 py-3 sm:py-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#960130] focus:border-transparent transition-all text-sm sm:text-base text-center font-mono tracking-widest"
                disabled={loading}
              />
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className={`w-full py-3 sm:py-4 rounded-lg font-medium transition-all text-sm sm:text-base ${
                loading || otp.length !== 6
                  ? 'bg-gray-400 cursor-not-allowed text-gray-200'
                  : 'bg-[#960130] hover:bg-[#7d0129] text-white hover:shadow-lg transform hover:scale-[1.02]'
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-4 w-4 sm:h-5 sm:w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Đang xác thực...
                </span>
              ) : (
                'Xác thực mã OTP'
              )}
            </button>
          </form>

          {/* Resend OTP section */}
          <div className="mt-4 sm:mt-6 text-center">
            <button
              onClick={handleResendOTP}
              disabled={resending || resendTimer > 0}
              className={`text-sm font-medium transition-colors ${
                resending || resendTimer > 0
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-[#960130] hover:text-[#7d0129] hover:underline'
              }`}
            >
              {resending ? (
                'Đang gửi lại...'
              ) : resendTimer > 0 ? (
                `Gửi lại mã OTP sau ${resendTimer}s`
              ) : (
                'Gửi lại mã OTP'
              )}
            </button>
          </div>

          {/* Back link */}
          <div className="mt-6 sm:mt-8 pt-4 border-t border-gray-200 text-center">
            <Link
              href="/user/forgotpassword"
              className="text-[#960130] hover:underline font-medium transition-colors text-sm sm:text-base flex items-center justify-center"
            >
              ← Quay về
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}