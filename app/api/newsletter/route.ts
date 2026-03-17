// app/api/newsletter/route.ts
import { NextResponse } from "next/server";
export const runtime = 'nodejs';
import nodemailer from "nodemailer";

function requireEnv(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ENV: ${name}`);
  return v;
}

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ message: "Vui lòng nhập email" }, { status: 400 });
    }

    // Lấy ENV (ném lỗi nếu thiếu)
    const EMAIL_USER = requireEnv("EMAIL_USER");
    const EMAIL_PASS = requireEnv("EMAIL_PASS");
    const SHOP_OWNER_EMAIL = requireEnv("SHOP_OWNER_EMAIL");

    // Cấu hình SMTP (Gmail)
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT || 465),
      secure: (process.env.SMTP_SECURE ?? "true") === "true", // 465 = true, 587 = false
      auth: { user: EMAIL_USER, pass: EMAIL_PASS },
    });

    // Kiểm tra cred trước khi gửi
    await transporter.verify();

    // Gửi cho chủ shop
    await transporter.sendMail({
      from: `"Form Đăng Ký Website" <${EMAIL_USER}>`,
      to: SHOP_OWNER_EMAIL,
      subject: "Có khách hàng mới đăng ký nhận tin",
      text: `Email khách hàng: ${email}`,
    });

    // Gửi xác nhận cho khách
    await transporter.sendMail({
      from: `"Shop Aura" <${EMAIL_USER}>`,
      to: email,
      subject: "Bạn đã đăng ký nhận tin thành công",
      html: `<div style="font-family: Arial; padding: 20px">
               <h2 style="color:#a50034">🎉 Chào mừng bạn đến với Shop Aura!</h2>
               <p>Cảm ơn bạn đã đăng ký nhận bản tin.</p>
             </div>`,
    });

    return NextResponse.json({ message: "Đăng ký thành công! Vui lòng kiểm tra email." });
  } catch (err: any) {
    console.error("Lỗi gửi email:", err);
    const msg = err?.message || "Gửi email thất bại.";
    return NextResponse.json({ message: `Gửi email thất bại: ${msg}` }, { status: 500 });
  }
}
