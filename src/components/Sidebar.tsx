"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HOSP_LOGO } from "@/lib/logo";

const NAV = [
  { href: "/", icon: "▦", label: "대시보드" },
  { href: "/patients", icon: "📨", label: "맞춤 환자관리", sub: "One-way" },
  { href: "/services", icon: "↳", label: "주기적 환자관리", child: true },
  { href: "/consult", icon: "💬", label: "환자 상담", sub: "Two-way" },
  { href: "/homecare", icon: "🏠", label: "재택의료" },
  { href: "/clinics", icon: "🏥", label: "지역의원 연계" },
  { href: "/advanced", icon: "⚡", label: "고급 기능" },
];

export default function Sidebar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="logo">+</div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hosp-logo" src={HOSP_LOGO} alt="일산병원" />
        <div>
          <h1>일차의료 통합관리 플랫폼</h1>
          <span>일차의료개발센터</span>
        </div>
      </div>

      <div className="nav-label">메뉴</div>
      {NAV.map((n) =>
        n.child ? (
          <Link
            key={n.href}
            href={n.href}
            className={"nav-sub-item" + (isActive(n.href) ? " active" : "")}
          >
            <span className="ic">{n.icon}</span> {n.label}
          </Link>
        ) : (
          <Link
            key={n.href}
            href={n.href}
            className={"nav-item" + (isActive(n.href) ? " active" : "")}
          >
            <span className="ic">{n.icon}</span> {n.label}
            {n.sub && (
              <>
                <br />
                <span className="nav-sub">{n.sub}</span>
              </>
            )}
          </Link>
        )
      )}
    </aside>
  );
}
