import { NextResponse, NextRequest } from "next/server";
import { prisma } from "@/lib/prisma/prisma";
import { Create } from "@/lib/type/customers";

export async function POST(req: NextRequest) {
  try {
    const reqdata = await req.json();
    const data = reqdata.map((item: Create) => ({
      authUserId: item.authUserId,
      X1: item.X1,
      CDMA: item.CDMA,
      EVDO: item.EVDO,
      LTE: item.LTE,
      WCDMA: item.WCDMA,
      createdAt: new Date(item.CreatedAt),
    }));

    await prisma.customers.createMany({
      data: data,
    });

    return NextResponse.json({ success: true }, { status: 200 });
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
