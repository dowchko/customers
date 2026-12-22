import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(req: NextRequest) {
  try {
    const request = await req.json();

    if (!request.username || !request.password) {
      return NextResponse.json(
        {
          success: false,
          message: "Хэрэглэгчийн нэр эсвэл нууц үг байхгүй байна",
        },
        { status: 400 },
      );
    }

    const user = await prisma.authUser.findUnique({
      where: {
        username: request.username,
        isDeleted: false,
      },
    });

    if (!user || !user.password) {
      return NextResponse.json(
        {
          success: false,
          message: "Хэрэглэгч олдсонгүй эсвэл нууц үг тохирохгүй байна",
        },
        { status: 404 },
      );
    }

    const passwordMatch = await bcrypt.compare(request.password, user.password);

    if (!passwordMatch) {
      return NextResponse.json(
        { success: false, message: "Нууц үг буруу байна" },
        { status: 401 },
      );
    }

    const accessToken = jwt.sign(
      {
        id: user.id,
        username: user.username,
        // permission: user.permission,
      },
      process.env.JWT_SECRET as string,
      { expiresIn: "4h" },
    );

    const refreshToken = jwt.sign(
      {
        id: user.id,
        username: user.username,
        // permission: user.permission,
      },
      process.env.REFRESH_SECRET as string,
      { expiresIn: "7d" },
    );
    return NextResponse.json({
      success: true,
      message: "success",
      data: {
        id: user.id,
        username: user.username,
        accessToken,
        refreshToken,
        // permission: user.permission,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error },
      { status: 500 },
    );
  }
}
