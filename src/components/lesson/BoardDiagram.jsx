const ink = "hsl(var(--ink))";
const soft = "hsl(var(--ink-soft))";
const blue = "hsl(var(--marker-blue))";
const pink = "hsl(var(--marker-pink))";

const W = 320;

const num = (value, fallback) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

function Frame({ children, height = 240 }) {
  return (
    <div className="my-3 rounded-2xl border border-dashed border-ink/20 bg-card/70 p-3">
      <svg viewBox={`0 0 ${W} ${height}`} className="w-full" role="img" aria-hidden="true">
        {children}
      </svg>
    </div>
  );
}

function PlotDiagram({ d }) {
  const xMin = num(d.xMin, -5);
  const xMax = num(d.xMax, 5);
  const yMin = num(d.yMin, -5);
  const yMax = num(d.yMax, 5);
  const pad = 26;
  const px = (x) => pad + ((x - xMin) / (xMax - xMin || 1)) * (W - pad * 2);
  const py = (y) => 240 - pad - ((y - yMin) / (yMax - yMin || 1)) * (240 - pad * 2);

  const xTicks = [];
  const yTicks = [];
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x += 1) xTicks.push(x);
  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y += 1) yTicks.push(y);
  const showNumbers = xTicks.length <= 13 && yTicks.length <= 13;

  return (
    <Frame height={240}>
      {xTicks.map((x) => (
        <line key={`gx${x}`} x1={px(x)} y1={py(yMin)} x2={px(x)} y2={py(yMax)} stroke={ink} strokeOpacity="0.07" />
      ))}
      {yTicks.map((y) => (
        <line key={`gy${y}`} x1={px(xMin)} y1={py(y)} x2={px(xMax)} y2={py(y)} stroke={ink} strokeOpacity="0.07" />
      ))}
      <line x1={px(xMin)} y1={py(0)} x2={px(xMax)} y2={py(0)} stroke={ink} strokeOpacity="0.5" />
      <line x1={px(0)} y1={py(yMin)} x2={px(0)} y2={py(yMax)} stroke={ink} strokeOpacity="0.5" />
      {showNumbers &&
        xTicks
          .filter((x) => x !== 0)
          .map((x) => (
            <text key={`tx${x}`} x={px(x)} y={py(0) + 12} fontSize="9" fill={soft} textAnchor="middle">
              {x}
            </text>
          ))}
      {showNumbers &&
        yTicks
          .filter((y) => y !== 0)
          .map((y) => (
            <text key={`ty${y}`} x={px(0) - 6} y={py(y) + 3} fontSize="9" fill={soft} textAnchor="end">
              {y}
            </text>
          ))}
      {(Array.isArray(d.lines) ? d.lines : []).map((line, index) => {
        const x1 = px(num(line.x1, 0));
        const y1 = py(num(line.y1, 0));
        const x2 = px(num(line.x2, 1));
        const y2 = py(num(line.y2, 1));
        return (
          <g key={`line${index}`}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={blue} strokeWidth="2.5" strokeLinecap="round" />
            {line.label ? (
              <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 6} fontSize="10" fill={blue} textAnchor="middle">
                {String(line.label).slice(0, 20)}
              </text>
            ) : null}
          </g>
        );
      })}
      {(Array.isArray(d.points) ? d.points : []).map((point, index) => (
        <g key={`point${index}`}>
          <circle cx={px(num(point.x, 0))} cy={py(num(point.y, 0))} r="4" fill={pink} />
          {point.label ? (
            <text x={px(num(point.x, 0)) + 8} y={py(num(point.y, 0)) - 6} fontSize="10" fill={ink}>
              {String(point.label).slice(0, 20)}
            </text>
          ) : null}
        </g>
      ))}
    </Frame>
  );
}

function NumberLineDiagram({ d }) {
  const min = num(d.min, 0);
  const max = num(d.max, 10);
  const pad = 30;
  const y = 62;
  const px = (value) => pad + ((value - min) / (max - min || 1)) * (W - pad * 2);

  const ticks = [];
  for (let value = Math.ceil(min); value <= Math.floor(max); value += 1) ticks.push(value);

  return (
    <Frame height={116}>
      <line x1={pad - 10} y1={y} x2={W - pad + 10} y2={y} stroke={ink} strokeOpacity="0.6" strokeWidth="1.5" />
      <polygon points={`${W - pad + 12},${y} ${W - pad},${y - 4} ${W - pad},${y + 4}`} fill={ink} fillOpacity="0.6" />
      {ticks.length <= 21 &&
        ticks.map((value) => (
          <g key={value}>
            <line x1={px(value)} y1={y - 4} x2={px(value)} y2={y + 4} stroke={ink} strokeOpacity="0.5" />
            <text x={px(value)} y={y + 18} fontSize="9" fill={soft} textAnchor="middle">
              {value}
            </text>
          </g>
        ))}
      {(Array.isArray(d.marks) ? d.marks : []).map((mark, index) => (
        <g key={`mark${index}`}>
          <circle cx={px(num(mark.value, min))} cy={y} r="5" fill={pink} />
          <text x={px(num(mark.value, min))} y={y - 12} fontSize="11" fill={ink} textAnchor="middle">
            {String(mark.label ?? mark.value).slice(0, 14)}
          </text>
        </g>
      ))}
    </Frame>
  );
}

function BarsDiagram({ d }) {
  const rows = (Array.isArray(d.items) ? d.items : [])
    .slice(0, 5)
    .map((item) => ({ label: String(item.label ?? "").slice(0, 14), value: num(item.value, 0) }));
  const max = Math.max(1, ...rows.map((row) => Math.abs(row.value)));
  const rowHeight = 32;
  const top = 14;
  const labelWidth = 76;
  const barMax = W - labelWidth - 54;
  const height = top * 2 + Math.max(rows.length, 1) * rowHeight;

  return (
    <Frame height={height}>
      {rows.map((row, index) => {
        const y = top + index * rowHeight;
        const width = Math.max(3, (Math.abs(row.value) / max) * barMax);
        return (
          <g key={`bar${index}`}>
            <text x={labelWidth - 8} y={y + 15} fontSize="10" fill={ink} textAnchor="end">
              {row.label}
            </text>
            <rect x={labelWidth} y={y + 3} width={width} height="18" rx="6" fill={blue} fillOpacity="0.35" />
            <text x={labelWidth + width + 6} y={y + 16} fontSize="10" fill={soft}>
              {row.value}
            </text>
          </g>
        );
      })}
    </Frame>
  );
}

function FlowDiagram({ d }) {
  const steps = (Array.isArray(d.steps) ? d.steps : [])
    .slice(0, 5)
    .map((step) => String(step.label ?? "").slice(0, 34));
  const boxHeight = 34;
  const gap = 16;
  const top = 10;
  const height = top * 2 + steps.length * boxHeight + Math.max(0, steps.length - 1) * gap;

  return (
    <Frame height={height}>
      {steps.map((label, index) => {
        const y = top + index * (boxHeight + gap);
        const center = W / 2;
        return (
          <g key={`step${index}`}>
            <rect
              x={44}
              y={y}
              width={W - 88}
              height={boxHeight}
              rx="10"
              fill={blue}
              fillOpacity="0.1"
              stroke={blue}
              strokeOpacity="0.4"
            />
            <text x={center} y={y + 22} fontSize="11" fill={ink} textAnchor="middle">
              {label}
            </text>
            {index < steps.length - 1 ? (
              <path
                d={`M${center} ${y + boxHeight + 2} L${center} ${y + boxHeight + gap - 5} M${center - 4} ${y + boxHeight + gap - 10} L${center} ${y + boxHeight + gap - 5} L${center + 4} ${y + boxHeight + gap - 10}`}
                stroke={ink}
                strokeOpacity="0.5"
                fill="none"
              />
            ) : null}
          </g>
        );
      })}
    </Frame>
  );
}

function ShapeDiagram({ d }) {
  const shape = d.shape === "rectangle" || d.shape === "circle" ? d.shape : "triangle";
  const sides = (Array.isArray(d.sides) ? d.sides : []).map((side) => String(side).slice(0, 12));

  return (
    <Frame height={210}>
      {shape === "triangle" ? (
        <>
          <polygon
            points="46,166 274,166 160,46"
            fill={blue}
            fillOpacity="0.08"
            stroke={ink}
            strokeOpacity="0.7"
            strokeWidth="1.5"
          />
          {sides[0] ? (
            <text x="160" y="186" fontSize="11" fill={ink} textAnchor="middle">
              {sides[0]}
            </text>
          ) : null}
          {sides[1] ? (
            <text x="222" y="98" fontSize="11" fill={ink}>
              {sides[1]}
            </text>
          ) : null}
          {sides[2] ? (
            <text x="98" y="98" fontSize="11" fill={ink} textAnchor="end">
              {sides[2]}
            </text>
          ) : null}
        </>
      ) : shape === "rectangle" ? (
        <>
          <rect
            x="58"
            y="46"
            width="204"
            height="116"
            rx="2"
            fill={blue}
            fillOpacity="0.08"
            stroke={ink}
            strokeOpacity="0.7"
            strokeWidth="1.5"
          />
          {sides[0] ? (
            <text x="160" y="182" fontSize="11" fill={ink} textAnchor="middle">
              {sides[0]}
            </text>
          ) : null}
          {sides[1] ? (
            <text x="274" y="110" fontSize="11" fill={ink} textAnchor="end">
              {sides[1]}
            </text>
          ) : null}
        </>
      ) : (
        <>
          <circle
            cx="160"
            cy="104"
            r="66"
            fill={blue}
            fillOpacity="0.08"
            stroke={ink}
            strokeOpacity="0.7"
            strokeWidth="1.5"
          />
          <line x1="160" y1="104" x2="226" y2="104" stroke={pink} strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="160" cy="104" r="3" fill={ink} fillOpacity="0.7" />
          {sides[0] ? (
            <text x="196" y="98" fontSize="11" fill={ink}>
              {sides[0]}
            </text>
          ) : null}
        </>
      )}
    </Frame>
  );
}

export default function BoardDiagram({ diagram }) {
  if (!diagram || typeof diagram !== "object") return null;
  const type = String(diagram.type || "").toLowerCase();
  if (type === "plot" || type === "graph") return <PlotDiagram d={diagram} />;
  if (type === "numberline" || type === "number_line") return <NumberLineDiagram d={diagram} />;
  if (type === "bars" || type === "bar") return <BarsDiagram d={diagram} />;
  if (type === "flow" || type === "process") return <FlowDiagram d={diagram} />;
  if (type === "shape" || type === "geometry") return <ShapeDiagram d={diagram} />;
  return null;
}