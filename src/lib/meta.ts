// 환자 상태 메타 (platform.html STATUS_META 포팅)
export const STATUS_META: Record<string, { cls: string; text: string }> = {
  intensive: { cls: "intensive", text: "집중관리군" },
  monitor: { cls: "monitor", text: "비대면모니터링" },
  home: { cls: "home", text: "재택의료" },
  done: { cls: "done", text: "서비스종료" },
};

// 신호등 관제센터 매핑
export const TRAFFIC_ORDER = [
  { st: "intensive", cls: "red", label: "집중관리군" },
  { st: "monitor", cls: "amber", label: "비대면 모니터링" },
  { st: "home", cls: "green", label: "안정/추적관리" },
  { st: "done", cls: "black", label: "서비스종료" },
] as const;

export const DISEASES = [
  "고혈압", "당뇨병", "이상지질혈증", "심뇌혈관질환", "퇴행성관절염",
  "골다공증", "인지저하/치매", "COPD/천식", "암", "기타",
];

export const RISKS = ["흡연", "음주", "운동부족", "영양불량"];

export type Patient = {
  id: number;
  name: string;
  birth: string;
  sex: string;
  age: number;
  status: string;
  group: number;
  prog: number;
  progText: string;
  last: string;
  reg: string;
  dx: string[];
  risks: string[];
  phone?: string | null;
  address?: string | null;
  doctor?: string | null;
  nurse?: string | null;
  regNo?: string | null;
  hba1c?: string | null;
  bp?: string | null;
  program?: string | null;
  pilot?: boolean;
  dxText?: string;
};
