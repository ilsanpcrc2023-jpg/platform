import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/stats — 대시보드 집계
export async function GET() {
  const patients = await prisma.patient.findMany();
  const total = patients.length;

  const byStatus = (s: string) => patients.filter((p) => p.status === s).length;

  // 이번 달 신규 (등록일 2026-06)
  const thisMonth = patients.filter((p) => p.reg.startsWith("2026-06")).length;

  // 성별
  const male = patients.filter((p) => p.sex === "남").length;
  const female = total - male;

  // 연령대 분포
  const ageBuckets = { "~49": 0, "50s": 0, "60s": 0, "70s": 0, "80+": 0 };
  for (const p of patients) {
    if (p.age < 50) ageBuckets["~49"]++;
    else if (p.age < 60) ageBuckets["50s"]++;
    else if (p.age < 70) ageBuckets["60s"]++;
    else if (p.age < 80) ageBuckets["70s"]++;
    else ageBuckets["80+"]++;
  }

  // 질병 Top
  const dxCount: Record<string, number> = {};
  for (const p of patients) {
    for (const d of (p.dx || "").split(",").filter(Boolean)) {
      dxCount[d] = (dxCount[d] || 0) + 1;
    }
  }
  const dxTop = Object.entries(dxCount)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));

  // 신호등 카운트
  const traffic = {
    red: byStatus("intensive"),
    amber: byStatus("monitor"),
    green: byStatus("home"),
    black: byStatus("done"),
  };

  return NextResponse.json({
    total,
    intensive: byStatus("intensive"),
    monitor: byStatus("monitor"),
    home: byStatus("home"),
    done: byStatus("done"),
    thisMonth,
    male,
    female,
    ageBuckets,
    dxTop,
    traffic,
  });
}
