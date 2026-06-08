"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Send = { id: number; date: string; dose: number; targetGroup: string; message: string; received: number };

export default function ServicesPage() {
  const router = useRouter();
  const [history, setHistory] = useState<Send[]>([]);

  useEffect(() => {
    fetch("/api/send-history").then((r) => r.json()).then((d) => setHistory(d.history));
  }, []);

  const doseTag = (n: number) =>
    n >= 3 ? "dose-tag d3" : n === 2 ? "dose-tag d2" : "dose-tag";

  return (
    <div className="view">
      <div className="topbar">
        <div><h2>주기적 환자관리</h2><div className="crumb">홈 / 맞춤 환자관리 / 주기적 환자관리</div></div>
      </div>

      <div className="panel" style={{ marginBottom: 20 }}>
        <div className="panel-head"><h3>발송 이력 조회</h3></div>
        <div style={{ padding: "18px 22px", background: "#fafbfc" }}>
          <div className="filter-row">
            <div className="filter-field">
              <label>날짜</label>
              <div className="filter-inline">
                <input type="date" /><span className="unit">~</span><input type="date" />
              </div>
            </div>
            <div className="filter-field">
              <label>환자군</label>
              <div className="filter-chips">
                {["집중관리군", "비대면모니터링", "재택의료"].map((g, i) => (
                  <span className="fchip" key={g}>
                    <input type="checkbox" id={"svf" + i} />
                    <label htmlFor={"svf" + i}>{g}</label>
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="filter-row">
            <div className="filter-field full">
              <label>발송 문구 내용 검색</label>
              <input type="text" placeholder="문구에 포함된 단어로 검색 (예: 골다공증, 혈압)" style={{ width: "100%", border: "1px solid #cdd9e6", borderRadius: 9, padding: "11px 13px", fontSize: 13.5, fontFamily: "inherit" }} />
            </div>
          </div>
          <div className="filter-actions"><button className="btn btn-ghost">초기화</button><button className="btn btn-primary">조회</button></div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head"><h3>발송 이력 <span style={{ color: "var(--muted)", fontWeight: 500 }}>총 {history.length}건</span></h3></div>
        <table>
          <thead><tr><th style={{ width: 110 }}>발송일</th><th style={{ width: 70 }}>차수</th><th>대상 환자군</th><th>발송 문구</th><th style={{ width: 80 }}>수신</th><th style={{ width: 130 }}>후속</th></tr></thead>
          <tbody>
            {history.map((h) => (
              <tr key={h.id}>
                <td>{h.date}</td>
                <td><span className={doseTag(h.dose)}>{h.dose}차</span></td>
                <td>{h.targetGroup}</td>
                <td className="msg-cell">{h.message}</td>
                <td>{h.received}명</td>
                <td><button className="btn-sm" onClick={() => router.push("/patients")}>{h.dose + 1}차 발송 →</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {history.length === 0 && <div className="empty-hint">발송 이력이 없습니다.</div>}
      </div>
    </div>
  );
}
