// app/api/user/information/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { dbConnect } from "@/lib/mongodb"
import User from "@/model/user"
import jwt from "jsonwebtoken"

// Verify JWT token
function verifyToken(token: string) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET!) as any
  } catch {
    return null
  }
}

// GET - Lấy thông tin user
export async function GET(request: NextRequest) {
  try {
    await dbConnect()
    
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const email = searchParams.get('email')
    
    if (!id && !email) {
      return NextResponse.json({ error: 'Cần id hoặc email' }, { status: 400 })
    }
    
    let user
    if (id) {
      user = await User.findById(id)
    } else {
      user = await User.findOne({ email })
    }
    
    if (!user) {
      return NextResponse.json({ error: 'Không tìm thấy user' }, { status: 404 })
    }
    
    return NextResponse.json({
      success: true,
      user: {
        id: user._id,
        // username: user.username,
        // name: user.name || user.username,
        // fullName: user.name || user.username,
        username: user.username,
        fullName: user.fullName || user.username, // ✅ sửa lại
        email: user.email,
        phone: user.phone || '',
        avatar: user.avatar || '',
        role: user.role,
        status: user.status,
        provider: user.provider || 'credentials',
        address: user.address || []
      }
    })
    
  } catch (error) {
    console.error('GET user error:', error)
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 })
  }
}

// PUT - Cập nhật thông tin user
export async function PUT(request: NextRequest) {
  try {
    await dbConnect()
    
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json({ error: 'Cần id để cập nhật' }, { status: 400 })
    }
    
    // Verify token (optional, tùy bạn có muốn check auth không)
    const authHeader = request.headers.get('authorization')
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1]
      const decoded = verifyToken(token)
      if (!decoded || decoded.id !== id) {
        console.log('Token verification failed or user mismatch')
        // Có thể cho qua hoặc return error tùy yêu cầu bảo mật
      }
    }
    
    const body = await request.json()
    const { username, email, phone } = body
    
    // Validation
    if (username && username.trim().length < 2) {
      return NextResponse.json({ error: 'Tên phải ít nhất 2 ký tự' }, { status: 400 })
    }
    
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Email không hợp lệ' }, { status: 400 })
    }
    
    // Tìm user
    const user = await User.findById(id)
    if (!user) {
      return NextResponse.json({ error: 'Không tìm thấy user' }, { status: 404 })
    }
    
    // Chuẩn bị data update
    const updateData: any = {}
    
    if (username && username.trim()) {
      const trimmedUsername = username.trim()
      // Check username unique (nếu thay đổi)
      if (trimmedUsername !== user.username) {
        const existingUser = await User.findOne({ 
          username: trimmedUsername,
          _id: { $ne: id }
        })
        if (existingUser) {
          return NextResponse.json({ error: 'Tên người dùng đã tồn tại' }, { status: 400 })
        }
      }
      updateData.username = trimmedUsername
      updateData.name = trimmedUsername // Update cả name
    }
    
    if (email !== undefined) {
      if (email.trim()) {
        const trimmedEmail = email.trim().toLowerCase()
        // Check email unique (nếu thay đổi)
        if (trimmedEmail !== user.email) {
          const existingUser = await User.findOne({ 
            email: trimmedEmail,
            _id: { $ne: id }
          })
          if (existingUser) {
            return NextResponse.json({ error: 'Email đã tồn tại' }, { status: 400 })
          }
        }
        updateData.email = trimmedEmail
      } else {
        updateData.email = '' // Cho phép xóa email
      }
    }
    
    if (phone !== undefined) {
      updateData.phone = phone.trim()
    }
    
    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    )
    
    if (!updatedUser) {
      return NextResponse.json({ error: 'Cập nhật thất bại' }, { status: 500 })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Cập nhật thành công',
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        // name: updatedUser.name || updatedUser.username,
        fullName: updatedUser.fullName || updatedUser.username, // ✅ chỉ dùng fullName
        email: updatedUser.email,
        phone: updatedUser.phone || '',
        avatar: updatedUser.avatar || '',
        role: updatedUser.role,
        status: updatedUser.status,
        provider: updatedUser.provider || 'credentials'
      }
    })
    
  } catch (error: any) {
    console.error('PUT user error:', error)
    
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