import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma/prisma";

export async function POST(req: NextRequest) {
  try {
    const { page, pageSize, user } = await req.json();
    const skip = (page - 1) * pageSize;

    const keyword = user?.trim();

    const where = {
      isDeleted: false,
      ...(keyword ? { username: { contains: keyword } } : {}),
    };

    const adminList = await prisma.authUser.findMany({
      skip,
      take: pageSize,
      where: {
        username: { contains: user },
      },
      orderBy: { id: "desc" },
    });

    const totalCount = await prisma.authUser.count({ where });
    const data = { adminList, totalCount, page, pageSize };
    return NextResponse.json({ succes: true, data: data }, { status: 200 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "FORBIDDEN") {
        return NextResponse.json(
          { success: false, message: "Хандах эрх хүрэлцэхгүй" },
          { status: 403 },
        );
      }
    }
    return NextResponse.json({ error }, { status: 500 });
  }
}
