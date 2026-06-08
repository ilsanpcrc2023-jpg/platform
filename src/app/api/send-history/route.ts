import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/send-history — 발송 이력
export async function GET() {
  const history = await prisma.sendHistory.findMany({ orderBy: { date: "desc" } });
  return NextResponse.json({ history });
}

// POST /api/send-history — 환자교육 문자 발송 기록
export async function POST(req: NextRequest) {
  const body = await req.json();
  const created = await prisma.sendHistory.create({
    data: {
      date: body.date || new Date().toISOString().slice(0, 10),
      dose: Number(body.dose) || 1,
      targetGroup: body.targetGroup || "",
      message: body.message || "",
      received: Number(body.received) || 0,
    },
  });
  return NextResponse.json({ record: created }, { status: 201 });
}
