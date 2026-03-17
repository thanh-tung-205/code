// app/api/send-otp/route.ts
import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import User from '@/model/user'
import Otp from '@/model/otp'
import { dbConnect } from "@/lib/mongodb"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null)
    if (!body) {
      return NextResponse.json({ error: 'Dữ liệu không hợp lệ' }, { status: 400 })
    }

    const { email } = body
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Email không hợp lệ' }, { status: 400 })
    }

    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      return NextResponse.json({ error: 'Cấu hình email chưa đúng' }, { status: 500 })
    }

    await dbConnect()
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return NextResponse.json({ error: 'Email đã được sử dụng' }, { status: 400 })
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const normalizedEmail = email.toLowerCase()
    
    // Xóa OTP cũ nếu có và tạo OTP mới
    await Otp.deleteOne({ email: normalizedEmail })
    
    const otpDoc = new Otp({
      email: normalizedEmail,
      otp,
      expires: new Date(Date.now() + 5 * 60 * 1000) // 5 phút
    })
    
    await otpDoc.save()
    console.log('OTP saved to DB:', normalizedEmail, otp)

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD
      }
    })

    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: email,
      subject: 'Mã xác thực đăng ký tài khoản',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #960130; text-align: center;">Xác thực đăng ký tài khoản</h2>
          <div style="background: #f5f5f5; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; color: #960130; border-radius: 8px; margin: 20px 0;">
            ${otp}
          </div>
          <p><strong>Mã xác thực sẽ hết hạn sau 5 phút.</strong></p>
        </div>
      `
    })

    return NextResponse.json({ success: true, message: 'OTP đã được gửi' })
  } catch (error) {
    console.error('Send OTP error:', error)
    return NextResponse.json({ error: 'Lỗi gửi OTP', detail: String(error) }, { status: 500 })
  }
}