// app/api/verify-otp/route.ts
import { NextRequest, NextResponse } from 'next/server'
import Otp from '@/model/otp'
import { dbConnect } from "@/lib/mongodb"

export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    
    let body;
    try {
      body = await request.json()
    } catch {
      return NextResponse.json({ error: 'Dữ liệu không hợp lệ' }, { status: 400 })
    }

    const { email, otp } = body

    if (!email || !otp) {
      return NextResponse.json({ error: 'Email và OTP là bắt buộc' }, { status: 400 })
    }

    if (!/^\d{6}$/.test(otp.trim())) {
      return NextResponse.json({ error: 'OTP phải là 6 chữ số' }, { status: 400 })
    }

    const normalizedEmail = email.toLowerCase()
    
    // Tìm OTP trong database
    const otpDoc = await Otp.findOne({ email: normalizedEmail })
    
    console.log('Looking for OTP in DB:', normalizedEmail)
    console.log('Found OTP doc:', otpDoc)
        
    if (!otpDoc) {
      return NextResponse.json({ error: 'Không tìm thấy OTP hoặc OTP đã hết hạn' }, { status: 400 })
    }

    // Kiểm tra hết hạn
    if (new Date() > otpDoc.expires) {
      await Otp.deleteOne({ email: normalizedEmail })
      return NextResponse.json({ error: 'OTP đã hết hạn' }, { status: 400 })
    }

    // Kiểm tra OTP đúng
    if (otpDoc.otp !== otp.trim()) {
      return NextResponse.json({ error: 'OTP không chính xác' }, { status: 400 })
    }

    // Xóa OTP sau khi verify thành công
    await Otp.deleteOne({ email: normalizedEmail })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Verify OTP error:', error)
    return NextResponse.json({ error: 'Lỗi xác thực' }, { status: 500 })
  }
}