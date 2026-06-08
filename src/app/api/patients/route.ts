import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toPatient } from "@/lib/serialize";

// GET /api/patients — 필터 지원 (platform.html applyFilter 로직을 서버에서 수행)
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const all = await prisma.patient.findMany({ orderBy: { id: "asc" } });
  let list = all.map(toPatient);

  // 종결 제외 활성 환자만
  if (sp.get("activeOnly") === "1") {
    list = list.filter((p) => p.status !== "done");
  }
  // 나이
  const ageOp = sp.get("ageOp");
  const ageVal = parseInt(sp.get("ageVal") || "", 10);
  if (!isNaN(ageVal)) {
    if (ageOp === "이상") list = list.filter((p) => p.age >= ageVal);
    else if (ageOp === "이하") list = list.filter((p) => p.age <= ageVal);
  }
  // 등록일자
  const df = sp.get("dateFrom");
  const dt = sp.get("dateTo");
  if (df) list = list.filter((p) => p.reg >= df);
  if (dt) list = list.filter((p) => p.reg <= dt);
  // 관리군 (하나라도 일치)
  const groups = (sp.get("groups") || "").split(",").filter(Boolean).map(Number);
  if (groups.length) list = list.filter((p) => groups.includes(p.group));
  // 환자 상태 (하나라도 일치)
  const statuses = (sp.get("statuses") || "").split(",").filter(Boolean);
  if (statuses.length) list = list.filter((p) => statuses.includes(p.status));
  // 생활습관 (선택한 것 모두 보유)
  const risks = (sp.get("risks") || "").split(",").filter(Boolean);
  if (risks.length) list = list.filter((p) => risks.every((r) => p.risks.includes(r)));
  // 질병 (하나라도 보유)
  const dxs = (sp.get("dxs") || "").split(",").filter(Boolean);
  if (dxs.length) list = list.filter((p) => dxs.some((d) => p.dx.includes(d)));

  return NextResponse.json({ patients: list, total: all.length });
}

// POST /api/patients — 신규 환자 등록 (등록 폼)
export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.name || !body.birth || !body.sex) {
    return NextResponse.json({ error: "이름, 생년월일, 성별은 필수입니다." }, { status: 400 });
  }
  if (!body.consent) {
    return NextResponse.json({ error: "개인정보 수집·이용 동의가 필요합니다." }, { status: 400 });
  }

  // 나이 계산
  const birthYear = parseInt(String(body.birth).slice(0, 4), 10);
  const age = body.age ?? (isNaN(birthYear) ? 0 : new Date().getFullYear() - birthYear);
  const dx: string[] = Array.isArray(body.dx) ? body.dx : [];
  const risks: string[] = Array.isArray(body.risks) ? body.risks : [];
  const today = new Date().toISOString().slice(0, 10);

  // 관리군 → 상태 추정
  const group = Number(body.group) || 1;
  const status =
    body.status ||
    (body.pilot ? "home" : group === 1 ? "intensive" : group === 4 ? "home" : "monitor");

  const created = await prisma.patient.create({
    data: {
      name: body.name,
      birth: body.birth,
      sex: body.sex,
      age,
      status,
      group,
      prog: 0,
      progText: "진행중",
      last: today,
      reg: today,
      dx: dx.join(","),
      risks: risks.join(","),
      phone: body.phone || null,
      address: body.address || null,
      pilot: !!body.pilot,
      consent: !!body.consent,
    },
  });

  return NextResponse.json({ patient: toPatient(created) }, { status: 201 });
}
