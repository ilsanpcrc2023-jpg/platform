import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/homecare — 재택의료 환자 + 집계
export async function GET() {
  const visits = await prisma.homeCare.findMany({ orderBy: { nextVisit: "asc" } });
  const target = await prisma.patient.count({ where: { status: "home" } });
  const pilot = await prisma.patient.count({ where: { pilot: true, reg: { startsWith: "2026-06" } } });
  return NextResponse.json({
    visits,
    target,
    thisWeek: visits.length,
    pilot,
  });
}
