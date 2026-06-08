"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { STATUS_META, type Patient } from "@/lib/meta";
import TrendChart from "@/components/TrendChart";

type CarePlan = { id: number; title: string; goal: string; owner: string; period: string; statusTag: string; color: string };
type ServiceRecord = { id: number; date: string; type: string; desc: string; by: string; duration: string; tone: string };
type Measurement = { id: number; date: string; fbs: number | null; sys: number | null; dia: number | null; weight: number | null };

const SVC_TYPES = ["대면 진료", "비대면 모니터링", "방문 간호", "교육 상담", "영양 상담"];

export default function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [carePlans, setCarePlans] = useState<CarePlan[]>([]);
  const [records, setRecords] = useState<ServiceRecord[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [tab, setTab] = useState<"info" | "svc" | "data">("info");
  const [showForm, setShowForm] = useState(false);

  // 서비스 기록 폼
  const [fDate, setFDate] = useState(new Date().toISOString().slice(0, 10));
  const [fType, setFType] = useState(SVC_TYPES[0]);
  const [fBy, setFBy] = useState("장아름 RN");
  const [fDur, setFDur] = useState("30분");
  const [fDesc, setFDesc] = useState("");

  const load = () => {
    fetch("/api/patients/" + id)
      .then((r) => r.json())
      .then((d) => {
        setPatient(d.patient);
        setCarePlans(d.carePlans || []);
        setRecords(d.serviceRecords || []);
        setMeasurements(d.measurements || []);
      });
  };
  useEffect(load, [id]);

  const saveRecord = async () => {
    await fetch(`/api/patients/${id}/services`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: fDate, type: fType, by: fBy, duration: fDur, desc: fDesc }),
    });
    setShowForm(false);
    setFDesc("");
    load();
  };

  if (!patient) return <div className="detail"><div className="empty-hint">불러오는 중…</div></div>;

  const m = STATUS_META[patient.status];
  const planTag = (t: string) => (t === "review" ? { cls: "review", text: "중간점검" } : { cls: "on", text: "진행중" });

  return (
    <div className="detail">
      <div className="back" onClick={() => router.back()}>← 환자 목록으로</div>

      <div className="pt-head">
        <div className="avatar">{patient.name.charAt(0)}</div>
        <div className="info">
          <h2>{patient.name} {m && <span className={"tag " + m.cls}>● {m.text}</span>}</h2>
          <div className="meta">
            <span>생년월일 <b>{patient.birth}</b></span>
            <span>{patient.sex} · <b>{patient.age}세</b></span>
            {patient.regNo && <span>등록번호 <b>{patient.regNo}</b></span>}
            {patient.doctor && <span>주치의 <b>{patient.doctor}</b></span>}
            {patient.nurse && <span>담당간호사 <b>{patient.nurse}</b></span>}
            <span>등록일 <b>{patient.reg}</b></span>
          </div>
        </div>
        <button className="btn btn-ghost">정보 수정</button>
      </div>

      <div className="tabs">
        <div className={"tab" + (tab === "info" ? " active" : "")} onClick={() => setTab("info")}>기본정보 · 케어플랜</div>
        <div className={"tab" + (tab === "svc" ? " active" : "")} onClick={() => setTab("svc")}>서비스 기록</div>
        <div className={"tab" + (tab === "data" ? " active" : "")} onClick={() => setTab("data")}>데이터 추이</div>
      </div>

      {tab === "info" && (
        <div className="tab-pane active">
          <div className="dgrid">
            <div className="card-box">
              <h4><span className="ico">👤</span> 기본 정보</h4>
              <div className="field"><span className="lab">생년월일</span><span className="val">{patient.birth}</span></div>
              <div className="field"><span className="lab">연락처</span><span className="val">{patient.phone || "-"}</span></div>
              <div className="field"><span className="lab">주소</span><span className="val">{patient.address || "-"}</span></div>
              <div className="field"><span className="lab">주요 상병</span><span className="val">{patient.dxText || "-"}</span></div>
              <div className="field"><span className="lab">최근 HbA1c</span><span className="val">{patient.hba1c || "-"}</span></div>
              <div className="field"><span className="lab">최근 혈압</span><span className="val">{patient.bp || "-"}</span></div>
              <div className="field"><span className="lab">프로그램</span><span className="val">{patient.program || "-"}</span></div>
              <div className="field"><span className="lab">진행 단계</span><span className="val">{patient.progText}</span></div>
            </div>

            <div className="card-box">
              <h4><span className="ico">📋</span> 케어플랜</h4>
              {carePlans.length === 0 && <p style={{ color: "var(--muted)", fontSize: 13 }}>등록된 케어플랜이 없습니다.</p>}
              {carePlans.map((cp) => {
                const t = planTag(cp.statusTag);
                return (
                  <div className={"careplan " + (cp.color !== "green" ? cp.color : "")} key={cp.id}>
                    <div className="cp-top">
                      <div className="cp-title">{cp.title}</div>
                      <span className={"mini-tag " + t.cls}>{t.text}</span>
                    </div>
                    <div className="cp-goal">{cp.goal}</div>
                    <div className="cp-foot"><span>{cp.owner}</span><span>{cp.period}</span></div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === "svc" && (
        <div className="tab-pane active">
          <div className="card-box">
            <div className="svc-toolbar">
              <h4 style={{ marginBottom: 0 }}><span className="ico">🗂</span> 제공 서비스 기록</h4>
              <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>＋ 서비스 기록 추가</button>
            </div>

            {showForm && (
              <div className="svc-form">
                <div className="frow">
                  <div><label>서비스 일자</label><input type="date" value={fDate} onChange={(e) => setFDate(e.target.value)} /></div>
                  <div><label>서비스 유형</label>
                    <select value={fType} onChange={(e) => setFType(e.target.value)}>
                      {SVC_TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="frow">
                  <div><label>제공자</label><input value={fBy} onChange={(e) => setFBy(e.target.value)} /></div>
                  <div><label>소요 시간</label><input value={fDur} onChange={(e) => setFDur(e.target.value)} /></div>
                </div>
                <div style={{ marginBottom: 12 }}><label>상세 내용</label><textarea placeholder="제공한 서비스 내용을 입력하세요..." value={fDesc} onChange={(e) => setFDesc(e.target.value)} /></div>
                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                  <button className="btn btn-ghost" onClick={() => setShowForm(false)}>취소</button>
                  <button className="btn btn-primary" onClick={saveRecord}>저장</button>
                </div>
              </div>
            )}

            <div className="timeline">
              {records.length === 0 && <p style={{ color: "var(--muted)", fontSize: 13 }}>서비스 기록이 없습니다.</p>}
              {records.map((r) => (
                <div className={"tl-item" + (r.tone === "green" ? " green" : r.tone === "amber" ? " amber" : "")} key={r.id}>
                  <div className="tl-card">
                    <div className="tl-top"><span className="tl-type">{r.type}</span><span className="tl-date">{r.date}</span></div>
                    <div className="tl-desc">{r.desc}</div>
                    <div className="tl-by">{r.by} · {r.duration}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "data" && (
        <div className="tab-pane active">
          {measurements.length === 0 ? (
            <div className="card-box">
              <h4><span className="ico">📊</span> 측정 데이터 추이</h4>
              <p style={{ color: "var(--muted)", fontSize: 13, padding: "30px 0", textAlign: "center" }}>측정 기록이 없습니다.</p>
            </div>
          ) : (
            (() => {
              const labels = measurements.map((m) => m.date);
              return (
                <div style={{ display: "grid", gap: 18 }}>
                  <div className="dgrid" style={{ gridTemplateColumns: "1fr 1fr" }}>
                    <TrendChart
                      title="공복혈당 추이"
                      unit="mg/dL"
                      labels={labels}
                      hint="목표: 130 이하"
                      series={[{ label: "공복혈당", color: "var(--blue)", data: measurements.map((m) => m.fbs) }]}
                    />
                    <TrendChart
                      title="혈압 추이"
                      unit="mmHg"
                      labels={labels}
                      hint="목표: 140/90 미만"
                      series={[
                        { label: "수축기", color: "var(--red)", data: measurements.map((m) => m.sys) },
                        { label: "이완기", color: "var(--amber)", data: measurements.map((m) => m.dia) },
                      ]}
                    />
                  </div>
                  <TrendChart
                    title="체중 추이"
                    unit="kg"
                    labels={labels}
                    series={[{ label: "체중", color: "var(--green)", data: measurements.map((m) => m.weight) }]}
                  />
                </div>
              );
            })()
          )}
        </div>
      )}
    </div>
  );
}
