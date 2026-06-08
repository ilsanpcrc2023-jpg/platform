"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Stats = {
  total: number;
  intensive: number;
  monitor: number;
  home: number;
  done: number;
  thisMonth: number;
  male: number;
  female: number;
  ageBuckets: Record<string, number>;
  dxTop: { name: string; count: number }[];
  traffic: { red: number; amber: number; green: number; black: number };
};

const CLINIC_DIST = [
  { name: "일산병원 일차의료센터", v: 84 },
  { name: "○○구 보건소 연계", v: 37 },
  { name: "△△ 보건지소", v: 19 },
  { name: "방문진료 협력의원", v: 8 },
];

export default function DashboardPage() {
  const [s, setS] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then(setS);
  }, []);

  if (!s) {
    return (
      <div className="view">
        <div className="topbar">
          <div>
            <h2>대시보드</h2>
            <div className="crumb">홈 / 대시보드</div>
          </div>
        </div>
        <div className="empty-hint">불러오는 중…</div>
      </div>
    );
  }

  const malePct = s.total ? Math.round((s.male / s.total) * 100) : 0;
  const femalePct = 100 - malePct;
  const maxAge = Math.max(...Object.values(s.ageBuckets), 1);
  const maxDx = s.dxTop.length ? s.dxTop[0].count : 1;
  const dots = [
    ...Array(s.traffic.red).fill("red"),
    ...Array(s.traffic.amber).fill("amber"),
    ...Array(s.traffic.green).fill("green"),
    ...Array(s.traffic.black).fill("black"),
  ];

  return (
    <div className="view">
      <div className="topbar">
        <div>
          <h2>대시보드</h2>
          <div className="crumb">홈 / 대시보드</div>
        </div>
        <div className="top-actions">
          <Link className="btn btn-primary" href="/register">＋ 환자 등록</Link>
        </div>
      </div>

      {/* 신호등 관제센터 */}
      <div className="control-center">
        <div className="cc-head">
          <h3><span className="cc-icon">🚦</span> 신호등 체계 관제센터</h3>
          <span className="cc-sub">환자 1명 = dot 1개 · 전체 {s.total}명</span>
        </div>
        <div className="cc-dotgrid">
          {dots.map((c, i) => (
            <div key={i} className={"cc-px " + c} />
          ))}
        </div>
        <div className="cc-legend">
          <span className="ccl"><i className="ccl-dot red" />집중관리군 <b>{s.traffic.red}</b></span>
          <span className="ccl"><i className="ccl-dot amber" />비대면 모니터링 <b>{s.traffic.amber}</b></span>
          <span className="ccl"><i className="ccl-dot green" />안정/추적관리 <b>{s.traffic.green}</b></span>
          <span className="ccl"><i className="ccl-dot black" />서비스종료 <b>{s.traffic.black}</b></span>
        </div>
      </div>

      <div className="stats">
        <Link className="stat c-blue clickable" href="/patients">
          <div className="k"><span className="ic-box">👥</span> 전체 환자</div>
          <div className="v">{s.total} <small>명</small></div>
        </Link>
        <Link className="stat c-red clickable" href="/patients">
          <div className="k"><span className="ic-box">🔴</span> 집중관리군</div>
          <div className="v">{s.intensive} <small>명</small></div>
        </Link>
        <Link className="stat c-amber clickable" href="/patients">
          <div className="k"><span className="ic-box">✨</span> 이번 달 신규 환자</div>
          <div className="v">{s.thisMonth} <small>명</small></div>
        </Link>
        <div className="stat c-green">
          <div className="k"><span className="ic-box">🏠</span> 재택의료 대상자</div>
          <div className="v">{s.home} <small>명</small></div>
        </div>
      </div>

      <div className="dgrid" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 6 }}>
        <div className="card-box">
          <h4><span className="ico">🏥</span> 산하 기관별 환자 현황</h4>
          {CLINIC_DIST.map((c) => (
            <div className="field" key={c.name}>
              <span className="lab">{c.name}</span><span className="val">{c.v}명</span>
            </div>
          ))}
        </div>
        <div className="card-box">
          <h4><span className="ico">📊</span> 환자군 분포</h4>
          <div style={{ padding: "8px 0" }}>
            {[
              { lab: "집중관리군", v: s.intensive, color: "var(--red)" },
              { lab: "비대면모니터링", v: s.monitor, color: "var(--amber)" },
              { lab: "재택의료", v: s.home, color: "var(--green)" },
              { lab: "서비스종료", v: s.done, color: "var(--muted)" },
            ].map((r) => (
              <div className="legend-row" key={r.lab}>
                <span className="lg-dot" style={{ background: r.color }} />
                <span className="lg-lab">{r.lab}</span>
                <span className="lg-val">{r.v}명 · {s.total ? Math.round((r.v / s.total) * 100) : 0}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dgrid" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 20 }}>
        <div className="card-box">
          <h4><span className="ico">⚥</span> 성별 분포</h4>
          <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "8px 0" }}>
            <div className="donut" style={{ ["--m" as string]: malePct } as React.CSSProperties}>
              <div className="donut-hole"><b>{s.total}</b><small>전체</small></div>
            </div>
            <div style={{ flex: 1 }}>
              <div className="legend-row"><span className="lg-dot" style={{ background: "var(--blue)" }} /><span className="lg-lab">남성</span><span className="lg-val">{s.male}명 · {malePct}%</span></div>
              <div className="legend-row"><span className="lg-dot" style={{ background: "var(--green)" }} /><span className="lg-lab">여성</span><span className="lg-val">{s.female}명 · {femalePct}%</span></div>
            </div>
          </div>
        </div>

        <div className="card-box">
          <h4><span className="ico">📈</span> 연령대 분포</h4>
          <div className="agechart">
            {Object.entries(s.ageBuckets).map(([k, v]) => (
              <div className="age-col" key={k}>
                <div className="age-bar" style={{ height: Math.round((v / maxAge) * 100) + "%" }} />
                <span>{k}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginTop: 20 }}>
        <div className="panel-head"><h3>주요 질병 Top 10 현황</h3><span style={{ fontSize: 12, color: "var(--muted)" }}>중복 상병 포함</span></div>
        <table>
          <thead><tr><th style={{ width: 60 }}>순위</th><th>질병명</th><th style={{ width: 90 }}>환자 수</th><th>비율</th></tr></thead>
          <tbody>
            {s.dxTop.slice(0, 10).map((d, i) => (
              <tr key={d.name}>
                <td><span className={"rank" + (i < 3 ? " r" + (i + 1) : "")}>{i + 1}</span></td>
                <td>{d.name}</td>
                <td>{d.count}명</td>
                <td><div className="rate-bar"><div className="rate-fill" style={{ width: Math.round((d.count / maxDx) * 100) + "%" }} /></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
