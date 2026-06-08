import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type BasePatient = {
  name: string;
  birth: string;
  sex: string;
  age: number;
  dxText: string;
  status: string;
  group: number;
  prog: number;
  progText: string;
  last: string;
  reg: string;
  dx: string[];
  risks: string[];
};

// platform.html 원본의 명시적 데모 환자 (26명)
const BASE: BasePatient[] = [
  { name: "최재봉", birth: "1958-03-11", sex: "남", age: 68, dxText: "제2형 당뇨, 고혈압", status: "intensive", group: 1, prog: 50, progText: "2/4주차", last: "2026-06-03", reg: "2026-05-20", dx: ["당뇨병", "고혈압"], risks: ["음주"] },
  { name: "민지환", birth: "1954-07-22", sex: "남", age: 72, dxText: "만성신장질환", status: "done", group: 3, prog: 100, progText: "12/12주차", last: "2026-05-28", reg: "2026-02-10", dx: ["기타"], risks: [] },
  { name: "김순례", birth: "1947-02-09", sex: "여", age: 79, dxText: "심부전, 골관절염", status: "home", group: 4, prog: 30, progText: "진행중", last: "2026-06-04", reg: "2026-05-28", dx: ["심뇌혈관질환", "퇴행성관절염"], risks: ["운동부족"] },
  { name: "박영수", birth: "1961-11-30", sex: "남", age: 65, dxText: "고혈압, 이상지질혈증", status: "monitor", group: 2, prog: 70, progText: "진행중", last: "2026-06-02", reg: "2026-04-15", dx: ["고혈압", "이상지질혈증"], risks: ["흡연", "음주"] },
  { name: "이정아", birth: "1968-05-17", sex: "여", age: 58, dxText: "제2형 당뇨", status: "monitor", group: 2, prog: 45, progText: "진행중", last: "2026-05-30", reg: "2026-05-02", dx: ["당뇨병"], risks: ["영양불량"] },
  { name: "정복순", birth: "1945-09-03", sex: "여", age: 80, dxText: "골다공증, 퇴행성관절염", status: "home", group: 4, prog: 40, progText: "진행중", last: "2026-06-01", reg: "2026-03-22", dx: ["골다공증", "퇴행성관절염"], risks: ["운동부족"] },
  { name: "한상철", birth: "1956-12-21", sex: "남", age: 69, dxText: "고혈압", status: "monitor", group: 2, prog: 55, progText: "진행중", last: "2026-05-29", reg: "2026-05-18", dx: ["고혈압"], risks: ["흡연"] },
  { name: "오미선", birth: "1963-06-08", sex: "여", age: 62, dxText: "당뇨, 이상지질혈증", status: "intensive", group: 1, prog: 25, progText: "1/4주차", last: "2026-06-04", reg: "2026-06-01", dx: ["당뇨병", "이상지질혈증"], risks: ["영양불량", "운동부족"] },
  { name: "서동욱", birth: "1950-01-14", sex: "남", age: 76, dxText: "COPD, 천식", status: "home", group: 4, prog: 60, progText: "진행중", last: "2026-05-27", reg: "2026-01-30", dx: ["COPD/천식"], risks: ["흡연"] },
  { name: "배현주", birth: "1972-08-25", sex: "여", age: 53, dxText: "고혈압", status: "monitor", group: 2, prog: 35, progText: "진행중", last: "2026-05-26", reg: "2026-05-12", dx: ["고혈압"], risks: [] },
  { name: "윤태진", birth: "1959-04-19", sex: "남", age: 67, dxText: "당뇨, 심뇌혈관질환", status: "intensive", group: 1, prog: 75, progText: "3/4주차", last: "2026-06-03", reg: "2026-05-10", dx: ["당뇨병", "심뇌혈관질환"], risks: ["음주", "흡연"] },
  { name: "강말순", birth: "1943-10-30", sex: "여", age: 82, dxText: "인지저하, 골다공증", status: "home", group: 4, prog: 20, progText: "진행중", last: "2026-06-02", reg: "2026-04-05", dx: ["인지저하/치매", "골다공증"], risks: [] },
  { name: "임경호", birth: "1965-02-28", sex: "남", age: 61, dxText: "이상지질혈증", status: "monitor", group: 3, prog: 50, progText: "진행중", last: "2026-05-24", reg: "2026-03-15", dx: ["이상지질혈증"], risks: ["음주"] },
  { name: "조영자", birth: "1951-07-07", sex: "여", age: 74, dxText: "당뇨, 고혈압", status: "intensive", group: 1, prog: 50, progText: "2/4주차", last: "2026-06-01", reg: "2026-05-25", dx: ["당뇨병", "고혈압"], risks: ["운동부족"] },
  { name: "신광수", birth: "1948-11-11", sex: "남", age: 77, dxText: "암(위암 추적관리)", status: "done", group: 3, prog: 100, progText: "종결", last: "2026-05-15", reg: "2025-12-20", dx: ["암"], risks: [] },
  { name: "권나래", birth: "1980-03-09", sex: "여", age: 45, dxText: "고혈압", status: "monitor", group: 2, prog: 30, progText: "진행중", last: "2026-05-31", reg: "2026-05-20", dx: ["고혈압"], risks: ["흡연", "영양불량"] },
  { name: "홍판석", birth: "1957-06-16", sex: "남", age: 68, dxText: "당뇨, 퇴행성관절염", status: "home", group: 4, prog: 45, progText: "진행중", last: "2026-06-04", reg: "2026-02-28", dx: ["당뇨병", "퇴행성관절염"], risks: ["음주"] },
  { name: "문해숙", birth: "1962-09-22", sex: "여", age: 63, dxText: "이상지질혈증, 골다공증", status: "monitor", group: 2, prog: 40, progText: "진행중", last: "2026-05-28", reg: "2026-04-22", dx: ["이상지질혈증", "골다공증"], risks: [] },
  { name: "천명기", birth: "1953-05-05", sex: "남", age: 73, dxText: "심뇌혈관질환", status: "intensive", group: 1, prog: 25, progText: "1/4주차", last: "2026-06-05", reg: "2026-06-02", dx: ["심뇌혈관질환"], risks: ["흡연", "음주"] },
  { name: "노은영", birth: "1975-12-01", sex: "여", age: 50, dxText: "당뇨", status: "monitor", group: 3, prog: 60, progText: "진행중", last: "2026-05-23", reg: "2026-03-30", dx: ["당뇨병"], risks: ["영양불량"] },
  { name: "구자룡", birth: "1946-08-18", sex: "남", age: 79, dxText: "COPD, 고혈압", status: "home", group: 4, prog: 35, progText: "진행중", last: "2026-06-03", reg: "2026-01-12", dx: ["COPD/천식", "고혈압"], risks: ["흡연"] },
  { name: "장미경", birth: "1969-04-27", sex: "여", age: 57, dxText: "고혈압, 당뇨", status: "monitor", group: 2, prog: 50, progText: "진행중", last: "2026-05-29", reg: "2026-05-08", dx: ["고혈압", "당뇨병"], risks: ["운동부족"] },
  { name: "엄기복", birth: "1955-10-14", sex: "남", age: 70, dxText: "당뇨, 이상지질혈증", status: "intensive", group: 1, prog: 75, progText: "3/4주차", last: "2026-06-04", reg: "2026-05-14", dx: ["당뇨병", "이상지질혈증"], risks: ["음주"] },
  { name: "백진희", birth: "1978-01-23", sex: "여", age: 47, dxText: "고혈압", status: "done", group: 2, prog: 100, progText: "종결", last: "2026-05-10", reg: "2026-01-25", dx: ["고혈압"], risks: [] },
  { name: "표동수", birth: "1949-07-31", sex: "남", age: 75, dxText: "퇴행성관절염, 골다공증", status: "home", group: 4, prog: 30, progText: "진행중", last: "2026-06-02", reg: "2026-02-18", dx: ["퇴행성관절염", "골다공증"], risks: ["운동부족"] },
  { name: "마선영", birth: "1964-11-06", sex: "여", age: 61, dxText: "인지저하", status: "monitor", group: 3, prog: 40, progText: "진행중", last: "2026-05-25", reg: "2026-04-10", dx: ["인지저하/치매"], risks: [] },
];

// platform.html 의 expandPatients() 결정적 생성 로직을 포팅 (총 100명)
function expandPatients(list: BasePatient[]): BasePatient[] {
  const out = list.slice();
  const surnames = "김이박최정강조윤장임한오서신권황안송류전홍고문양손배백허유남심노하곽성차주우구민";
  const given = ["영수", "순례", "복순", "상철", "미선", "동욱", "현주", "태진", "말순", "경호", "해숙", "명기", "은영", "자룡", "미경", "기복", "진희", "동수", "선영", "정호", "말자", "병국", "옥분", "재현", "순자", "강민", "지원", "수남", "경자", "형식", "대근", "순옥", "병철", "금자", "진수"];
  const DX = ["고혈압", "당뇨병", "이상지질혈증", "심뇌혈관질환", "퇴행성관절염", "골다공증", "인지저하/치매", "COPD/천식", "암", "기타"];
  const RISK = ["흡연", "음주", "운동부족", "영양불량"];
  const STATUS = ["intensive", "monitor", "monitor", "monitor", "home", "home", "done"];
  let seed = 42;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const pick = <T>(a: T[]): T => a[Math.floor(rnd() * a.length)];
  const need = 100 - out.length;
  for (let i = 0; i < need; i++) {
    const sex = rnd() < 0.48 ? "남" : "여";
    const age = 45 + Math.floor(rnd() * 42);
    const by = 2026 - age;
    const bm = String(1 + Math.floor(rnd() * 12)).padStart(2, "0");
    const bd = String(1 + Math.floor(rnd() * 28)).padStart(2, "0");
    const st = pick(STATUS);
    const grp = st === "intensive" ? 1 : st === "monitor" ? (rnd() < 0.5 ? 2 : 3) : st === "home" ? 4 : 1 + Math.floor(rnd() * 4);
    const ndx = 1 + Math.floor(rnd() * 3);
    const dxset = new Set<string>();
    while (dxset.size < ndx) dxset.add(pick(DX));
    const dx = [...dxset];
    const nr = Math.floor(rnd() * 3);
    const rset = new Set<string>();
    while (rset.size < nr) rset.add(pick(RISK));
    const risks = [...rset];
    const regM = 1 + Math.floor(rnd() * 6);
    const reg = "2026-" + String(regM).padStart(2, "0") + "-" + String(1 + Math.floor(rnd() * 27)).padStart(2, "0");
    const last = "2026-" + String(5 + Math.floor(rnd() * 2)).padStart(2, "0") + "-" + String(1 + Math.floor(rnd() * 27)).padStart(2, "0");
    const prog = st === "done" ? 100 : 20 + Math.floor(rnd() * 8) * 10;
    const progText = st === "done" ? "종결" : st === "intensive" ? Math.ceil(prog / 25) + "/4주차" : "진행중";
    const name = pick(surnames.split("")) + pick(given);
    out.push({ name, birth: by + "-" + bm + "-" + bd, sex, age, dxText: dx.join(", "), status: st, group: grp, prog, progText, last, reg, dx, risks });
  }
  return out;
}

async function main() {
  console.log("🌱 Seeding database...");

  // 초기화
  await prisma.measurement.deleteMany();
  await prisma.serviceRecord.deleteMany();
  await prisma.carePlan.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.clinic.deleteMany();
  await prisma.sendHistory.deleteMany();
  await prisma.consult.deleteMany();
  await prisma.homeCare.deleteMany();

  const patients = expandPatients(BASE);

  // 본원 등록번호: 앞쪽 일부 환자에만 부여 (지역사회 등록은 null)
  let createdFirstId = 0;
  const createdList: { id: number; dx: string[] }[] = [];
  for (let i = 0; i < patients.length; i++) {
    const p = patients[i];
    const created = await prisma.patient.create({
      data: {
        name: p.name,
        birth: p.birth,
        sex: p.sex,
        age: p.age,
        status: p.status,
        group: p.group,
        prog: p.prog,
        progText: p.progText,
        last: p.last,
        reg: p.reg,
        dx: p.dx.join(","),
        risks: p.risks.join(","),
        regNo: i < 84 ? `P-2024-${String(317 + i).padStart(4, "0")}` : null,
        doctor: ["박혜민", "김현우", "이수진", "박정호"][i % 4],
        nurse: ["장아름 RN", "박혜민", "영양팀"][i % 3],
        pilot: p.status === "home",
      },
    });
    if (i === 0) createdFirstId = created.id;
    createdList.push({ id: created.id, dx: p.dx });
  }

  // 측정 데이터 추이 생성 (환자별 6주간 주 1회 시계열, id 기반 결정적 생성)
  const measurementRows: {
    patientId: number;
    date: string;
    fbs: number | null;
    sys: number;
    dia: number;
    weight: number;
  }[] = [];
  for (const c of createdList) {
    let ms = (c.id * 2654435761) & 0x7fffffff; // id 기반 시드
    const r = () => {
      ms = (ms * 1103515245 + 12345) & 0x7fffffff;
      return ms / 0x7fffffff;
    };
    const diabetic = c.dx.includes("당뇨병");
    const hyper = c.dx.includes("고혈압") || c.dx.includes("심뇌혈관질환");
    // 기준값 + 점진적 개선 추세
    let fbs = diabetic ? 150 + Math.floor(r() * 30) : 95 + Math.floor(r() * 20);
    let sys = hyper ? 150 + Math.floor(r() * 15) : 122 + Math.floor(r() * 12);
    let dia = hyper ? 92 + Math.floor(r() * 8) : 76 + Math.floor(r() * 8);
    let weight = 55 + Math.floor(r() * 30) + Math.round(r() * 10) / 10;
    // 6주: 2026-04-27 ~ 2026-06-01 (월요일 기준)
    const dates = ["2026-04-27", "2026-05-04", "2026-05-11", "2026-05-18", "2026-05-25", "2026-06-01"];
    for (const date of dates) {
      measurementRows.push({
        patientId: c.id,
        date,
        fbs: diabetic ? fbs : Math.round(fbs),
        sys,
        dia,
        weight: Math.round(weight * 10) / 10,
      });
      // 다음 주: 개선 추세 + 소폭 변동
      fbs = Math.max(90, fbs - 2 - Math.floor(r() * 4) + (r() < 0.3 ? 5 : 0));
      sys = Math.max(115, sys - 1 - Math.floor(r() * 3) + (r() < 0.3 ? 4 : 0));
      dia = Math.max(70, dia - Math.floor(r() * 2) + (r() < 0.3 ? 3 : 0));
      weight = Math.max(45, weight - Math.round(r() * 6) / 10);
    }
  }
  // 첫 환자(최재봉): 기존 기록과 일관된 현실값으로 마지막 포인트 보정
  const firstRows = measurementRows.filter((m) => m.patientId === createdFirstId);
  if (firstRows.length === 6) {
    const realistic = [
      { fbs: 168, sys: 150, dia: 92, weight: 74.2 },
      { fbs: 159, sys: 147, dia: 90, weight: 73.8 },
      { fbs: 151, sys: 144, dia: 89, weight: 73.5 },
      { fbs: 145, sys: 142, dia: 88, weight: 73.1 },
      { fbs: 138, sys: 140, dia: 87, weight: 72.6 },
      { fbs: 132, sys: 138, dia: 86, weight: 72.3 },
    ];
    firstRows.forEach((m, i) => Object.assign(m, realistic[i]));
  }
  await prisma.measurement.createMany({ data: measurementRows });

  // 첫 환자(최재봉) 상세: 기본정보 보강 + 케어플랜 + 서비스 기록
  await prisma.patient.update({
    where: { id: createdFirstId },
    data: {
      phone: "010-2345-6789",
      address: "경기 고양시 일산동구",
      hba1c: "7.8 %",
      bp: "142 / 88",
      program: "4주 집중관리",
      progText: "2주차 / 4주",
      doctor: "박혜민",
      nurse: "장아름 RN",
      regNo: "P-2024-0317",
    },
  });

  await prisma.carePlan.createMany({
    data: [
      { patientId: createdFirstId, title: "혈당 자가관리 교육", goal: "목표: 공복혈당 130 이하 유지 · 주 3회 자가측정 기록 · 식이일지 작성", owner: "담당: 장아름 RN", period: "2026-05-20 ~ 06-17", statusTag: "on", color: "green" },
      { patientId: createdFirstId, title: "혈압 관리 및 약물 순응도", goal: "목표: 수축기 혈압 140 이하 · 복약 순응도 90% 이상 · 염분 섭취 교육", owner: "담당: 박혜민 (의사)", period: "다음 점검 2026-06-10", statusTag: "review", color: "amber" },
      { patientId: createdFirstId, title: "운동 · 영양 상담", goal: "목표: 주 150분 유산소 운동 · 영양사 연계 식단 상담 2회", owner: "담당: 영양팀 연계", period: "2026-05-25 ~ 06-17", statusTag: "on", color: "blue" },
    ],
  });

  await prisma.serviceRecord.createMany({
    data: [
      { patientId: createdFirstId, date: "2026-06-03", type: "방문 간호", desc: "혈당·혈압 측정 및 자가관리 점검. 공복혈당 132mg/dL, 혈압 138/86. 식이일지 확인 후 야식 조절 교육 진행.", by: "👩‍⚕️ 장아름 RN", duration: "35분", tone: "green" },
      { patientId: createdFirstId, date: "2026-05-29", type: "대면 진료", desc: "2주차 대면 검토 세션. 약물 순응도 양호. 혈압약 용량 조정 검토, 다음 점검일 지정.", by: "🩺 박혜민 (의사)", duration: "20분", tone: "blue" },
      { patientId: createdFirstId, date: "2026-05-25", type: "영양 상담", desc: "영양사 연계 1차 식단 상담. 탄수화물 분배 및 저염식 식단표 제공. 2주 후 재상담 예정.", by: "🥗 영양팀", duration: "40분", tone: "amber" },
      { patientId: createdFirstId, date: "2026-05-20", type: "교육 상담", desc: "프로그램 등록 및 초기 평가. 자가혈당측정기 사용법 교육, 케어플랜 3건 수립.", by: "👩‍⚕️ 장아름 RN", duration: "50분", tone: "blue" },
    ],
  });

  // 지역 연계 의원
  await prisma.clinic.createMany({
    data: [
      { name: "일산365의원", director: "김현우", patients: 38, referOut: 5, referBack: 3, lastLink: "2026-06-03" },
      { name: "백석연합의원", director: "이수진", patients: 27, referOut: 3, referBack: 2, lastLink: "2026-06-02" },
      { name: "마두가정의학과의원", director: "박정호", patients: 22, referOut: 2, referBack: 2, lastLink: "2026-05-29" },
      { name: "주엽내과의원", director: "최민경", patients: 19, referOut: 2, referBack: 1, lastLink: "2026-05-27" },
      { name: "대화제일의원", director: "정상훈", patients: 15, referOut: 1, referBack: 1, lastLink: "2026-05-24" },
      { name: "호수공원가정의학과", director: "한지영", patients: 11, referOut: 1, referBack: 0, lastLink: "2026-05-20" },
    ],
  });

  // 발송 이력
  await prisma.sendHistory.createMany({
    data: [
      { date: "2026-06-03", dose: 1, targetGroup: "60세↑ 남성 · 골다공증+고혈압 · 흡연", message: "[일산365의원] 골다공증과 고혈압을 함께 관리 중이신 어르신께 안내드립니다. 흡연은 뼈 건강과 혈압 모두에 해로우니 금연이 가장 중요합니다. 짜지 않게 드시고 가벼운 걷기 운동을 꾸준히 해주세요. 궁금하신 점은 회신 주시면 상담 도와드리겠습니다.", received: 18 },
      { date: "2026-05-28", dose: 1, targetGroup: "당뇨병 · 비대면모니터링", message: "[백석연합의원] 식후 혈당 관리를 위해 규칙적인 식사 시간을 지켜주세요. 단 음료와 과식을 줄이고, 식후 가벼운 산책을 권합니다. 혈당이 높게 측정되면 센터로 연락 주세요.", received: 34 },
      { date: "2026-05-20", dose: 2, targetGroup: "고혈압 · 안정/추적관리", message: "[마두가정의학과의원] 지난번 안내드린 혈압 수첩 작성은 잘 되고 계신가요? 아침·저녁 같은 시간에 혈압을 재고 기록해 주세요. 다음 진료 때 수첩을 가져오시면 도움이 됩니다.", received: 41 },
      { date: "2026-05-14", dose: 1, targetGroup: "재택의료 · 퇴행성관절염", message: "[주엽내과의원] 관절 통증을 줄이는 가벼운 실내 운동을 소개합니다. 무리한 동작은 피하시고, 통증이 심해지면 방문 간호 시 알려주세요. 따뜻한 찜질도 도움이 됩니다.", received: 22 },
      { date: "2026-05-08", dose: 1, targetGroup: "이상지질혈증 · 음주", message: "[대화제일의원] 콜레스테롤 관리를 위해 음주량을 줄이는 것이 좋습니다. 기름진 음식을 줄이고 채소와 등푸른 생선을 늘려보세요. 처방받은 약은 매일 같은 시간에 복용해 주세요.", received: 15 },
    ],
  });

  // 상담 (Two-way)
  await prisma.consult.createMany({
    data: [
      { patientName: "최재봉", source: "intensive", sourceLabel: "집중관리군", type: "전화", status: "대기", lastContact: "2026-06-04" },
      { patientName: "오미선", source: "reply", sourceLabel: "교육 응답", type: "화상", status: "진행중", lastContact: "2026-06-03" },
      { patientName: "박영수", source: "reply", sourceLabel: "교육 질문", type: "전화", status: "진행중", lastContact: "2026-06-02" },
      { patientName: "천명기", source: "refer", sourceLabel: "의원 의뢰", type: "대면", status: "대기", lastContact: "2026-06-02" },
      { patientName: "윤태진", source: "intensive", sourceLabel: "집중관리군", type: "대면", status: "예약", lastContact: "2026-06-05" },
    ],
  });

  // 재택의료 방문
  await prisma.homeCare.createMany({
    data: [
      { name: "김순례", birth: "1947-02-09", dx: "심부전, 골관절염", cycle: "주 1회", nextVisit: "2026-06-07", owner: "장아름 RN" },
      { name: "강말순", birth: "1943-10-30", dx: "인지저하, 골다공증", cycle: "2주 1회", nextVisit: "2026-06-10", owner: "박혜민" },
      { name: "서동욱", birth: "1950-01-14", dx: "COPD, 천식", cycle: "주 1회", nextVisit: "2026-06-06", owner: "장아름 RN" },
      { name: "표동수", birth: "1949-07-31", dx: "퇴행성관절염", cycle: "2주 1회", nextVisit: "2026-06-12", owner: "영양팀" },
    ],
  });

  const total = await prisma.patient.count();
  console.log(`✅ Seeded ${total} patients + clinics, send history, consults, home care.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
