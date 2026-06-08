"use client";

import { useEffect, useState } from "react";

type Visit = { id: number; name: string; birth: string; dx: string; cycle: string; nextVisit: string; owner: string };

export default function HomecarePage() {
  const [data, setData] = useState<{ visits: Visit[]; target: number; thisWeek: number; pilot: number } | null>(null);

  useEffect(() => {
    fetch("/api/homecare").then((r) => r.json()).then(setData);
  }, []);

  return (
    <div className="view">
      <div className="topbar">
        <div><h2>재택의료</h2><div className="crumb">홈 / 재택의료</div></div>
        <div className="top-actions"><button className="btn btn-primary">＋ 방문 일정</button></div>
      </div>
      <div className="stats" style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: 22 }}>
        <div className="stat c-green"><div className="k"><span className="ic-box">🏠</span> 재택의료 대상</div><div className="v">{data?.target ?? "–"} <small>명</small></div></div>
        <div className="stat c-blue"><div className="k"><span className="ic-box">🚗</span> 이번 주 방문 예정</div><div className="v">{data?.thisWeek ?? "–"} <small>건</small></div></div>
        <div className="stat c-amber"><div className="k"><span className="ic-box">✨</span> 신환 (시범사업)</div><div className="v">{data?.pilot ?? "–"} <small>명</small></div></div>
      </div>
      <div className="panel">
        <div className="panel-head"><h3>재택의료 환자</h3></div>
        <table>
          <thead><tr><th>환자 / 생년월일</th><th>주요 상병</th><th>방문 주기</th><th>다음 방문</th><th>담당</th></tr></thead>
          <tbody>
            {data?.visits.map((v) => (
              <tr key={v.id}>
                <td><div className="pname">{v.name}</div><div className="pid">{v.birth}</div></td>
                <td>{v.dx}</td>
                <td>{v.cycle}</td>
                <td>{v.nextVisit}</td>
                <td>{v.owner}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
