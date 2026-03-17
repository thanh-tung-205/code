import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import mongoose from "mongoose"; // ✅ Thêm import này
import { dbConnect } from "./mongodb";
import User from "@/model/user";
import bcrypt from "bcryptjs";
import type { UserRole } from "@/app/admin/components/user/role-utils";

const validRoles: UserRole[] = ["admin", "product-lead", "content-lead", "customer"];

// ✅ Check email
function isEmail(input: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(input);
}

// ✅ Redirect theo role
function getRedirectByRole(role: string): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "product-lead":
      return "/admin/products";
    case "content-lead":
      return "/admin/blogs";
    case "customer":
    default:
      return "/";
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        identifier: { label: "Email or Username", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials): Promise<any> {
        try {
          await dbConnect();

          if (!credentials?.identifier || !credentials?.password) {
            throw new Error("Thiếu email/username hoặc mật khẩu");
          }

          const trimmedIdentifier = credentials.identifier.trim().toLowerCase();
          const searchQuery = isEmail(trimmedIdentifier)
            ? { email: trimmedIdentifier }
            : { username: trimmedIdentifier };

          const user = await User.findOne(searchQuery);
          if (!user) throw new Error("Tài khoản không tồn tại");
          if (!user.password) throw new Error("Tài khoản này không có mật khẩu");

          const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
          if (!isPasswordValid) throw new Error("Mật khẩu không đúng");

          if (user.status === 0) {
            throw new Error("Tài khoản đã bị tạm ngưng");
          }

          return {
            id: user._id.toString(),
            name: user.fullName || user.username || "",
            email: user.email || "",
            username: user.username || "",
            avatar: user.avatar || "",
            role: (user.role as UserRole) || "customer",
            status: user.status === 1 ? "active" : "inactive",
            provider: "credentials",
          };
        } catch (error: any) {
          console.error("❌ Authorize error:", error.message);
          return null;
        }
      },
    }),

    // ✅ Google Provider
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      httpOptions: { timeout: 60000, agent: false },
      authorization: {
        url: "https://accounts.google.com/o/oauth2/v2/auth",
        params: {
          scope: "openid email profile",
          access_type: "offline",
          response_type: "code",
          prompt: "select_account"
        }
      },
      token: "https://oauth2.googleapis.com/token",
      userinfo: "https://openidconnect.googleapis.com/v1/userinfo",
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name || `${profile.given_name || ""} ${profile.family_name || ""}`.trim() || profile.email,
          email: profile.email,
          image: profile.picture,
        };
      },
    })
  ],

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },

  jwt: {
    maxAge: 30 * 24 * 60 * 60,
  },

  callbacks: {
    // ✅ THÊM CALLBACK SIGNIN ĐỂ XỬ LÝ GOOGLE OAUTH
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        try {
          await dbConnect();
          
          // Tìm hoặc tạo user trong database
          let dbUser = await User.findOne({ email: user.email });
          
          if (!dbUser) {
            // Tạo user mới nếu chưa tồn tại
            dbUser = await User.create({
              email: user.email,
              fullName: user.name,
              username: user.name?.replace(/\s+/g, '') || user.email?.split('@')[0],
              avatar: user.image,
              provider: "google",
              role: "customer",
              status: 1, // active
              googleId: user.id // Lưu Google ID riêng
            });
          } else {
            // Cập nhật thông tin nếu đã tồn tại
            await User.findByIdAndUpdate(dbUser._id, {
              fullName: user.name,
              avatar: user.image,
              provider: "google",
              googleId: user.id,
              status: dbUser.status || 1
            });
          }
          
          // ✅ QUAN TRỌNG: Ghi đè user.id bằng MongoDB _id
          user.id = dbUser._id.toString(); // Đây là fix chính!
          user.username = dbUser.username;
          user.role = dbUser.role;
          user.status = dbUser.status === 1 ? "active" : "inactive";
          user.provider = "google";
          
          return true;
        } catch (error) {
          console.error("❌ Google signIn error:", error);
          return false;
        }
      }
      return true;
    },

    async jwt({ token, user, account }) {
      if (user && account) {
        token.id = user.id;
        token.username = (user as any).username || "";
        token.name = user.name || (user as any).username || "";
        token.email = user.email || "";
        token.avatar = (user as any).avatar || user.image || "";
        token.role = (user as any).role || "customer";
        token.status = (user as any).status || "active";
        token.provider = account.provider;
      }
      return token;
    },

    async session({ session, token }) {
      try {
        if (token?.id) {
          await dbConnect();
          
          // ✅ Kiểm tra xem token.id có phải MongoDB ObjectId không
          let dbUser;
          
          if (mongoose.Types.ObjectId.isValid(token.id)) {
            // Nếu là ObjectId hợp lệ, tìm theo _id
            dbUser = await User.findById(token.id).lean();
          } else {
            // Nếu không phải ObjectId, có thể là Google ID, tìm theo email
            console.log('Invalid ObjectId, searching by email:', token.email);
            dbUser = await User.findOne({ email: token.email }).lean();
          }

          if (dbUser) {
            session.user = {
              id: dbUser._id.toString(),
              name: dbUser.fullName || dbUser.username || "",
              username: dbUser.username || "",
              email: dbUser.email,
              avatar: dbUser.avatar || "",
              role: validRoles.includes(dbUser.role as UserRole) ? dbUser.role : "customer",
              status: dbUser.status === 1 ? "active" : "inactive",
              provider: dbUser.provider || token.provider || "credentials",
            };
          }
        }
      } catch (err) {
        console.error("❌ Session callback error:", err);
        
        // Fallback với token info
        session.user = {
          id: token.id as string,
          name: token.name || "",
          email: token.email as string,
          username: (token as any).username || "",
          avatar: (token as any).avatar || "",
          role: (token as any).role || "customer",
          status: "active",
          provider: token.provider || "google",
        };
      }
      return session;
    },

    async redirect({ url, baseUrl }) {
      try {
        const roleMatch = url.match(/[?&]role=([^&]+)/);
        if (roleMatch) {
          const role = decodeURIComponent(roleMatch[1]);
          return `${baseUrl}${getRedirectByRole(role)}`;
        }
        if (url.startsWith("/")) return `${baseUrl}${url}`;
        if (new URL(url).origin === baseUrl) return url;
        return baseUrl;
      } catch {
        return baseUrl;
      }
    },
  },

  pages: {
    signIn: "/user/login",
    error: "/auth/error",
    newUser: "/user/account",
  },

  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === "development",
};