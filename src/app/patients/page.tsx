"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DISEASES, RISKS, STATUS_META, type Patient } from "@/lib/meta";
import Toast from "@/components/Toast";

const CLINICS = ["일산365의원", "백석연합의원", "마두가정의학과의원", "주엽내과의원", "대화제일의원", "호수공원가정의학과"];

const GROUP_FILTERS = [1, 2, 3, 4];
const STATUS_FILTERS: { key: string; label: string }[] = [
  { key: "intensive", label: "집중관리군" },
  { key: "done", label: "종결 환자" },
  { key: "home", label: "재택의료 환자" },
  { key: "monitor", label: "비대면모니터링 환자" },
];

function StatusTag({ status }: { status: string }) {
  const m = STATUS_META[status];
  if (!m) return null;
  return <span className={"tag " + m.cls}>● {m.text}</span>;
}

export default function PatientsPage() {
  const router = useRouter();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [toast, setToast] = useState("");

  // 필터 상태
  const [activeOnly, setActiveOnly] = useState(false);
  const [ageOp, setAgeOp] = useState("전체");
  const [ageVal, setAgeVal] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [groups, setGroups] = useState<Set<number>>(new Set());
  const [statuses, setStatuses] = useState<Set<string>>(new Set());
  const [risks, setRisks] = useState<Set<string>>(new Set());
  const [dxs, setDxs] = useState<Set<string>>(new Set());

  // AI 문구
  const [clinic, setClinic] = useState("");
  const [aiMsg, setAiMsg] = useState("");

  const load = useCallback((qs = "") => {
    fetch("/api/patients" + (qs ? "?" + qs : ""))
      .then((r) => r.json())
      .then((d) => {
        setPatients(d.patients);
        setSelected(new Set());
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const applyFilter = () => {
    const p = new URLSearchParams();
    if (activeOnly) p.set("activeOnly", "1");
    if (ageOp !== "전체") p.set("ageOp", ageOp);
    if (ageVal) p.set("ageVal", ageVal);
    if (dateFrom) p.set("dateFrom", dateFrom);
    if (dateTo) p.set("dateTo", dateTo);
    if (groups.size) p.set("groups", [...groups].join(","));
    if (statuses.size) p.set("statuses", [...statuses].join(","));
    if (risks.size) p.set("risks", [...risks].join(","));
    if (dxs.size) p.set("dxs", [...dxs].join(","));
    load(p.toString());
  };

  const resetFilter = () => {
    setActiveOnly(false);
    setAgeOp("전체");
    setAgeVal("");
    setDateFrom("");
    setDateTo("");
    setGroups(new Set());
    setStatuses(new Set());
    setRisks(new Set());
    setDxs(new Set());
    load();
  };

  const toggleSet = <T,>(set: Set<T>, val: T, setter: (s: Set<T>) => void) => {
    const next = new Set(set);
    if (next.has(val)) next.delete(val);
    else next.add(val);
    setter(next);
  };

  const toggleSelectAll = (checked: boolean) => {
    setSelected(checked ? new Set(patients.map((p) => p.id)) : new Set());
  };

  const genMessage = async () => {
    const res = await fetch("/api/ai/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clinic, dx: [...dxs], risks: [...risks] }),
    });
    const d = await res.json();
    setAiMsg(d.message);
  };

  const sendEducation = async () => {
    const msg = aiMsg.trim();
    if (!msg) {
      setToast("먼저 ② AI 문구를 생성하거나 입력해 주세요.");
      return;
    }
    if (selected.size === 0) {
      setToast("발송할 환자를 ③ 목록에서 선택해 주세요. (전체 선택도 가능합니다)");
      return;
    }
    const sender = clinic || "일차의료개발센터";
    const targetGroup =
      [...dxs].join("+") + ([...risks].length ? " · " + [...risks].join(",") : "") || "전체 환자군";
    await fetch("/api/send-history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetGroup, message: msg, received: selected.size, dose: 1 }),
    });
    setToast(
      `[발송 완료]\n발신: ${sender}\n대상: 선택 ${selected.size}명\n\n${msg}\n\n※ 시연용 — 실제 문자는 발송되지 않으며 발송 이력에 기록됩니다.`
    );
  };

  // AI 대상 칩 (현재 필터 기준)
  const targetChips: string[] = [];
  if (ageVal && ageOp !== "전체") targetChips.push(`${ageVal}세 ${ageOp}`);
  [...statuses].forEach((s) => STATUS_META[s] && targetChips.push(STATUS_META[s].text));
  [...dxs].forEach((d) => targetChips.push(d));
  [...risks].forEach((r) => targetChips.push(r));

  return (
    <div className="view">
      <div className="topbar">
        <div>
          <h2>맞춤 환자관리 <span className="way-badge one">One-way</span></h2>
          <div className="crumb">홈 / 맞춤 환자관리</div>
        </div>
      </div>

      <div className="info-banner">
        <span className="ib-icon">📨</span>
        <div><b>환자군·특성별 맞춤 환자교육 (One-way)</b><br />아래에서 대상 환자군을 필터로 선정하면, 그 특성에 맞는 AI 교육 문구를 생성·수정한 뒤 대상자에게 일괄 발송할 수 있습니다.</div>
      </div>

      {/* ① 대상 환자군 선정 */}
      <div className="panel" style={{ marginBottom: 18 }}>
        <div className="panel-head">
          <h3>① 대상 환자군 선정 <span style={{ color: "var(--muted)", fontWeight: 500 }}>{patients.length}명</span></h3>
          <button className="btn btn-ghost" onClick={() => setFilterOpen((v) => !v)}>필터 ▾</button>
        </div>

        <div className={"filter-panel" + (filterOpen ? " open" : "")}>
          <div className="filter-quick">
            <label className="toggle-switch">
              <input type="checkbox" checked={activeOnly} onChange={(e) => setActiveOnly(e.target.checked)} />
              <span className="ts-track"><span className="ts-knob" /></span>
              <span className="ts-label">종결 제외 활성 환자만 보기</span>
            </label>
            <span className="filter-quick-hint">서비스종료 환자를 제외한 현재 관리 중인 환자만 표시합니다.</span>
          </div>

          <div className="filter-row">
            <div className="filter-field">
              <label>나이</label>
              <div className="filter-inline">
                <select value={ageOp} onChange={(e) => setAgeOp(e.target.value)}>
                  <option>전체</option><option>이상</option><option>이하</option>
                </select>
                <input type="number" placeholder="예: 65" style={{ width: 90 }} value={ageVal} onChange={(e) => setAgeVal(e.target.value)} />
                <span className="unit">세</span>
              </div>
            </div>
            <div className="filter-field">
              <label>등록일자</label>
              <div className="filter-inline">
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                <span className="unit">~</span>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="filter-row">
            <div className="filter-field">
              <label>관리군 분류</label>
              <div className="filter-chips">
                {GROUP_FILTERS.map((g) => (
                  <span className="fchip" key={g}>
                    <input type="checkbox" id={"fg" + g} checked={groups.has(g)} onChange={() => toggleSet(groups, g, setGroups)} />
                    <label htmlFor={"fg" + g}>{g}군</label>
                  </span>
                ))}
              </div>
            </div>
            <div className="filter-field">
              <label>환자 상태</label>
              <div className="filter-chips">
                {STATUS_FILTERS.map((s) => (
                  <span className="fchip" key={s.key}>
                    <input type="checkbox" id={"fs-" + s.key} checked={statuses.has(s.key)} onChange={() => toggleSet(statuses, s.key, setStatuses)} />
                    <label htmlFor={"fs-" + s.key}>{s.label}</label>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="filter-row">
            <div className="filter-field">
              <label>생활습관 위험요인</label>
              <div className="filter-chips">
                {RISKS.map((r) => (
                  <span className="fchip" key={r}>
                    <input type="checkbox" id={"fr-" + r} checked={risks.has(r)} onChange={() => toggleSet(risks, r, setRisks)} />
                    <label htmlFor={"fr-" + r}>{r}</label>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="filter-row">
            <div className="filter-field full">
              <label>질병</label>
              <div className="filter-chips">
                {DISEASES.map((d) => (
                  <span className="fchip" key={d}>
                    <input type="checkbox" id={"fd-" + d} checked={dxs.has(d)} onChange={() => toggleSet(dxs, d, setDxs)} />
                    <label htmlFor={"fd-" + d}>{d}</label>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="filter-actions">
            <button className="btn btn-ghost" onClick={resetFilter}>초기화</button>
            <button className="btn btn-primary" onClick={applyFilter}>필터 적용</button>
          </div>
        </div>
      </div>

      {/* ② AI 환자교육 문구 생성 */}
      <div className="panel ai-panel" style={{ marginBottom: 18 }}>
        <div className="panel-head">
          <h3>② AI 환자교육 문구 생성</h3>
          <span style={{ fontSize: 12, color: "var(--muted)" }}>선정한 환자군 특성으로 문구를 자동 생성합니다</span>
        </div>
        <div style={{ padding: "18px 22px" }}>
          <div className="ai-target">
            <span className="ai-target-label">현재 대상</span>
            {targetChips.length ? (
              targetChips.map((c, i) => <span className="ai-chip" key={i}>{c}</span>)
            ) : (
              <span className="ai-chip">전체</span>
            )}
            <span style={{ marginLeft: "auto", fontWeight: 700, color: "var(--blue)" }}>{patients.length}명</span>
          </div>

          <div className="ai-clinic-row">
            <label htmlFor="clinicSelect">발신 의원명</label>
            <select id="clinicSelect" value={clinic} onChange={(e) => setClinic(e.target.value)}>
              <option value="">의원명 선택 (문구에 삽입)</option>
              {CLINICS.map((c) => <option key={c}>{c}</option>)}
            </select>
            <span className="ai-clinic-hint">선택한 의원 이름이 교육 문구 앞에 표기됩니다.</span>
          </div>

          <button className="btn btn-primary" style={{ margin: "4px 0 16px" }} onClick={genMessage}>✨ AI 문구 생성</button>
          <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, color: "var(--navy)", marginBottom: 7 }}>생성된 문구 (수정 가능)</label>
          <textarea
            className="ai-textarea"
            value={aiMsg}
            onChange={(e) => setAiMsg(e.target.value)}
            placeholder="'AI 문구 생성'을 누르면 대상군 특성에 맞는 교육 문구가 여기에 생성됩니다. 자유롭게 수정할 수 있습니다."
          />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
            <span style={{ fontSize: 11.5, color: "var(--muted)" }}>※ AI 생성 문구는 발송 전 반드시 검토·수정하세요.</span>
            <span style={{ fontSize: 11.5, color: "var(--muted)" }}>{aiMsg.length} / 90자 (SMS 기준)</span>
          </div>
        </div>
      </div>

      {/* ③ 발송 대상 환자 */}
      <div className="panel">
        <div className="panel-head">
          <h3>③ 발송 대상 환자 <span style={{ color: "var(--blue)", fontWeight: 700, fontSize: 13 }}>{selected.size}명 선택</span></h3>
          <button className="btn btn-primary" onClick={sendEducation}>📨 환자교육 문자 발송</button>
        </div>
        <table>
          <thead>
            <tr>
              <th style={{ width: 42 }}>
                <input type="checkbox" className="row-chk" checked={patients.length > 0 && selected.size === patients.length} onChange={(e) => toggleSelectAll(e.target.checked)} />
              </th>
              <th>환자명 / 생년월일</th>
              <th>성별·나이</th>
              <th>주요 상병</th>
              <th>분류</th>
              <th>케어플랜 진행</th>
              <th>최근 서비스</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.id}>
                <td>
                  <input
                    type="checkbox"
                    className="row-chk patient-chk"
                    checked={selected.has(p.id)}
                    onChange={(e) => { e.stopPropagation(); toggleSet(selected, p.id, setSelected); }}
                  />
                </td>
                <td onClick={() => router.push("/patients/" + p.id)}><div className="pname">{p.name}</div><div className="pid">{p.birth}</div></td>
                <td onClick={() => router.push("/patients/" + p.id)}>{p.sex} · {p.age}세</td>
                <td onClick={() => router.push("/patients/" + p.id)}>{p.dxText}</td>
                <td onClick={() => router.push("/patients/" + p.id)}><StatusTag status={p.status} /></td>
                <td onClick={() => router.push("/patients/" + p.id)}>
                  <div className="prog"><div className="bar"><div className="fill" style={{ width: p.prog + "%" }} /></div><small>{p.progText}</small></div>
                </td>
                <td onClick={() => router.push("/patients/" + p.id)}>{p.last}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {patients.length === 0 && <div className="empty-hint">조건에 맞는 환자가 없습니다.</div>}
      </div>

      <Toast message={toast} onClose={() => setToast("")} />
    </div>
  );
}
