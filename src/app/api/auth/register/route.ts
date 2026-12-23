import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    const existingAdmin = await prisma.authUser.findUnique({
      where: { username: username },
    });

    if (existingAdmin) {
      return NextResponse.json(
        { success: false, message: "Username already exists" },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.authUser.create({
      data: {
        username,
        password: hashedPassword,
        role: "USER",
        // permission,
      },
    });

    return NextResponse.json({ success: true, message: "success" });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "FORBIDDEN") {
        return NextResponse.json(
          { success: false, message: "Хандах эрх хүрэлцэхгүй" },
          { status: 403 },
        );
      }
    }
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json(
      { error: "Unknown error occurred" },
      { status: 500 },
    );
  }
}
