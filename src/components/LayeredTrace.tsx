import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { C, OBJ_COLORS, ROLE_TYPES } from "../lib/constants";
import { buildTraceChain } from "../lib/trace";
import { BusinessObject, ObjectActionsMap, Relation } from "../types";

interface LayeredTraceProps {
  objects: BusinessObject[];
  relations: Relation[];
  objectActions: ObjectActionsMap;
  allDataByObj: string[][];
}

interface ActionDataLine {
  ax: number;
  ay: number;
  dx: number;
  dy: number;
  oi: number;
  ai: number;
  d: string;
}

interface ObjectActionLine {
  ox: number;
  oy: number;
  ax: number;
  ay: number;
  oi: number;
}

export function LayeredTrace({ objects, relations, objectActions, allDataByObj }: LayeredTraceProps) {
  const [litObjs, setLitObjs] = useState<Set<number>>(new Set());
  const [litData, setLitData] = useState<Set<string>>(new Set());
  const [litActs, setLitActs] = useState<Set<string>>(new Set());
  const [litRels, setLitRels] = useState<Set<number>>(new Set());
  const [hoverAct, setHoverAct] = useState<{ oi: number; ai: number } | null>(null);
  const [lines, setLines] = useState<ActionDataLine[]>([]);
  const [objActLines, setObjActLines] = useState<ObjectActionLine[]>([]);
  const outerRef = useRef<HTMLDivElement | null>(null);
  const objRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const actRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const dataRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const timers = useRef<number[]>([]);

  const allUniqueSources = useMemo(() => [...new Set(allDataByObj.flat())], [allDataByObj]);
  const sourceUsage = useMemo(() => {
    const usage: Record<string, number> = {};
    allUniqueSources.forEach((source) => {
      usage[source] = allDataByObj.filter((dataSet) => dataSet.includes(source)).length;
    });
    return usage;
  }, [allDataByObj, allUniqueSources]);

  const clearTrace = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    setLitObjs(new Set());
    setLitData(new Set());
    setLitActs(new Set());
    setLitRels(new Set());
  }, []);

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  const updateLines = useCallback(() => {
    if (!outerRef.current) return;

    const box = outerRef.current.getBoundingClientRect();
    const nextLines: ActionDataLine[] = [];

    objects.forEach((_, oi) => {
      (objectActions[oi] || []).forEach((action, ai) => {
        const actEl = actRefs.current[`${oi}-${ai}`];
        if (!actEl) return;

        const actionRect = actEl.getBoundingClientRect();
        const ax = actionRect.left + actionRect.width / 2 - box.left;
        const ay = actionRect.top + actionRect.height - box.top;

        (action.data || []).forEach((source) => {
          const dataEl = dataRefs.current[source];
          if (!dataEl) return;

          const dataRect = dataEl.getBoundingClientRect();
          const dx = dataRect.left + dataRect.width / 2 - box.left;
          const dy = dataRect.top - box.top;
          nextLines.push({ ax, ay, dx, dy, oi, ai, d: source });
        });
      });
    });

    const nextObjectActionLines: ObjectActionLine[] = [];
    objects.forEach((_, oi) => {
      const objEl = objRefs.current[oi];
      if (!objEl) return;

      const objectRect = objEl.getBoundingClientRect();
      const ox = objectRect.left + objectRect.width / 2 - box.left;
      const oy = objectRect.top + objectRect.height - box.top;

      (objectActions[oi] || []).forEach((_, ai) => {
        const actEl = actRefs.current[`${oi}-${ai}`];
        if (!actEl) return;

        const actionRect = actEl.getBoundingClientRect();
        const ax = actionRect.left + actionRect.width / 2 - box.left;
        const ay = actionRect.top - box.top;
        nextObjectActionLines.push({ ox, oy, ax, ay, oi });
      });
    });

    setLines(nextLines);
    setObjActLines(nextObjectActionLines);
  }, [objectActions, objects]);

  useEffect(() => {
    const timer = window.setTimeout(updateLines, 150);
    return () => window.clearTimeout(timer);
  }, [updateLines, litObjs, litActs, litData, hoverAct]);

  useEffect(() => {
    window.addEventListener("resize", updateLines);
    return () => window.removeEventListener("resize", updateLines);
  }, [updateLines]);

  const startTrace = useCallback(
    (startIdx: number) => {
      clearTrace();
      const order = buildTraceChain(startIdx, relations, objects);
      let delay = 0;

      order.forEach((item) => {
        timers.current.push(
          window.setTimeout(() => {
            setLitObjs((prev) => new Set([...prev, item.nodeIdx]));
          }, delay),
        );

        if (item.viaRelIdx !== -1) {
          timers.current.push(
            window.setTimeout(() => {
              setLitRels((prev) => new Set([...prev, item.viaRelIdx]));
            }, delay),
          );
        }

        delay += 400;

        (objectActions[item.nodeIdx] || []).forEach((action, ai) => {
          timers.current.push(
            window.setTimeout(() => {
              setLitActs((prev) => new Set([...prev, `${item.nodeIdx}-${ai}`]));
            }, delay),
          );

          delay += 150;

          (action.data || []).forEach((source, dataIndex) => {
            timers.current.push(
              window.setTimeout(() => {
                setLitData((prev) => new Set([...prev, `${item.nodeIdx}-${source}-${ai}`]));
              }, delay + dataIndex * 60),
            );
          });

          delay += Math.max((action.data || []).length * 60, 100) + 100;
        });

        delay += 150;
      });
    },
    [clearTrace, objectActions, objects, relations],
  );

  const anyLit = litObjs.size > 0;

  const isSourceLit = useCallback(
    (sourceName: string) => {
      for (let oi = 0; oi < objects.length; oi += 1) {
        for (let ai = 0; ai < (objectActions[oi] || []).length; ai += 1) {
          if (litData.has(`${oi}-${sourceName}-${ai}`)) {
            return true;
          }
        }
      }
      return false;
    },
    [litData, objectActions, objects.length],
  );

  const isSourceHovered = useCallback(
    (sourceName: string) => {
      if (!hoverAct) return false;
      const action = (objectActions[hoverAct.oi] || [])[hoverAct.ai];
      return Boolean(action && (action.data || []).includes(sourceName));
    },
    [hoverAct, objectActions],
  );

  const isLineActive = useCallback(
    (line: ActionDataLine) => {
      const lit = litActs.has(`${line.oi}-${line.ai}`) && litData.has(`${line.oi}-${line.d}-${line.ai}`);
      const hovered =
        hoverAct &&
        hoverAct.oi === line.oi &&
        hoverAct.ai === line.ai &&
        (((objectActions[line.oi] || [])[line.ai]?.data || []).includes(line.d));
      return Boolean(lit || hovered);
    },
    [hoverAct, litActs, litData, objectActions],
  );

  const tiltDeg = 32;

  const planeStyle = useCallback(
    (color: string) => ({
      transform: `rotateX(${tiltDeg}deg)`,
      transformOrigin: "center center",
      background: `linear-gradient(135deg, ${color}06 0%, ${color}03 100%)`,
      border: `1px solid ${color}25`,
      borderRadius: 10,
      padding: 0,
      boxShadow: `0 20px 40px -15px ${color}12, 0 4px 0 -1px ${color}10, 0 8px 0 -2px ${color}06`,
      position: "relative" as const,
      zIndex: 2,
    }),
    [],
  );

  const planeInner = {
    transform: `rotateX(-${tiltDeg}deg)`,
    transformOrigin: "center top",
    padding: "14px 16px",
  };

  const itemCard = useCallback(
    (lit: boolean, color: string, dim: boolean) => ({
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      padding: "6px 14px",
      borderRadius: 8,
      background: lit ? `${color}15` : "#111827",
      border: `1px solid ${lit ? `${color}66` : C.border}`,
      fontSize: 12,
      fontWeight: lit ? 600 : 400,
      color: lit ? color : C.dim,
      opacity: dim ? 0.08 : 1,
      transition: "all 0.3s ease",
      boxShadow: lit ? `0 0 15px ${color}25` : "none",
    }),
    [],
  );

  const handleActEnter = useCallback(
    (oi: number, ai: number) => {
      setHoverAct({ oi, ai });
      window.setTimeout(updateLines, 10);
    },
    [updateLines],
  );

  const handleActLeave = useCallback(() => {
    setHoverAct(null);
    window.setTimeout(updateLines, 10);
  }, [updateLines]);

  if (objects.length === 0) {
    return null;
  }

  return (
    <div ref={outerRef} style={{ position: "relative" }}>
      <svg
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 0,
        }}
      >
        <defs>
          <filter id="lg" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {objActLines.map((line, index) => {
          const objectLit = litObjs.has(line.oi);
          return (
            <line
              key={`oa${index}`}
              x1={line.ox}
              y1={line.oy}
              x2={line.ax}
              y2={line.ay}
              stroke={objectLit ? C.amber : C.faint}
              strokeWidth={objectLit ? 0.8 : 0.4}
              opacity={anyLit ? (objectLit ? 0.3 : 0) : 0}
              strokeDasharray="4 6"
              style={{ transition: "all 0.4s" }}
            />
          );
        })}

        {lines.map((line, index) => {
          const active = isLineActive(line);
          const anyActive = anyLit || hoverAct;

          return (
            <line
              key={`ad${index}`}
              x1={line.ax}
              y1={line.ay}
              x2={line.dx}
              y2={line.dy}
              stroke={active ? C.cyan : C.faint}
              strokeWidth={active ? 1.2 : 0.3}
              opacity={anyActive ? (active ? 0.6 : 0) : 0}
              strokeDasharray={active ? "6 4" : "3 5"}
              filter={active ? "url(#lg)" : undefined}
              style={{ transition: "all 0.3s" }}
            />
          );
        })}

        {lines.filter((line) => isLineActive(line)).map((line, index) => (
          <circle key={`dot${index}`} r="2" fill={C.cyan} opacity="0.6" filter="url(#lg)">
            <animateMotion dur="1.5s" repeatCount="indefinite" path={`M${line.ax},${line.ay} L${line.dx},${line.dy}`} />
          </circle>
        ))}
      </svg>

      <div style={{ perspective: "1200px", perspectiveOrigin: "50% 25%", position: "relative", zIndex: 2 }}>
        <div style={{ ...planeStyle(C.blue), marginBottom: 60 }}>
          <div style={planeInner}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.blue, marginBottom: 10, opacity: 0.7 }}>🏢 对象</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
              {objects.map((object, oi) => {
                const color = object.color || OBJ_COLORS[oi % OBJ_COLORS.length];
                const lit = litObjs.has(oi);
                const dim = anyLit && !lit;
                const relationsFrom = relations.map((relation, relationIndex) => ({ ...relation, relationIndex })).filter((relation) => relation.from === oi);

                return (
                  <div key={oi} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <div
                      ref={(element) => {
                        objRefs.current[oi] = element;
                      }}
                      onClick={() => startTrace(oi)}
                      style={{
                        ...itemCard(lit, color, dim),
                        cursor: "pointer",
                        fontSize: 14,
                        fontWeight: 700,
                        padding: "8px 20px",
                      }}
                    >
                      {object.name}
                    </div>
                    {relationsFrom.map((relation) => (
                      <span
                        key={`${oi}-${relation.relationIndex}`}
                        style={{
                          display: "inline-flex",
                          padding: "3px 8px",
                          borderRadius: 4,
                          background: litRels.has(relation.relationIndex) ? `${C.blue}18` : "#080d18",
                          border: `1px solid ${litRels.has(relation.relationIndex) ? `${C.blue}55` : C.border}`,
                          fontSize: 10,
                          color: litRels.has(relation.relationIndex) ? C.blue : C.faint,
                          opacity: anyLit && !litRels.has(relation.relationIndex) ? 0.06 : 0.8,
                          transition: "all 0.4s",
                        }}
                      >
                        → {relation.label} →
                      </span>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div style={{ ...planeStyle(C.amber), marginBottom: 80 }}>
          <div style={planeInner}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.amber, marginBottom: 10, opacity: 0.7 }}>⚡ 动作</div>
            <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-start", gap: 8 }}>
              {objects.map((_, oi) => {
                const actions = objectActions[oi] || [];
                const objectLit = litObjs.has(oi);
                const dim = anyLit && !objectLit;

                return (
                  <div key={oi} style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1, alignItems: "center" }}>
                    {actions.map((action, ai) => {
                      const lit = litActs.has(`${oi}-${ai}`);
                      const role = ROLE_TYPES.find((item) => item.value === action.role);
                      const hovered = hoverAct?.oi === oi && hoverAct.ai === ai;

                      return (
                        <div
                          key={`${oi}-${ai}`}
                          ref={(element) => {
                            actRefs.current[`${oi}-${ai}`] = element;
                          }}
                          onMouseEnter={() => handleActEnter(oi, ai)}
                          onMouseLeave={handleActLeave}
                          style={{
                            ...itemCard(lit || hovered, role?.color || C.amber, dim),
                            width: "100%",
                            maxWidth: 140,
                            justifyContent: "space-between",
                            fontSize: 11,
                            cursor: "default",
                          }}
                        >
                          <span>
                            {role?.icon} {action.name}
                          </span>
                          <span style={{ fontSize: 9, color: role?.color || C.faint, opacity: 0.7 }}>{role?.label}</span>
                        </div>
                      );
                    })}
                    {actions.length === 0 ? <span style={{ fontSize: 10, color: C.faint, opacity: dim ? 0.08 : 0.3 }}>—</span> : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div style={planeStyle(C.cyan)}>
          <div style={planeInner}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.cyan, marginBottom: 10, opacity: 0.7 }}>📊 数据</div>
            <div style={{ display: "flex", justifyContent: "center", gap: 6, flexWrap: "wrap" }}>
              {allUniqueSources.map((source) => {
                const lit = isSourceLit(source);
                const hovered = isSourceHovered(source);
                const shared = sourceUsage[source] > 1;
                const dim = anyLit && !lit && !hovered;

                return (
                  <div
                    key={source}
                    ref={(element) => {
                      dataRefs.current[source] = element;
                    }}
                    style={{
                      ...itemCard(lit || hovered, shared ? C.amber : C.cyan, dim),
                      fontSize: 11,
                      padding: "6px 14px",
                      transform: hovered ? "scale(1.08)" : "scale(1)",
                      borderColor: lit || hovered ? `${shared ? C.amber : C.cyan}66` : C.border,
                    }}
                  >
                    {source}
                    {shared ? <span style={{ fontSize: 8, marginLeft: 2, opacity: 0.6 }}>×{sourceUsage[source]}</span> : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {hoverAct ? (
        (() => {
          const action = (objectActions[hoverAct.oi] || [])[hoverAct.ai];
          if (!action) return null;

          return (
            <div
              style={{
                marginTop: 12,
                padding: "10px 16px",
                background: C.surface,
                borderRadius: 8,
                border: `1px solid ${C.border}`,
                fontSize: 12,
                color: C.text,
                position: "relative",
                zIndex: 11,
              }}
            >
              <strong style={{ color: C.amber }}>⚡ {action.name}</strong>
              <span style={{ color: C.faint, margin: "0 8px" }}>→</span>
              <span style={{ color: C.cyan }}>📊 {(action.data || []).join(" · ") || "无数据源"}</span>
              <span style={{ color: C.faint, margin: "0 8px" }}>→</span>
              <span style={{ color: C.purple }}>🧠 {(action.logic || []).join(" · ") || "无逻辑"}</span>
            </div>
          );
        })()
      ) : null}

      <div style={{ textAlign: "center", marginTop: 14, position: "relative", zIndex: 11 }}>
        {!anyLit ? (
          <span style={{ fontSize: 11, color: C.faint }}>点击对象开始追溯 · 悬浮动作查看数据连接</span>
        ) : (
          <span onClick={clearTrace} style={{ fontSize: 11, color: C.cyan, cursor: "pointer" }}>
            点击重置
          </span>
        )}
      </div>
    </div>
  );
}
