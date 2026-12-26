import * as React from "react";
import { DECO, type Item, type Plan } from "@/lib/plan";

// 평면도 — 서버에서 그려 HTML 에 그대로 실린다(검색엔진도 읽고, 3D 를 못 돌리는 휴대폰에서도 보인다).
// 3D 미리보기와 같은 makePlan 결과를 쓰므로 둘이 어긋나지 않는다. 색은 사이트와 같은 흰 바탕·검정 선.
const INK = "#111";
const r2 = (n: number) => Math.round(n * 1000) / 1000;

function Shape({ i }: { i: Item }) {
  const base = { x: r2(i.x), y: r2(i.y), width: r2(i.w), height: r2(i.d) };
  const thin = { stroke: INK, strokeWidth: 0.022 };
  const cx = r2(i.x + i.w / 2);
  const cy = r2(i.y + i.d / 2);
  const label = (size: number, fill: string) =>
    i.label ? (
      <text x={cx} y={r2(cy + 0.1)} textAnchor="middle" fontSize={size} fill={fill}>
        {i.label}
      </text>
    ) : null;
  switch (i.k) {
    case "room":
      return (
        <g>
          <rect {...base} fill="#e9e9e9" stroke={INK} strokeWidth={0.06} />
          {label(i.w < 1.2 ? 0.27 : 0.3, "#333")}
        </g>
      );
    case "counter":
    case "desk":
      return (
        <g>
          <rect {...base} fill={INK} />
          {label(0.27, "#fff")}
        </g>
      );
    case "backbar":
      return <rect {...base} fill="#cfcfcf" {...thin} />;
    case "chair":
    case "salonchair":
    case "stool": {
      const s = i.k === "stool" ? 0 : 0.05;
      return (
        <rect
          x={r2(i.x + s)}
          y={r2(i.y + s)}
          width={r2(i.w - s * 2)}
          height={r2(i.d - s * 2)}
          rx={i.k === "stool" ? 0.18 : 0.1}
          fill="#fff"
          {...thin}
        />
      );
    }
    case "wash":
      return (
        <g>
          <rect {...base} rx={0.1} fill="#fff" {...thin} />
          <ellipse cx={cx} cy={r2(i.y + 0.26)} rx={0.22} ry={0.16} fill="#cfcfcf" {...thin} />
        </g>
      );
    case "plant":
      return <circle cx={cx} cy={cy} r={0.2} fill="#bdbdbd" />;
    case "person":
      return null;
    case "bench":
    case "sofa":
    case "shelf":
      return <rect {...base} fill="#dcdcdc" {...thin} />;
    default:
      return <rect {...base} fill="#f6f6f6" {...thin} />;
  }
}

export function PlanSvg({ plan, title, className }: { plan: Plan; title: string; className?: string }) {
  const { W, D, door } = plan;
  const wall = 0.14;
  const midY = r2(D / 2);
  const glass: [number, number][] = [
    [0, door.x],
    [door.x + door.w, W],
  ];
  return (
    <svg
      viewBox={`-0.75 -0.3 ${r2(W + 1.05)} ${r2(D + 1.35)}`}
      role="img"
      aria-label={title}
      className={className}
      fontFamily="inherit"
    >
      <rect x={0} y={0} width={r2(W)} height={r2(D)} fill="#fff" />
      {plan.items
        .filter((i) => i.k === "plant" || !DECO.includes(i.k))
        .map((i, n) => (
          <Shape key={n} i={i} />
        ))}
      {/* 벽 — 안쪽과 양옆은 막히고 앞은 유리 */}
      <path
        d={`M${-wall / 2} ${r2(D)} V${-wall / 2} H${r2(W + wall / 2)} V${r2(D)}`}
        fill="none"
        stroke={INK}
        strokeWidth={wall}
      />
      {glass.map(([a, b], n) => (
        <rect key={n} x={r2(a)} y={r2(D - 0.02)} width={r2(b - a)} height={0.1} fill="#fff" stroke={INK} strokeWidth={0.03} />
      ))}
      <path
        d={`M${r2(door.x)} ${r2(D)} v${-door.w} A${door.w} ${door.w} 0 0 1 ${r2(door.x + door.w)} ${r2(D)}`}
        fill="none"
        stroke="#999"
        strokeWidth={0.025}
        strokeDasharray="0.08 0.06"
      />
      <text x={r2(door.x + door.w / 2)} y={r2(D + 0.36)} textAnchor="middle" fontSize={0.26} fill="#555">
        출입문
      </text>
      <text x={r2(W / 2)} y={r2(D + 0.76)} textAnchor="middle" fontSize={0.28} fill="#555">
        {`가로 ${W.toFixed(1)}m`}
      </text>
      <text x={-0.35} y={midY} textAnchor="middle" fontSize={0.28} fill="#555" transform={`rotate(-90 -0.35 ${midY})`}>
        {`깊이 ${D.toFixed(1)}m`}
      </text>
    </svg>
  );
}
