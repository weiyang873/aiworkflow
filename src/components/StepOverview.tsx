import { C } from "../lib/constants";
import { BusinessObject, ObjectActionsMap, Relation } from "../types";
import { LayeredTrace } from "./LayeredTrace";

interface StepOverviewProps {
  objects: BusinessObject[];
  relations: Relation[];
  objectActions: ObjectActionsMap;
}

export function StepOverview({ objects, relations, objectActions }: StepOverviewProps) {
  const allDataByObj = objects.map((_, index) => [...new Set((objectActions[index] || []).flatMap((action) => action.data || []))]);
  const dataCount: Record<string, number> = {};

  allDataByObj.forEach((dataSet) => {
    dataSet.forEach((source) => {
      dataCount[source] = (dataCount[source] || 0) + 1;
    });
  });

  const allSystems = [...new Set(Object.keys(dataCount))];
  const sharedCount = Object.values(dataCount).filter((count) => count > 1).length;
  const totalActions = objects.reduce((sum, _, index) => sum + (objectActions[index] || []).length, 0);

  return (
    <div>
      <h3 style={{ fontSize: 15, margin: "0 0 4px", color: C.text }}>④ 本体架构追溯</h3>
      <p style={{ fontSize: 12, color: C.dim, margin: "0 0 16px" }}>点击任意对象——看AI如何从一个对象出发，逐层穿透数据和动作，追溯整条业务链</p>

      <LayeredTrace objects={objects} relations={relations} objectActions={objectActions} allDataByObj={allDataByObj} />

      <div
        style={{
          marginTop: 14,
          padding: "14px 18px",
          background: C.surface,
          borderRadius: 10,
          border: `1px solid ${C.border}`,
          display: "flex",
          gap: 20,
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: C.text }}>{objects.length}</div>
          <div style={{ fontSize: 11, color: C.dim }}>业务对象</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: C.cyan }}>{allSystems.length}</div>
          <div style={{ fontSize: 11, color: C.dim }}>数据系统</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: C.amber }}>{totalActions}</div>
          <div style={{ fontSize: 11, color: C.dim }}>动作总数</div>
        </div>
        {sharedCount > 0 ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: C.red }}>{sharedCount}</div>
            <div style={{ fontSize: 11, color: C.dim }}>共用数据源</div>
          </div>
        ) : null}
      </div>

      <div
        style={{
          marginTop: 10,
          padding: "14px 18px",
          background: "linear-gradient(135deg, rgba(59,130,246,0.08), rgba(6,182,212,0.08))",
          border: `1px solid ${C.cyan}33`,
          borderRadius: 10,
        }}
      >
        <div style={{ fontSize: 13, color: C.text, lineHeight: 1.7 }}>
          <strong style={{ color: C.blue }}>对象层</strong> 定义了业务世界的结构，
          <strong style={{ color: C.cyan }}>数据层</strong> 连接了分散在各系统中的信息，
          <strong style={{ color: C.amber }}>动作层</strong> 规定了AI可以做什么、需要谁审批。
          三层加一起，就是你企业的AI操作系统。
        </div>
      </div>
    </div>
  );
}
