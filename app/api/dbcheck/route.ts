import { NextResponse } from "next/server";
export const runtime = 'nodejs';
import mongoose from "mongoose";
import { dbConnect } from "../../../lib/mongodb";

export async function GET() {
  try {
    await dbConnect();
    const state = mongoose.connection.readyState; // 1 = connected
    return NextResponse.json({
      status: state === 1 ? "ok" : "not-connected",
      host: mongoose.connection.host,
      db: mongoose.connection.name,
      state, // 0=disconnected,1=connected,2=connecting,3=disconnecting
    });
  } catch (err: any) {
    return NextResponse.json(
      { status: "error", message: err.message },
      { status: 500 }
    );
  }
}
