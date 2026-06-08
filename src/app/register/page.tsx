"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DISEASES, RISKS } from "@/lib/meta";
import Toast from "@/components/Toast";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [birth, setBirth] = useState("");
  const [sex, setSex] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [pilot, setPilot] = useState(false);
  const [dx, setDx] = useState<Set<string>>(new Set());
  const [risks, setRisks] = useState<Set<string>>(new Set());
  const [group, setGroup] = useState<number | null>(null);
  const [consent, setConsent] = useState(false);
  const [toast, setToast] = useState("");
  const [saving, setSaving] = useState(false);

  const toggle = (set: Set<string>, val: string, setter: (s: Set<string>) => void) => {
    const next = new Set(set);
    next.has(val) ? next.delete(val) : next.add(val);
    setter(next);
  };

  const submit = async () => {
    if (!name || !birth || !sex) { setToast("이름, 생년월일, 성별은 필수입니다."); return; }
    if (!consent) { setToast("개인정보 수집·이용 동의(필수)에 체크해 주세요."); return; }
    setSaving(true);
    const res = await fetch("/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name, birth, sex, phone, address, pilot,
        dx: [...dx], risks: [...risks], group: group ?? 2, consent,
      }),
    });
    setSaving(false);
    if (res.ok) {
      router.push("/patients");
    } else {
      const d = await res.json();
      setToast(d.error || "등록에 실패했습니다.");
    }
  };

  return (
    <div className="view">
      <div className="back" onClick={() => router.push("/patients")}>← 환자 목록으로</div>
      <div className="topbar">
        <div><h2>환자 등록</h2><div className="crumb">홈 / 환자 목록 / 신규 등록</div></div>
      </div>

      <div className="reg-grid">
        <div className="qr-box">
          <h4>QR 등록</h4>
          <p>환자가 휴대폰으로 QR을 스캔하면<br />등록 폼이 자동으로 열립니다.</p>
          <div className="qr-img">
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" shapeRendering="crispEdges">
              <rect width="100" height="100" fill="#fff" />
              <g fill="#1a3a5c">
                <rect x="6" y="6" width="22" height="22" /><rect x="10" y="10" width="14" height="14" fill="#fff" /><rect x="13" y="13" width="8" height="8" />
                <rect x="72" y="6" width="22" height="22" /><rect x="76" y="10" width="14" height="14" fill="#fff" /><rect x="79" y="13" width="8" height="8" />
                <rect x="6" y="72" width="22" height="22" /><rect x="10" y="76" width="14" height="14" fill="#fff" /><rect x="13" y="79" width="8" height="8" />
                <rect x="36" y="6" width="5" height="5" /><rect x="46" y="6" width="5" height="5" /><rect x="56" y="6" width="5" height="5" />
                <rect x="36" y="16" width="5" height="5" /><rect x="51" y="16" width="5" height="5" />
                <rect x="6" y="36" width="5" height="5" /><rect x="16" y="36" width="5" height="5" /><rect x="36" y="36" width="5" height="5" /><rect x="46" y="36" width="5" height="5" /><rect x="61" y="36" width="5" height="5" /><rect x="76" y="36" width="5" height="5" /><rect x="89" y="36" width="5" height="5" />
                <rect x="11" y="46" width="5" height="5" /><rect x="31" y="46" width="5" height="5" /><rect x="51" y="46" width="5" height="5" /><rect x="66" y="46" width="5" height="5" /><rect x="84" y="46" width="5" height="5" />
                <rect x="6" y="56" width="5" height="5" /><rect x="21" y="56" width="5" height="5" /><rect x="41" y="56" width="5" height="5" /><rect x="56" y="56" width="5" height="5" /><rect x="71" y="56" width="5" height="5" /><rect x="89" y="56" width="5" height="5" />
                <rect x="36" y="66" width="5" height="5" /><rect x="46" y="66" width="5" height="5" /><rect x="61" y="66" width="5" height="5" /><rect x="79" y="66" width="5" height="5" />
                <rect x="36" y="76" width="5" height="5" /><rect x="51" y="76" width="5" height="5" /><rect x="66" y="76" width="5" height="5" /><rect x="84" y="76" width="5" height="5" />
                <rect x="41" y="86" width="5" height="5" /><rect x="56" y="86" width="5" height="5" /><rect x="71" y="86" width="5" height="5" /><rect x="89" y="86" width="5" height="5" />
              </g>
            </svg>
          </div>
          <div className="qr-note">또는 아래 양식을 직접 작성하여 등록할 수 있습니다.</div>
        </div>

        <div className="reg-card">
          <div className="reg-sec">
            <div className="sec-title">👤 기본 정보</div>
            <div className="reg-row">
              <div className="reg-field"><label>이름<span className="req">*</span></label><input placeholder="환자 성명" value={name} onChange={(e) => setName(e.target.value)} /></div>
              <div className="reg-field"><label>생년월일<span className="req">*</span></label><input type="date" value={birth} onChange={(e) => setBirth(e.target.value)} /></div>
            </div>
            <div className="reg-row">
              <div className="reg-field">
                <label>성별<span className="req">*</span></label>
                <div className="radio-group">
                  <span className="radio-pill"><input type="radio" name="sex" id="sex-m" checked={sex === "남"} onChange={() => setSex("남")} /><label htmlFor="sex-m">남</label></span>
                  <span className="radio-pill"><input type="radio" name="sex" id="sex-f" checked={sex === "여"} onChange={() => setSex("여")} /><label htmlFor="sex-f">여</label></span>
                </div>
              </div>
              <div className="reg-field"><label>연락처<span className="req">*</span></label><input placeholder="010-0000-0000" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
            </div>
            <div className="reg-row full">
              <div className="reg-field"><label>주소</label><input placeholder="도로명 주소" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
            </div>
          </div>

          <div className="reg-sec">
            <div className="sec-title">🏠 재택의료 시범사업 대상자</div>
            <div className="radio-group">
              <span className="radio-pill"><input type="radio" name="pilot" id="pilot-y" checked={pilot} onChange={() => setPilot(true)} /><label htmlFor="pilot-y">대상자</label></span>
              <span className="radio-pill"><input type="radio" name="pilot" id="pilot-n" checked={!pilot} onChange={() => setPilot(false)} /><label htmlFor="pilot-n">비대상자</label></span>
            </div>
          </div>

          <div className="reg-sec">
            <div className="sec-title">🩺 질병명 <span style={{ fontWeight: 500, color: "var(--muted)", fontSize: 12 }}>(중복 선택 가능)</span></div>
            <div className="chk-grid">
              {DISEASES.map((d, i) => (
                <span className="chk-item" key={d}>
                  <input type="checkbox" id={"d" + i} checked={dx.has(d)} onChange={() => toggle(dx, d, setDx)} />
                  <label htmlFor={"d" + i}><span className="box">✓</span>{d}</label>
                </span>
              ))}
            </div>
          </div>

          <div className="reg-sec">
            <div className="sec-title">⚠️ 생활습관 위험요인 <span style={{ fontWeight: 500, color: "var(--muted)", fontSize: 12 }}>(중복 선택 가능)</span></div>
            <div className="chk-grid cols4">
              {RISKS.map((r, i) => (
                <span className="chk-item" key={r}>
                  <input type="checkbox" id={"r" + i} checked={risks.has(r)} onChange={() => toggle(risks, r, setRisks)} />
                  <label htmlFor={"r" + i}><span className="box">✓</span>{r}</label>
                </span>
              ))}
            </div>
          </div>

          <div className="reg-sec">
            <div className="sec-title">🏷 관리군 분류</div>
            <div className="radio-group">
              {[1, 2, 3, 4].map((g) => (
                <span className="radio-pill group-pill" key={g}>
                  <input type="radio" name="grp" id={"g" + g} checked={group === g} onChange={() => setGroup(g)} />
                  <label htmlFor={"g" + g}>{g}군</label>
                </span>
              ))}
            </div>
          </div>

          <div className="reg-sec">
            <div className="sec-title">📄 개인정보 수집·이용 동의</div>
            <div className="consent">
              <div className="ctitle">개인정보 수집·이용에 대한 안내</div>
              <div className="ctext">
                일차의료개발센터는 환자 관리 및 의료서비스 제공을 위해 위 개인정보(이름, 생년월일, 성별, 연락처, 주소, 질병정보 등)를 수집·이용합니다.
                수집된 정보는 환자 케어플랜 수립 및 서비스 기록 관리 목적으로만 활용되며, 관련 법령에 따라 보관됩니다.
                귀하는 동의를 거부할 권리가 있으나, 미동의 시 서비스 제공이 제한될 수 있습니다.
              </div>
              <label className="consent-chk">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>위 개인정보 수집·이용에 동의합니다. (필수)</span>
              </label>
            </div>
          </div>

          <div className="reg-actions">
            <button className="btn btn-ghost" onClick={() => router.push("/patients")}>취소</button>
            <button className="btn btn-primary" onClick={submit} disabled={saving}>{saving ? "등록 중…" : "환자 등록"}</button>
          </div>
        </div>
      </div>

      <Toast message={toast} onClose={() => setToast("")} />
    </div>
  );
}
