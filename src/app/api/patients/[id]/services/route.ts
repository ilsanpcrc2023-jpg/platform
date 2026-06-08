import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST /api/patients/[id]/services — 서비스 기록 추가
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const patientId = Number(id);

  const record = await prisma.serviceRecord.create({
    data: {
      patientId,
      date: body.date || new Date().toISOString().slice(0, 10),
      type: body.type || "대면 진료",
      desc: body.desc || "",
      by: body.by || "",
      duration: body.duration || "",
      tone: body.tone || "blue",
    },
  });

  // 최근 서비스 일자 갱신
  await prisma.patient.update({
    where: { id: patientId },
    data: { last: record.date },
  });

  return NextResponse.json({ record }, { status: 201 });
}
