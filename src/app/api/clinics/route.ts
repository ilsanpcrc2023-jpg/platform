import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/clinics — 연계 의원 목록
export async function GET() {
  const clinics = await prisma.clinic.findMany({ orderBy: { patients: "desc" } });
  const totalReferOut = clinics.reduce((s, c) => s + c.referOut, 0);
  const totalReferBack = clinics.reduce((s, c) => s + c.referBack, 0);
  return NextResponse.json({
    clinics,
    count: clinics.length,
    referOut: totalReferOut,
    referBack: totalReferBack,
  });
}
