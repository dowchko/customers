import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma/prisma";

export async function POST(req: NextRequest) {
  try {
    const { page, pageSize, filter } = await req.json();

    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (filter?.start && filter?.end) {
      const startDate = new Date(filter.start);
      const endDate = new Date(filter.end);
      endDate.setHours(23, 59, 59, 999);

      where.timeCreated = {
        gte: startDate,
        lte: endDate,
      };
    }

    const list = await prisma.customers.findMany({
      skip,
      take: pageSize,
      where,
      orderBy: { id: "desc" },
      include: {
        authUser: {
          select: {
            username: true,
          },
        },
      },
    });

    const totalCount = await prisma.customers.count();

    return NextResponse.json(
      { succes: true, data: list, totalCount },
      { status: 200 },
    );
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

export async function PUT(req: NextRequest) {
  try {
    const bodyData = await req.json();

    const body = bodyData.data;
    const updated = await prisma.customers.update({
      where: {
        id: Number(body.id),
      },
      data: {
        X1: body.X1,
        CDMA: body.CDMA,
        EVDO: body.EVDO,
        LTE: body.LTE,
        WCDMA: body.WCDMA,
      },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Мөрийг хадгалж чадсангүй.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  await prisma.customers.delete({
    where: {
      id: Number(id),
    },
  });

  return NextResponse.json({ success: true });
}
