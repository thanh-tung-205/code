// app/api/send-consultation/route.ts
import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: NextRequest) {
  try {
    const { fullName, phone, email, message } = await request.json();

    // Validate required fields
    if (!fullName || !phone || !email) {
      return NextResponse.json(
        { error: 'Vui lòng điền đầy đủ thông tin bắt buộc' },
        { status: 400 }
      );
    }

    // Create transporter (sử dụng Gmail SMTP)
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER, // Your gmail
        pass: process.env.GMAIL_APP_PASSWORD, // App password from Gmail
      },
    });

    // Email content
    const emailContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
        <h1 style="color: white; margin: 0; font-size: 24px;">🔔 Yêu cầu tư vấn mới</h1>
        <p style="color: #f0f0f0; margin: 10px 0 0 0;">Từ website AURA</p>
      </div>
      
      <div style="background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none;">
        <h2 style="color: #333; margin-bottom: 20px; font-size: 20px;">Thông tin khách hàng:</h2>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #555; width: 120px;">👤 Họ tên:</td>
              <td style="padding: 8px 0; color: #333;">${fullName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #555;">📞 SĐT:</td>
              <td style="padding: 8px 0; color: #333;">${phone}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #555;">📧 Email:</td>
              <td style="padding: 8px 0; color: #333;">${email}</td>
            </tr>
          </table>
        </div>
        
        ${message ? `
        <div style="margin-bottom: 20px;">
          <h3 style="color: #333; margin-bottom: 10px;">💬 Ghi chú từ khách hàng:</h3>
          <div style="background: #f0f4f8; padding: 15px; border-left: 4px solid #667eea; border-radius: 4px;">
            <p style="margin: 0; color: #555; line-height: 1.6;">${message}</p>
          </div>
        </div>
        ` : ''}
        
        <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 15px; margin-top: 20px;">
          <p style="margin: 0; color: #856404;">
            <strong>⏰ Thời gian:</strong> ${new Date().toLocaleString('vi-VN')}
          </p>
        </div>
      </div>
      
      <div style="background: #f8f9fa; padding: 20px; border-radius: 0 0 10px 10px; text-align: center; border: 1px solid #e0e0e0; border-top: none;">
        <p style="margin: 0; color: #666; font-size: 14px;">
          Email này được gửi tự động từ hệ thống website AURA
        </p>
      </div>
    </div>
    `;

    // Send email
    await transporter.sendMail({
      from: `"AURA Website" <${process.env.GMAIL_USER}>`,
      to: 'vantqps39315@gmail.com',
      subject: `🔔 Yêu cầu tư vấn từ ${fullName} - ${phone}`,
      html: emailContent,
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Email đã được gửi thành công' 
    });

  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { error: 'Có lỗi xảy ra khi gửi email' },
      { status: 500 }
    );
  }
}