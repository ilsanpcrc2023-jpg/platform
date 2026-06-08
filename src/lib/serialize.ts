import type { Patient as DbPatient } from "@prisma/client";
import type { Patient } from "./meta";

// DB 레코드(콤마 문자열) → 클라이언트 형태(배열) 변환
export function toPatient(p: DbPatient): Patient {
  const dx = p.dx ? p.dx.split(",").filter(Boolean) : [];
  return {
    id: p.id,
    name: p.name,
    birth: p.birth,
    sex: p.sex,
    age: p.age,
    status: p.status,
    group: p.group,
    prog: p.prog,
    progText: p.progText,
    last: p.last,
    reg: p.reg,
    dx,
    risks: p.risks ? p.risks.split(",").filter(Boolean) : [],
    phone: p.phone,
    address: p.address,
    doctor: p.doctor,
    nurse: p.nurse,
    regNo: p.regNo,
    hba1c: p.hba1c,
    bp: p.bp,
    program: p.program,
    pilot: p.pilot,
    dxText: dx.join(", "),
  };
}
