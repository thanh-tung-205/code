// app/api/user/oauth/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { dbConnect } from "@/lib/mongodb"
import User from "@/model/user"
import jwt from "jsonwebtoken"
import mongoose from 'mongoose'

export const runtime = 'nodejs'

// POST - Tạo hoặc cập nhật Google OAuth user
export async function POST(req: NextRequest) {
  try {
    await dbConnect()
    
    const { email, username, avatar, googleId } = await req.json()
    
    if (!email) {
      return NextResponse.json({ error: 'Email bắt buộc' }, { status: 400 })
    }
    
    let user = await User.findOne({ email })
    
    if (!user) {
      // Tạo user mới cho Google OAuth
      user = await User.create({
        username: username || email.split('@')[0],
        fullName: username || email.split('@')[0],
        email,
        avatar: avatar || '',
        provider: 'google',
        googleId: googleId || '',
        role: 'customer',
        status: 1,
        hasPassword: false
      })
    } else {
      // Cập nhật user hiện tại
      user.fullName = username || user.fullName
      user.avatar = avatar || user.avatar
      user.provider = 'google'
      user.googleId = googleId || user.googleId
      user.hasPassword = false
      await user.save({ validateBeforeSave: false })
    }
    
    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET || 'default_secret',
      { expiresIn: '7d' }
    )
    
    return NextResponse.json({
      success: true,
      message: 'Đăng nhập thành công',
      token,
      user: {
        id: user._id,
        username: user.username,
        fullName: user.fullName,
        email: user.email,
        avatar: user.avatar,
        phone: user.phone || '',
        provider: 'google',
        role: user.role,
        status: user.status
      }
    })
    
  } catch (error: any) {
    console.error('OAuth POST Error:', error)
    return NextResponse.json({
      success: false,
      error: 'Lỗi server',
      message: error.message
    }, { status: 500 })
  }
}

// PUT - Cập nhật thông tin cho OAuth users (Google, Facebook, etc.)
export async function PUT(request: NextRequest) {
  try {
    await dbConnect()
    
    const body = await request.json()
    const { id, email, username, phone } = body
    
    if (!id && !email) {
      return NextResponse.json({ error: 'Cần id hoặc email để cập nhật' }, { status: 400 })
    }
    
    // Validation
    if (username && username.trim().length < 2) {
      return NextResponse.json({ error: 'Tên phải ít nhất 2 ký tự' }, { status: 400 })
    }
    
    // Tìm user
    let user
    if (id && mongoose.Types.ObjectId.isValid(id)) {
      user = await User.findById(id)
    } else if (email) {
      user = await User.findOne({ email })
    }
    
    if (!user) {
      return NextResponse.json({ error: 'Không tìm thấy user' }, { status: 404 })
    }
    
    // Chuẩn bị data update cho OAuth user
    const updateData: any = {}
    
    if (username && username.trim()) {
      const trimmedUsername = username.trim()
      // Check username unique (nếu thay đổi)
      if (trimmedUsername !== user.username) {
        const existingUser = await User.findOne({ 
          username: trimmedUsername,
          _id: { $ne: user._id }
        })
        if (existingUser) {
          return NextResponse.json({ error: 'Tên người dùng đã tồn tại' }, { status: 400 })
        }
      }
      updateData.username = trimmedUsername
      updateData.fullName = trimmedUsername // Update fullName cho OAuth users
    }
    
    if (phone !== undefined) {
      updateData.phone = phone?.trim() || ''
    }
    
    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      user._id,
      { $set: updateData },
      { new: true, runValidators: true }
    )
    
    if (!updatedUser) {
      return NextResponse.json({ error: 'Cập nhật thất bại' }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Cập nhật thông tin thành công',
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        fullName: updatedUser.fullName || updatedUser.username,
        email: updatedUser.email,
        phone: updatedUser.phone || '',
        avatar: updatedUser.avatar || '',
        role: updatedUser.role,
        status: updatedUser.status,
        provider: updatedUser.provider || 'google'
      }
    })
    
  } catch (error: any) {
    console.error('PUT OAuth user error:', error)
    
    // Handle MongoDB errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0]
      const fieldMap: { [key: string]: string } = {
        username: 'Tên người dùng',
        email: 'Email'
      }
      return NextResponse.json({
        error: `${fieldMap[field] || 'Thông tin'} đã được sử dụng`
      }, { status: 400 })
    }
    
    if (error.name === 'ValidationError') {
      const firstError = Object.values(error.errors)[0] as any
      return NextResponse.json({ error: firstError.message }, { status: 400 })
    }
    
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'OAuth API endpoint',
    methods: ['POST', 'PUT']
  }, { status: 200 })
}