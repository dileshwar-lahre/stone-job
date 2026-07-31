import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    const { username, password } = await req.json();

    const rootUser = process.env.ROOT_USER_NAME || "admin";
    const rootSecret = process.env.ROOT_USER_SECRET || "stonenox123";

    if (username === rootUser && password === rootSecret) {
      const cookieStore = await cookies();
      
      cookieStore.set("stonenox_matrix_session", "root_authenticated_access", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 60 * 60 * 24 * 7, // 7 Days
        path: "/",
      });

      return NextResponse.json(
        { success: true, message: "ROOT_ACCESS_GRANTED" },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { success: false, message: "ACCESS_DENIED" },
      { status: 401 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}