// //app/lib/mongodb.ts
// import mongoose from "mongoose";

// const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/duantotnghiep";

// let cached = (global as any).mongoose;
// if (!cached) cached = (global as any).mongoose = { conn: null, promise: null };

// export async function dbConnect() {
//   if (cached.conn) return cached.conn;

//   if (!cached.promise) {
//     // mongoose.set("debug", true); // bật nếu muốn xem query log
//     cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false });
//   }

//   try {
//     cached.conn = await cached.promise;
//     const { host, name } = mongoose.connection;
//     console.log(`✅ MongoDB connected → ${host}/${name}`);
//   } catch (error) {
//     console.error("❌ MongoDB connection error:", error);
//     cached.promise = null;
//     throw error;
//   }
//   return cached.conn;
// }

// app/lib/mongodb.ts
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!; // <- nói với TS là chắc chắn có
if (!MONGODB_URI) {
  throw new Error("Missing MONGODB_URI");
}

let cached = (global as any)._mongoose as {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};
if (!cached) cached = (global as any)._mongoose = { conn: null, promise: null };

export async function dbConnect() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10_000,
      maxPoolSize: 10,
    }).then(m => m);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
