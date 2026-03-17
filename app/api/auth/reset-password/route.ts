import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { dbConnect } from "../../../../lib/mongodb";
import User from "../../../../model/user";
import Otp from "../../../../model/otp";

// Method: POST
// http://localhost:3000/api/auth/reset-password
export async function POST(req: Request) {
  await dbConnect();
  
  const { email, newPassword } = await req.json();
  
  // Validate input
  if (!email || !newPassword) {
    return NextResponse.json({ error: "Thiếu thông tin email hoặc mật khẩu" }, { status: 400 });
  }
  
  // Validate password requirements
  if (newPassword.length < 6) {
    return NextResponse.json({ error: "Mật khẩu phải ít nhất 6 ký tự" }, { status: 400 });
  }
  
  if (!/[a-zA-Z]/.test(newPassword)) {
    return NextResponse.json({ error: "Mật khẩu phải chứa ít nhất một chữ cái" }, { status: 400 });
  }
  
  if (!/[0-9]/.test(newPassword)) {
    return NextResponse.json({ error: "Mật khẩu phải chứa ít nhất một chữ số" }, { status: 400 });
  }
  
  try {
    const searchEmail = email.trim().toLowerCase();
    
    console.log('🔍 Reset password for email:', searchEmail);
    
    // Find user by email
    const user = await User.findOne({ email: searchEmail });
    
    if (!user) {
      console.log('❌ User not found');
      return NextResponse.json({ error: "Không tìm thấy người dùng" }, { status: 404 });
    }
    
    // Check if there's a valid OTP record (meaning OTP was verified)
    const otpRecord = await Otp.findOne({ email: searchEmail });
    
    if (!otpRecord) {
      console.log('❌ No OTP record found - OTP verification required');
      return NextResponse.json({ error: "Chưa xác minh OTP hoặc OTP đã hết hạn" }, { status: 403 });
    }
    
    // Check if OTP has expired
    if (new Date() > otpRecord.expires) {
      console.log('❌ OTP has expired');
      // Delete expired OTP
      await Otp.deleteOne({ email: searchEmail });
      return NextResponse.json({ error: "OTP đã hết hạn, vui lòng yêu cầu OTP mới" }, { status: 403 });
    }
    
    console.log('✅ OTP record valid, proceeding with password reset');
    
    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update user with new password
    user.password = hashedPassword;
    await user.save();
    
    // Delete the used OTP record
    await Otp.deleteOne({ email: searchEmail });
    
    console.log('✅ Password reset successful and OTP cleaned up');
    
    return NextResponse.json({ message: "Đổi mật khẩu thành công" });
    
  } catch (error) {
    console.error('❌ Error resetting password:', error);
    return NextResponse.json({ error: "Lỗi server, vui lòng thử lại" }, { status: 500 });
  }
}