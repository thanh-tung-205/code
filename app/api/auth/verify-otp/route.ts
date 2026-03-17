import { NextResponse } from "next/server";
import { dbConnect } from "../../../../lib/mongodb";
import User from "../../../../model/user";
import Otp from "../../../../model/otp";

// Method: POST
// http://localhost:3000/api/auth/verify-otp
export async function POST(req: Request) {
  await dbConnect();
  
  const { email, otp } = await req.json();
  
  // DEBUG: Log input
  console.log('🔍 Verify OTP request:', {
    email: email,
    otp: otp,
    emailTrimmed: email?.trim().toLowerCase()
  });
  
  // Validate input
  if (!email || !otp) {
    return NextResponse.json({ error: "Email và OTP là bắt buộc" }, { status: 400 });
  }
  
  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return NextResponse.json({ error: "Email không hợp lệ" }, { status: 400 });
  }
  
  // Validate OTP format (6 digits)
  if (!/^\d{6}$/.test(otp)) {
    return NextResponse.json({ error: "OTP phải có 6 chữ số" }, { status: 400 });
  }
  
  try {
    const searchEmail = email.trim().toLowerCase();
    
    // DEBUG: Search for user first
    console.log('🔍 Searching for user with email:', searchEmail);
    
    const user = await User.findOne({ email: searchEmail });
    if (!user) {
      console.log('❌ User not found');
      return NextResponse.json({ error: "Không tìm thấy người dùng" }, { status: 404 });
    }
    
    // Now search for OTP in OTP collection
    console.log('🔍 Searching for OTP with email:', searchEmail);
    
    const otpRecord = await Otp.findOne({ email: searchEmail });
    
    // DEBUG: Log OTP search result
    if (!otpRecord) {
      console.log('❌ OTP record not found');
      return NextResponse.json({ error: "Không có mã OTP nào được tạo cho tài khoản này" }, { status: 400 });
    }
    
    console.log('✅ OTP record found:', {
      email: otpRecord.email,
      otp: otpRecord.otp,
      expires: otpRecord.expires,
      isExpired: new Date() > otpRecord.expires
    });
    
    // Check if OTP has expired
    if (new Date() > otpRecord.expires) {
      console.log('❌ OTP expired');
      
      // Delete expired OTP
      await Otp.deleteOne({ email: searchEmail });
      
      return NextResponse.json({ error: "Mã OTP đã hết hạn, vui lòng yêu cầu mã mới" }, { status: 400 });
    }
    
    // Check if OTP matches
    console.log('🔍 Comparing OTPs:', {
      recordOtp: otpRecord.otp,
      inputOtp: otp.trim(),
      match: otpRecord.otp === otp.trim()
    });
    
    if (otpRecord.otp !== otp.trim()) {
      return NextResponse.json({ error: "Mã OTP không chính xác" }, { status: 400 });
    }
    
    // OTP is valid - we can keep the OTP record for password reset
    // or delete it here if you prefer one-time use
    console.log('✅ OTP verified successfully');
    
    return NextResponse.json({
      message: "Mã OTP hợp lệ",
      email: email,
      verified: true
    });
    
  } catch (error) {
    console.error('❌ Error in verify OTP:', error);
    return NextResponse.json({
      error: "Có lỗi xảy ra, vui lòng thử lại sau"
    }, { status: 500 });
  }
}