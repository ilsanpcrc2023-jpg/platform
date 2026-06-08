"use client";

const TOOLS = [
  { ic: "🩸", title: "혈당지킴이", desc: "혈당·인슐린 관리 웹앱" },
  { ic: "🧪", title: "건강검진 기록 플랫폼", desc: "검진 추이·결과 관리" },
  { ic: "🚑", title: "응급 분류(KTAS) 도구", desc: "고령자 트리아지 지원" },
  { ic: "🥗", title: "NutriLens 영양관리", desc: "영양 분석·상담 도구" },
  { ic: "📚", title: "교육 매뉴얼 라이브러리", desc: "일차의료 교육 자료" },
  { ic: "📊", title: "통계 / 보고 대시보드", desc: "월별 실적·지표 분석" },
];

export default function AdvancedPage() {
  return (
    <div className="view">
      <div className="topbar">
        <div><h2>고급 기능</h2><div className="crumb">홈 / 고급 기능</div></div>
      </div>
      <div className="info-banner">
        <span className="ib-icon">⚡</span>
        <div><b>연계 플랫폼 · 도구 모음</b><br />센터에서 운영하는 다른 기능 플랫폼과 도구로 이동합니다. 각 카드를 클릭하면 해당 플랫폼이 열립니다. (링크는 추후 연결)</div>
      </div>
      <div className="tool-grid">
        {TOOLS.map((t) => (
          <a className="tool-card" href="#" onClick={(e) => e.preventDefault()} key={t.title}>
            <span className="tc-ic">{t.ic}</span>
            <b>{t.title}</b>
            <p>{t.desc}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
