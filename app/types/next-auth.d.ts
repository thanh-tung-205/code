// types/next-auth.d.ts
import { DefaultSession, DefaultUser } from "next-auth";
import { JWT as DefaultJWT } from "next-auth/jwt";

type UserRole = "admin" | "product-lead" | "content-lead" | "customer";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      username?: string;   // 👈 thêm
      phone?: string;
      status?: string;
      orderCount?: number;
      avatar?: string;     // 👈 thêm
      provider?: string;   // 👈 thêm
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    role?: UserRole;
    username?: string;   // 👈 thêm
    phone?: string;
    status?: string;
    orderCount?: number;
    avatar?: string;     // 👈 thêm
    provider?: string;   // 👈 thêm
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    role?: UserRole;
    username?: string;   // 👈 thêm
    phone?: string;
    status?: string;
    orderCount?: number;
    avatar?: string;     // 👈 thêm
    provider?: string;   // 👈 thêm
  }
}
