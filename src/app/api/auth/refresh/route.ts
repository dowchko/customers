import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma/prisma";

export async function POST(req: NextRequest) {
  try {
    const { refreshToken } = await req.json();

    const secret = process.env.REFRESH_SECRET as string;

    const decoded = jwt.verify(refreshToken, secret) as { id: number };

    const user = await prisma.authUser.findUnique({
      where: {
        id: decoded.id,
      },
      select: {
        id: true,
        username: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Хэрэглэгч олдсонгүй" },
        { status: 404 },
      );
    }

    const newAccessToken = jwt.sign(
      {
        id: user.id,
        username: user.username,
        // permission: user.permission,
      },
      process.env.JWT_SECRET as string,
      { expiresIn: "4h" },
    );

    return NextResponse.json({
      success: true,
      data: {
        accessToken: newAccessToken,
        refreshToken,
        user,
      },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
