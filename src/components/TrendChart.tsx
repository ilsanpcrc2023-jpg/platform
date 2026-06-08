"use client";

export type Series = {
  label: string;
  color: string;
  data: (number | null)[];
};

// 의존성 없는 인라인 SVG 라인 차트 (다중 시리즈)
export default function TrendChart({
  title,
  unit,
  labels,
  series,
  hint,
}: {
  title: string;
  unit: string;
  labels: string[];
  series: Series[];
  hint?: string;
}) {
  const W = 640;
  const H = 240;
  const padL = 44;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const values = series.flatMap((s) => s.data.filter((v): v is number => v != null));
  if (values.length === 0) {
    return (
      <div className="card-box">
        <h4><span className="ico">📊</span> {title}</h4>
        <p style={{ color: "var(--muted)", fontSize: 13, padding: "20px 0", textAlign: "center" }}>데이터가 없습니다.</p>
      </div>
    );
  }

  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const span = rawMax - rawMin || 1;
  const min = Math.floor((rawMin - span * 0.15) );
  const max = Math.ceil((rawMax + span * 0.15));
  const range = max - min || 1;

  const n = labels.length;
  const x = (i: number) => padL + (n === 1 ? plotW / 2 : (plotW * i) / (n - 1));
  const y = (v: number) => padT + plotH - ((v - min) / range) * plotH;

  // y축 눈금 4개
  const ticks = Array.from({ length: 4 }, (_, k) => Math.round(min + (range * k) / 3));
  const shortDate = (d: string) => d.slice(5).replace("-", "/");

  return (
    <div className="card-box">
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 6 }}>
        <h4 style={{ marginBottom: 0 }}><span className="ico">📊</span> {title}</h4>
        <div style={{ display: "flex", gap: 14 }}>
          {series.map((s) => (
            <span key={s.label} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--muted)", fontWeight: 600 }}>
              <i style={{ width: 11, height: 11, borderRadius: 3, background: s.color, display: "inline-block" }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label={title}>
        {/* 가로 그리드 + y 라벨 */}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="#eef0f3" strokeWidth={1} />
            <text x={padL - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#6b7785">{t}</text>
          </g>
        ))}

        {/* x 라벨 */}
        {labels.map((d, i) => (
          <text key={d + i} x={x(i)} y={H - 12} textAnchor="middle" fontSize={11} fill="#6b7785">{shortDate(d)}</text>
        ))}

        {/* 시리즈 라인 + 점 */}
        {series.map((s) => {
          const pts = s.data
            .map((v, i) => (v == null ? null : `${x(i)},${y(v)}`))
            .filter(Boolean)
            .join(" ");
          return (
            <g key={s.label}>
              <polyline points={pts} fill="none" stroke={s.color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
              {s.data.map((v, i) =>
                v == null ? null : (
                  <circle key={i} cx={x(i)} cy={y(v)} r={3.5} fill="#fff" stroke={s.color} strokeWidth={2} />
                )
              )}
              {/* 마지막 값 라벨 */}
              {(() => {
                const lastIdx = [...s.data].map((v, i) => (v == null ? -1 : i)).filter((i) => i >= 0).pop();
                if (lastIdx == null || lastIdx < 0) return null;
                const v = s.data[lastIdx] as number;
                return (
                  <text x={x(lastIdx)} y={y(v) - 10} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={s.color}>{v}</text>
                );
              })()}
            </g>
          );
        })}
      </svg>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 11.5, color: "var(--muted)" }}>
        <span>단위: {unit}</span>
        {hint && <span>{hint}</span>}
      </div>
    </div>
  );
}
