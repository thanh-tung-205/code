// app/api/register/route.ts
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import User from "@/model/user";
import { dbConnect } from "@/lib/mongodb";

// 🔹 Validation helpers
const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidPassword = (password: string): boolean =>
  password.length >= 6 && /(?=.*[0-9])(?=.*[a-zA-Z])/.test(password);

const ERROR_MESSAGES = {
  INVALID_DATA: "Dữ liệu không hợp lệ",
  MISSING_USERNAME: "Tên người dùng là bắt buộc",
  MISSING_EMAIL: "Email là bắt buộc",
  MISSING_PASSWORD: "Mật khẩu là bắt buộc",
  USERNAME_TOO_SHORT: "Tên người dùng phải ít nhất 3 ký tự",
  INVALID_EMAIL: "Định dạng email không hợp lệ",
  PASSWORD_INVALID: "Mật khẩu phải ít nhất 6 ký tự, bao gồm cả chữ và số",
  EMAIL_EXISTS: "Email đã được sử dụng",
  USERNAME_EXISTS: "Tên người dùng đã được sử dụng",
  SYSTEM_ERROR: "Lỗi hệ thống, vui lòng thử lại sau",
};

export async function POST(req: NextRequest) {
  try {
    await dbConnect();

    // ✅ Parse body an toàn
    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: ERROR_MESSAGES.INVALID_DATA }, { status: 400 });
    }

    const { username, email, password, provider = "credentials" } = body;

    // ✅ Validate input
    if (!username?.trim()) {
      return NextResponse.json({ error: ERROR_MESSAGES.MISSING_USERNAME }, { status: 400 });
    }
    if (!email?.trim()) {
      return NextResponse.json({ error: ERROR_MESSAGES.MISSING_EMAIL }, { status: 400 });
    }
    if (!password) {
      return NextResponse.json({ error: ERROR_MESSAGES.MISSING_PASSWORD }, { status: 400 });
    }

    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedUsername.length < 3) {
      return NextResponse.json({ error: ERROR_MESSAGES.USERNAME_TOO_SHORT }, { status: 400 });
    }
    if (!isValidEmail(trimmedEmail)) {
      return NextResponse.json({ error: ERROR_MESSAGES.INVALID_EMAIL }, { status: 400 });
    }
    if (!isValidPassword(password)) {
      return NextResponse.json({ error: ERROR_MESSAGES.PASSWORD_INVALID }, { status: 400 });
    }

    // ✅ Check for existing user (chỉ check username và email)
    const existingUser = (await User.findOne({
      $or: [
        { username: trimmedUsername },
        { email: trimmedEmail }
      ],
    }).lean()) as { email?: string; username?: string } | null;

    if (existingUser) {
      if (existingUser.email === trimmedEmail) {
        return NextResponse.json({ error: ERROR_MESSAGES.EMAIL_EXISTS }, { status: 409 });
      } else if (existingUser.username === trimmedUsername) {
        return NextResponse.json({ error: ERROR_MESSAGES.USERNAME_EXISTS }, { status: 409 });
      }
    }

    // ✅ Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // ✅ Create new user - đảm bảo phone field được handle đúng
    const userData = {
      username: trimmedUsername,
      email: trimmedEmail,
      password: hashedPassword,
      provider,
      role: "customer",
      status: 1,
      phone: null, // ✅ Explicitly set phone to null
    };

    const newUser = await User.create(userData);

    return NextResponse.json(
      {
        success: true,
        message: "Đăng ký thành công",
        user: {
          id: newUser._id.toString(),
          username: newUser.username,
          email: newUser.email,
          role: newUser.role,
          status: newUser.status,
          createdAt: newUser.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Register API Error:", error);

    // ✅ Duplicate key error từ MongoDB
    if (error.code === 11000) {
      if (error.keyPattern?.email) {
return NextResponse.json({ error: ERROR_MESSAGES.EMAIL_EXISTS }, { status: 409 });
      }
      if (error.keyPattern?.username) {
        return NextResponse.json({ error: ERROR_MESSAGES.USERNAME_EXISTS }, { status: 409 });
      }
      // ✅ Xử lý phone index error cụ thể
      if (error.keyPattern?.phone) {
        console.error("Phone index error detected. Please run: db.users.dropIndex('phone_1')");
        return NextResponse.json({ 
          error: "Lỗi hệ thống: index cũ cần được xóa. Vui lòng liên hệ admin." 
        }, { status: 500 });
      }
    }

    // ✅ Validation error của mongoose
    if (error.name === "ValidationError") {
      return NextResponse.json({ error: ERROR_MESSAGES.INVALID_DATA }, { status: 400 });
    }

    // ✅ Lỗi kết nối DB
    if (["MongooseError", "MongoError"].includes(error.name)) {
      return NextResponse.json({ error: "Không thể kết nối đến cơ sở dữ liệu" }, { status: 503 });
    }

    // ✅ Lỗi khác
    return NextResponse.json({ error: ERROR_MESSAGES.SYSTEM_ERROR }, { status: 500 });
  }
}