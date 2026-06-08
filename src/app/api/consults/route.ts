import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/consults — 상담(Two-way) 목록 + 집계
export async function GET() {
  const consults = await prisma.consult.findMany({ orderBy: { lastContact: "desc" } });
  const intensive = await prisma.patient.count({ where: { status: "intensive" } });
  const replies = consults.filter((c) => c.source === "reply").length;
  const refers = consults.filter((c) => c.source === "refer").length;
  return NextResponse.json({ consults, intensive, replies, refers });
}
