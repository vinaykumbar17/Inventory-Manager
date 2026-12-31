function Box({ x, y, w, h, blue }) {
  const d = w / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        fill={blue ? "#83e8db" : "#ffda9d"}
        d={`M0 0 l${w} ${d} -${w} ${d} -${w} -${d}Z`}
      />
      <g transform={`translate(0 ${w}) skewY(-26.565)`}>
        <rect width={w} height={h} fill={blue ? "#13978f" : "#c98148"} />
        <rect
          x={w * 0.41}
          width={w * 0.18}
          height={h * 0.32}
          fill="#fff"
          opacity=".35"
        />
        <path
          d={`M${w * 0.08} ${h - 9}h${w * 0.25}m0 -5h-${w * 0.25}`}
          stroke="#192d40"
          strokeWidth="2"
        />
      </g>
      <g transform={`translate(${-w} ${d}) skewY(26.565)`}>
        <rect width={w} height={h} fill={blue ? "#35c9ba" : "#efae64"} />
        <rect
          x={w * 0.41}
          width={w * 0.18}
          height={h * 0.32}
          fill="#fff"
          opacity=".48"
        />
        <g transform={`translate(10 ${h * 0.43}) scale(${w / 105})`}>
          <rect width="39" height="30" rx="2" fill="#fffaf1" />
          <path
            stroke="#283447"
            d="M5 6h17M5 10h27M5 16v9m3 0v-9m2 0v9m4 0v-9m2 0v9m2 0v-9m4 0v9m3 0v-9m2 0v9m2 0v-9m4 0v9"
          />
        </g>
        <path
          stroke="#273542"
          strokeWidth="2"
          fill="none"
          d={`M${w - 28} ${h - 9}h20m-15 -4v-12l-4 4m4 -4l4 4m6 8v-12l-4 4m4 -4l4 4`}
        />
      </g>
      <path
        d={`M${-0.59 * w} ${0.705 * w}l${w} ${-d} ${0.18 * w} ${0.09 * w} -${w} ${d}Z`}
        fill="white"
        opacity=".52"
      />
    </g>
  );
}
export default function Parcels() {
  return (
    <svg viewBox="0 0 520 430" aria-hidden="true">
      <g fill="none" stroke="#76f8e0" opacity=".28">
        {[154, 196, 238].map((r) => (
          <ellipse
            key={r}
            cx="260"
            cy="274"
            rx={r}
            ry={r / 2}
            strokeDasharray="5 6"
          />
        ))}
      </g>
      {[19, 0].map((y) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <path fill="#344e61" d="M61 267l199 -99 199 99 -199 100Z" />
          <path fill="#638195" d="M61 267l199 100v11L61 278Z" />
          <path fill="#20384e" d="M459 267L260 367v11l199 -100Z" />
        </g>
      ))}
      <Box x={260} y={84} w={89} h={85} />
      <Box x={165} y={132} w={89} h={85} blue />
      <Box x={355} y={132} w={89} h={85} />
      <Box x={260} y={179} w={89} h={85} />
      <Box x={260} y={45} w={128} h={108} blue />
      <path
        fill="none"
        stroke="#76f8e0"
        strokeWidth="4"
        strokeLinecap="round"
        d="M103 86V57q0 -10 10 -10h30m234 0h30q10 0 10 10v29M103 306v29q0 10 10 10h30m234 0h30q10 0 10 -10v-29"
      />
    </svg>
  );
}
