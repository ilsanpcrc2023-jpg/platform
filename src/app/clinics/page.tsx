"use client";

import { useEffect, useState } from "react";

type Clinic = { id: number; name: string; director: string; patients: number; referOut: number; referBack: number; lastLink: string };

export default function ClinicsPage() {
  const [data, setData] = useState<{ clinics: Clinic[]; count: number; referOut: number; referBack: number } | null>(null);

  useEffect(() => {
    fetch("/api/clinics").then((r) => r.json()).then(setData);
  }, []);

  return (
    <div className="view">
      <div className="topbar">
        <div><h2>지역의원 연계</h2><div className="crumb">홈 / 지역의원 연계</div></div>
        <div className="top-actions"><button className="btn btn-primary">＋ 연계 의원 등록</button></div>
      </div>
      <div className="info-banner">
        <span className="ib-icon">🏥</span>
        <div><b>지역의원 연계 관리</b><br />일차의료개발센터와 협력하는 지역 의원별 등록 환자, 의뢰 현황, 회송 내역을 관리합니다.</div>
      </div>
      <div className="stats" style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: 22 }}>
        <div className="stat c-blue"><div className="k"><span className="ic-box">🏥</span> 연계 의원</div><div className="v">{data?.count ?? "–"} <small>개소</small></div></div>
        <div className="stat c-amber"><div className="k"><span className="ic-box">📥</span> 이번 달 의뢰</div><div className="v">{data?.referOut ?? "–"} <small>건</small></div></div>
        <div className="stat c-green"><div className="k"><span className="ic-box">📤</span> 회송 완료</div><div className="v">{data?.referBack ?? "–"} <small>건</small></div></div>
      </div>
      <div className="panel">
        <div className="panel-head"><h3>연계 의원 목록</h3></div>
        <table>
          <thead><tr><th>의원명</th><th>대표원장</th><th>등록 환자</th><th>의뢰 / 회송</th><th>최근 연계</th></tr></thead>
          <tbody>
            {data?.clinics.map((c) => (
              <tr key={c.id}>
                <td className="pname">{c.name}</td>
                <td>{c.director}</td>
                <td>{c.patients}명</td>
                <td>{c.referOut} / {c.referBack}</td>
                <td>{c.lastLink}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
