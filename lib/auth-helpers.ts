// app/lib/auth-helpers.ts
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";

export async function getUserIdFromRequest(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  const id = (session?.user as any)?.id;
  return typeof id === "string" && id.length > 0 ? id : null;
}

/** Dùng trong route nếu muốn ném 401 nhanh gọn */
export async function requireUserId(): Promise<string> {
  const userId = await getUserIdFromRequest();
  if (!userId) throw new Error("UNAUTHORIZED");
  return userId;
}
