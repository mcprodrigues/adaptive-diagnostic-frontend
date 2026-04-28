const VIEW = 500;
const CENTER = VIEW / 2;
const RADIUS = 165;
const LEVELS = 9;

type Axis = {
  key: string;
  label: string;
  sub: string;
  angle: number;
  active?: boolean;
};

const AXES: Axis[] = [
  { key: "customer", label: "CUSTOMER", sub: "READINESS LEVEL", angle: -90, active: true },
  { key: "technology", label: "TECHNOLOGY", sub: "em breve", angle: -30 },
  { key: "business", label: "BUSINESS MODEL", sub: "em breve", angle: 30 },
  { key: "ipr", label: "IPR", sub: "em breve", angle: 90 },
  { key: "team", label: "TEAM", sub: "em breve", angle: 150 },
  { key: "funding", label: "FUNDING", sub: "em breve", angle: 210 },
];

function polar(angleDeg: number, r: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: CENTER + Math.cos(rad) * r, y: CENTER + Math.sin(rad) * r };
}

function hexPath(r: number) {
  return (
    AXES.map((a, i) => {
      const p = polar(a.angle, r);
      return `${i === 0 ? "M" : "L"}${p.x.toFixed(2)},${p.y.toFixed(2)}`;
    }).join(" ") + " Z"
  );
}

function anchorFor(angle: number): "start" | "middle" | "end" {
  const c = Math.cos((angle * Math.PI) / 180);
  if (Math.abs(c) < 0.15) return "middle";
  return c > 0 ? "start" : "end";
}

export function IrlRadar({ crl }: { crl: number | null }) {
  const validCrl = crl != null && crl >= 1 && crl <= LEVELS;
  const crlPoint = validCrl ? polar(-90, (crl / LEVELS) * RADIUS) : null;

  return (
    <svg
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      className="w-full h-auto text-foreground"
      role="img"
      aria-label="KTH Innovation Readiness Level radar"
    >
      <defs>
        <radialGradient id="irl-gradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="oklch(0.65 0.22 25)" stopOpacity="0.55" />
          <stop offset="55%" stopColor="oklch(0.85 0.18 75)" stopOpacity="0.4" />
          <stop offset="100%" stopColor="oklch(0.78 0.2 145)" stopOpacity="0.3" />
        </radialGradient>
        <clipPath id="irl-hex-clip">
          <path d={hexPath(RADIUS)} />
        </clipPath>
      </defs>

      <rect
        x={CENTER - RADIUS}
        y={CENTER - RADIUS}
        width={RADIUS * 2}
        height={RADIUS * 2}
        fill="url(#irl-gradient)"
        clipPath="url(#irl-hex-clip)"
      />

      {Array.from({ length: LEVELS }, (_, i) => i + 1).map((level) => (
        <path
          key={level}
          d={hexPath((level / LEVELS) * RADIUS)}
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.14}
          strokeWidth={1}
          strokeDasharray="2 3"
        />
      ))}

      {AXES.map((a) => {
        const p = polar(a.angle, RADIUS);
        return (
          <line
            key={a.key}
            x1={CENTER}
            y1={CENTER}
            x2={p.x}
            y2={p.y}
            stroke="currentColor"
            strokeOpacity={a.active ? 0.35 : 0.15}
            strokeWidth={1}
          />
        );
      })}

      {crlPoint && (
        <g>
          <line
            x1={CENTER}
            y1={CENTER}
            x2={crlPoint.x}
            y2={crlPoint.y}
            stroke="oklch(0.52 0.22 264)"
            strokeWidth={2.5}
          />
          <circle
            cx={crlPoint.x}
            cy={crlPoint.y}
            r={16}
            fill="oklch(0.52 0.22 264)"
            stroke="white"
            strokeWidth={2.5}
          />
          <text
            x={crlPoint.x}
            y={crlPoint.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={13}
            fontWeight={700}
            fill="white"
          >
            {crl}
          </text>
        </g>
      )}

      {AXES.map((a) => {
        const p = polar(a.angle, RADIUS + 32);
        const anchor = anchorFor(a.angle);
        return (
          <g key={a.key}>
            <text
              x={p.x}
              y={p.y}
              textAnchor={anchor}
              fontSize={8}
              fontWeight={700}
              letterSpacing={0.5}
              fill="currentColor"
              fillOpacity={a.active ? 1 : 0.45}
            >
              {a.label}
            </text>
            <text
              x={p.x}
              y={p.y + 11}
              textAnchor={anchor}
              fontSize={9}
              fontWeight={500}
              letterSpacing={0.4}
              fill="currentColor"
              fillOpacity={a.active ? 0.6 : 0.35}
            >
              {a.sub}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
