"use client";

import { useEffect, useState } from "react";

type Consult = { id: number; patientName: string; source: string; sourceLabel: string; type: string; status: string; lastContact: string };

export default function ConsultPage() {
  const [data, setData] = useState<{ consults: Consult[]; intensive: number; replies: number; refers: number } | null>(null);

  useEffect(() => {
    fetch("/api/consults").then((r) => r.json()).then(setData);
  }, []);

  const statusTag = (s: string) => (s === "진행중" ? "mini-tag on" : "mini-tag review");

  return (
    <div className="view">
      <div className="topbar">
        <div><h2>환자 상담 <span className="way-badge two">Two-way</span></h2><div className="crumb">홈 / 환자 상담</div></div>
      </div>
      <div className="info-banner">
        <span className="ib-icon">💬</span>
        <div><b>양방향 상담 대상</b><br />전화·화상·대면 상담이 필요한 환자를 관리합니다. 집중관리군, 교육자료 발송에 응답·질문한 환자, 의원에서 의뢰된 환자가 여기에 모입니다.</div>
      </div>

      <div className="panel" style={{ marginBottom: 20 }}>
        <div style={{ padding: "16px 22px", display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--navy)" }}>📅 조회 기간</span>
          <div className="filter-inline">
            <input type="date" defaultValue="2026-05-01" /><span className="unit">~</span><input type="date" defaultValue="2026-06-05" />
          </div>
          <div className="filter-chips" style={{ marginLeft: 4 }}>
            {["최근 7일", "최근 30일", "최근 3개월"].map((p, i) => (
              <span className="fchip" key={p}>
                <input type="radio" name="period" id={"pd" + i} defaultChecked={i === 1} />
                <label htmlFor={"pd" + i}>{p}</label>
              </span>
            ))}
          </div>
          <button className="btn btn-primary" style={{ marginLeft: "auto" }}>조회</button>
        </div>
      </div>

      <div className="stats" style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: 22 }}>
        <div className="stat c-red"><div className="k"><span className="ic-box">🔴</span> 집중관리군</div><div className="v">{data?.intensive ?? "–"} <small>명</small></div></div>
        <div className="stat c-blue"><div className="k"><span className="ic-box">↩️</span> 교육 응답·질문</div><div className="v">{data?.replies ?? "–"} <small>건</small></div></div>
        <div className="stat c-amber"><div className="k"><span className="ic-box">🏥</span> 의원 의뢰</div><div className="v">{data?.refers ?? "–"} <small>명</small></div></div>
      </div>

      <div className="panel">
        <div className="panel-head"><h3>상담 대기 / 진행</h3><button className="btn btn-primary">＋ 상담 기록</button></div>
        <table>
          <thead><tr><th>환자</th><th>유입 경로</th><th>상담 유형</th><th>상태</th><th>최근 접촉</th></tr></thead>
          <tbody>
            {data?.consults.map((c) => (
              <tr key={c.id}>
                <td className="pname">{c.patientName}</td>
                <td><span className={"src-tag " + c.source}>{c.sourceLabel}</span></td>
                <td>{c.type}</td>
                <td><span className={statusTag(c.status)}>{c.status}</span></td>
                <td>{c.lastContact}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
