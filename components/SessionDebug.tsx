// components/SessionDebug.tsx
"use client";

import { useSession } from "next-auth/react";
import { useEffect } from "react";

export default function SessionDebug() {
  const { data: session, status } = useSession();

  useEffect(() => {
    console.log("🔍 Client Session Debug:", {
      status,
      session,
      user: session?.user,
      userRole: (session?.user as any)?.role,
      userStatus: (session?.user as any)?.status,
      userId: (session?.user as any)?.id
    });
  }, [session, status]);

  // Chỉ hiện trong development
  if (process.env.NODE_ENV !== 'development') return null;

  return (
    <div className="fixed bottom-4 left-4 bg-black bg-opacity-80 text-white p-4 rounded-lg text-xs max-w-sm z-50">
      <h4 className="font-bold mb-2">Session Debug</h4>
      <div>Status: {status}</div>
      {session?.user && (
        <>
          <div>ID: {(session.user as any).id}</div>
          <div>Role: {(session.user as any).role}</div>
          <div>Status: {(session.user as any).status}</div>
          <div>Email: {session.user.email}</div>
          <div>Name: {session.user.name}</div>
        </>
      )}
    </div>
  );
}