import { NextResponse } from "next/server";
import { dbConnect } from "../../../../lib/mongodb";
import User from "../../../../model/user";
import Otp from "../../../../model/otp";
import nodemailer from "nodemailer";

// Create transporter configuration
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
};

// Method: POST
// http://localhost:3000/api/auth/forgot-password
export async function POST(req: Request) {
  await dbConnect();
  
  const { email } = await req.json();
  
  // Validate input
  if (!email) {
    return NextResponse.json({ error: "Email là bắt buộc" }, { status: 400 });
  }
  
  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return NextResponse.json({ error: "Email không hợp lệ" }, { status: 400 });
  }
  
  try {
    // Find user by email (normalized to lowercase)
    const searchEmail = email.trim().toLowerCase();
    console.log('🔍 Searching for user with email:', searchEmail);
    
    const user = await User.findOne({ email: searchEmail });
    
    if (!user) {
      console.log('❌ User not found with email:', searchEmail);
      
      // Debug: Show available emails
      const allUsers = await User.find({}, 'email').limit(10);
      console.log('📧 Available emails in DB:', allUsers.map(u => u.email));
      
      return NextResponse.json({ error: "Email không tồn tại trong hệ thống" }, { status: 404 });
    }
    
    console.log('✅ User found, generating OTP for:', user.email);
    
    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Set OTP expiration time (10 minutes from now)
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    
    console.log('🔑 Generated OTP:', otp, 'expires at:', otpExpires);
    
    // Save OTP to separate OTP collection (replace existing OTP if any)
    try {
      console.log('💾 Attempting to save OTP:', {
        email: searchEmail,
        otp: otp,
        expires: otpExpires
      });
      
      const otpRecord = await Otp.findOneAndUpdate(
        { email: searchEmail },
        {
          email: searchEmail,
          otp: otp,
          expires: otpExpires
        },
        { 
          upsert: true, // Create if doesn't exist, update if exists
          new: true // Return the updated document
        }
      );
      
      console.log('💾 OTP saved to OTP collection:', {
        _id: otpRecord._id,
        email: otpRecord.email,
        otp: otpRecord.otp,
        expires: otpRecord.expires
      });
      
      // Verify the save by querying back
      const verifyOtp = await Otp.findOne({ email: searchEmail });
      console.log('🔍 Verification query result:', verifyOtp);
      
    } catch (saveError) {
      console.error('❌ Error saving OTP to database:', saveError);
      return NextResponse.json({
        error: "Không thể lưu mã OTP, vui lòng thử lại"
      }, { status: 500 });
    }
    
    // Create transporter and mail options
    console.log('📧 Email config check:', {
      user: process.env.GMAIL_USER ? 'SET' : 'MISSING',
      pass: process.env.GMAIL_APP_PASSWORD ? 'SET' : 'MISSING'
    });
    
    const transporter = createTransporter();
    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: email,
      subject: 'Mã OTP đặt lại mật khẩu',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Đặt lại mật khẩu</h2>
          <p>Bạn đã yêu cầu đặt lại mật khẩu. Mã OTP của bạn là:</p>
          <div style="background-color: #f0f0f0; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
            ${otp}
          </div>
          <p><strong>Mã này sẽ hết hạn sau 10 phút.</strong></p>
          <p>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
        </div>
      `,
    };
    
    // Send email
    console.log('📧 Attempting to send email to:', email);
    console.log('📧 Mail options:', {
      from: process.env.GMAIL_USER,
      to: email,
      subject: 'Mã OTP đặt lại mật khẩu'
    });
    
    try {
      const info = await transporter.sendMail(mailOptions);
      console.log('✅ Email sent successfully:', {
        messageId: info.messageId,
        response: info.response
      });
      
      return NextResponse.json({
        message: "Mã OTP đã được gửi đến email của bạn",
        email: email
      });
      
    } catch (emailError) {
      console.error('❌ Email sending failed:', emailError);
      
      // OTP đã được lưu, chỉ email thất bại
      return NextResponse.json({
        message: "Mã OTP đã được tạo nhưng email gửi thất bại. OTP: " + otp,
        email: email,
        tempOtp: otp // Tạm thời trả về OTP để test
      });
    }
    
  } catch (error) {
    console.error('Error in forgot password:', error);
    
    // Check if it's an email sending error
    if (error instanceof Error && error.message.includes('Invalid login')) {
      return NextResponse.json({
        error: "Cấu hình email không đúng, vui lòng liên hệ admin"
      }, { status: 500 });
    }
    
    return NextResponse.json({
      error: "Có lỗi xảy ra, vui lòng thử lại sau"
    }, { status: 500 });
  }
}