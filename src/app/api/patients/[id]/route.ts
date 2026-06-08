import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toPatient } from "@/lib/serialize";

// GET /api/patients/[id] — 환자 + 케어플랜 + 서비스 기록
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const patient = await prisma.patient.findUnique({
    where: { id: Number(id) },
    include: {
      carePlans: true,
      serviceRecords: { orderBy: { date: "desc" } },
      measurements: { orderBy: { date: "asc" } },
    },
  });
  if (!patient) {
    return NextResponse.json({ error: "환자를 찾을 수 없습니다." }, { status: 404 });
  }
  return NextResponse.json({
    patient: toPatient(patient),
    carePlans: patient.carePlans,
    serviceRecords: patient.serviceRecords,
    measurements: patient.measurements,
  });
}

// PUT /api/patients/[id] — 정보 수정
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const data: Record<string, unknown> = {};
  for (const key of ["name", "phone", "address", "doctor", "nurse", "status", "group", "prog", "progText"]) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  if (Array.isArray(body.dx)) data.dx = body.dx.join(",");
  if (Array.isArray(body.risks)) data.risks = body.risks.join(",");

  const updated = await prisma.patient.update({ where: { id: Number(id) }, data });
  return NextResponse.json({ patient: toPatient(updated) });
}
