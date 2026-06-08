import { NextRequest, NextResponse } from "next/server";

// POST /api/ai/generate — 대상군 특성 기반 환자교육 문구 생성
// (platform.html genMessage() 포팅 — 데모용 규칙 기반 생성)
export async function POST(req: NextRequest) {
  const body = await req.json();
  const clinic: string = body.clinic || "";
  const dx: string[] = Array.isArray(body.dx) ? body.dx : [];
  const risks: string[] = Array.isArray(body.risks) ? body.risks : [];
  const prefix = clinic ? `[${clinic}]` : "[일차의료개발센터]";

  // 질병/위험요인 특성에 맞춘 문구 조각
  const dxPhrase: Record<string, string> = {
    고혈압: "혈압 관리를 위해 짜지 않게 드시고 매일 같은 시간에 혈압을 재 주세요.",
    당뇨병: "식후 혈당 관리를 위해 규칙적인 식사와 식후 가벼운 산책을 권합니다.",
    이상지질혈증: "기름진 음식을 줄이고 채소와 등푸른 생선을 늘려보세요.",
    심뇌혈관질환: "가슴 통증이나 어지럼증이 있으면 즉시 센터로 연락 주세요.",
    퇴행성관절염: "관절에 무리가 가지 않는 가벼운 실내 운동을 꾸준히 해주세요.",
    골다공증: "뼈 건강을 위해 칼슘·비타민D 섭취와 가벼운 걷기 운동이 중요합니다.",
    "인지저하/치매": "규칙적인 생활과 가족과의 대화가 인지 건강에 도움이 됩니다.",
    "COPD/천식": "호흡이 가빠지면 무리하지 마시고, 금연이 가장 중요합니다.",
    암: "정기 추적검사 일정을 잘 지켜 주시고 컨디션 변화를 기록해 주세요.",
  };
  const riskPhrase: Record<string, string> = {
    흡연: "흡연은 건강에 해로우니 금연이 가장 중요합니다.",
    음주: "음주량을 줄이는 것이 건강 관리에 도움이 됩니다.",
    운동부족: "하루 30분 가벼운 걷기 운동을 권합니다.",
    영양불량: "끼니를 거르지 마시고 균형 잡힌 식사를 챙겨 주세요.",
  };

  const parts: string[] = [];
  parts.push(" 건강 관리를 위해 안내드립니다.");
  for (const d of dx) if (dxPhrase[d]) parts.push(dxPhrase[d]);
  for (const r of risks) if (riskPhrase[r]) parts.push(riskPhrase[r]);
  parts.push("궁금하신 점은 회신 주시면 상담 도와드리겠습니다.");

  // 특성이 없으면 기본 문구
  let message: string;
  if (dx.length === 0 && risks.length === 0) {
    message =
      prefix +
      " 안녕하세요. 건강 관리를 위해 규칙적인 생활과 꾸준한 운동, 균형 잡힌 식사를 잊지 마세요. 궁금하신 점은 회신 주시면 상담 도와드리겠습니다.";
  } else {
    message = prefix + parts.join(" ");
  }

  return NextResponse.json({ message });
}
