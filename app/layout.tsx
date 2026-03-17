import React from "react";
import { Roboto } from "next/font/google";
import "./globals.css";

import Providers from "./providers";
import UserInfoHandler from "@/components/UserInfoHandler";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
        <head>
        <link
          href="https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css"
          rel="stylesheet"
        />
        </head>
      <body className={`${roboto.variable} antialiased`}>
        <Providers>
          {/* ✅ Component này sẽ handle localStorage */}
          <UserInfoHandler />
          {children}  
        </Providers>
      </body>
    </html>
  );
}