import { useMemo } from "react";
import { btnBase, C, inputStyle } from "../lib/constants";
import { BusinessObject, Relation } from "../types";
import { Tag } from "./ui/Tag";

interface StepObjectsProps {
  unit: string;
  steps: string[];
  objects: BusinessObject[];
  relations: Relation[];
  newObj: string;
  relFrom: number;
  relTo: number;
  relLabel: string;
  aiSuggestionLoading: boolean;
  aiSuggestionUsed: boolean;
  aiSuggestionError: string;
  onNewObjChange: (value: string) => void;
  onAddObject: () => void;
  onRemoveObject: (index: number) => void;
  onRelFromChange: (value: number) => void;
  onRelToChange: (value: number) => void;
  onRelLabelChange: (value: string) => void;
  onAddRelation: () => void;
  onRemoveRelation: (index: number) => void;
  onAiSuggest: () => void;
}

export function StepObjects({
  unit,
  steps,
  objects,
  relations,
  newObj,
  relFrom,
  relTo,
  relLabel,
  aiSuggestionLoading,
  aiSuggestionUsed,
  aiSuggestionError,
  onNewObjChange,
  onAddObject,
  onRemoveObject,
  onRelFromChange,
  onRelToChange,
  onRelLabelChange,
  onAddRelation,
  onRemoveRelation,
  onAiSuggest,
}: StepObjectsProps) {
  const cleanSteps = useMemo(() => steps.filter((step) => step.trim()), [steps]);

  return (
    <div>
      <h3 style={{ fontSize: 15, margin: "0 0 4px", color: C.text }}>② 识别业务对象与关系</h3>
      <p style={{ fontSize: 12, color: C.dim, margin: "0 0 12px" }}>看着流程步骤，提取关键"名词"作为业务对象，再定义它们之间的关系</p>

      <div style={{ padding: "10px 14px", background: C.bg, borderRadius: 8, border: `1px solid ${C.border}`, marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 6 }}>
          <div style={{ fontSize: 11, color: C.faint }}>📋 你的流程步骤</div>
          <button
            type="button"
            onClick={onAiSuggest}
            disabled={aiSuggestionLoading || !unit.trim() || cleanSteps.length === 0}
            style={{
              ...btnBase,
              padding: "6px 12px",
              background: C.surface,
              color: C.blue,
              border: `1px solid ${C.border}`,
              opacity: aiSuggestionLoading || !unit.trim() || cleanSteps.length === 0 ? 0.5 : 1,
              cursor: aiSuggestionLoading || !unit.trim() || cleanSteps.length === 0 ? "default" : "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {aiSuggestionLoading ? "分析中..." : aiSuggestionUsed ? "重新建议" : "AI建议对象"}
          </button>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {cleanSteps.map((step, index) => (
            <span
              key={index}
              style={{
                fontSize: 12,
                padding: "4px 10px",
                borderRadius: 6,
                background: `${C.faint}12`,
                color: C.dim,
                border: `1px solid ${C.faint}22`,
              }}
            >
              {step}
            </span>
          ))}
        </div>
        {aiSuggestionError ? <div style={{ marginTop: 8, fontSize: 11, color: C.red }}>{aiSuggestionError}</div> : null}
      </div>

      <label style={{ fontSize: 12, fontWeight: 600, color: C.cyan }}>业务对象</label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "8px 0 12px" }}>
        {objects.map((object, index) => (
          <Tag key={index} label={object.name} color={object.color} onRemove={() => onRemoveObject(index)} />
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <input
          value={newObj}
          onChange={(event) => onNewObjChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") onAddObject();
          }}
          placeholder="输入对象名称（如：客户、产品、工单）"
          style={{ ...inputStyle, flex: 1 }}
        />
        <button
          type="button"
          onClick={onAddObject}
          disabled={objects.length >= 8}
          style={{
            ...btnBase,
            padding: "8px 18px",
            background: C.surface,
            color: objects.length >= 8 ? C.faint : C.text,
            border: `1px solid ${C.border}`,
            opacity: objects.length >= 8 ? 0.5 : 1,
          }}
        >
          添加
        </button>
      </div>

      {objects.length >= 2 ? (
        <>
          <label style={{ fontSize: 12, fontWeight: 600, color: C.purple }}>对象关系</label>
          <div style={{ marginTop: 8, marginBottom: 8 }}>
            {relations.map((relation, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 6,
                  padding: "8px 12px",
                  background: C.surface,
                  borderRadius: 8,
                  border: `1px solid ${C.border}`,
                }}
              >
                <Tag label={objects[relation.from]?.name} color={objects[relation.from]?.color || C.blue} small />
                <span style={{ fontSize: 12, color: C.dim }}>—[{relation.label}]→</span>
                <Tag label={objects[relation.to]?.name} color={objects[relation.to]?.color || C.blue} small />
                <span onClick={() => onRemoveRelation(index)} style={{ marginLeft: "auto", color: C.faint, cursor: "pointer", fontSize: 14 }}>
                  ✕
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <select value={relFrom} onChange={(event) => onRelFromChange(Number(event.target.value))} style={{ ...inputStyle, width: 120 }}>
              {objects.map((object, index) => (
                <option key={index} value={index}>
                  {object.name}
                </option>
              ))}
            </select>
            <input
              value={relLabel}
              onChange={(event) => onRelLabelChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") onAddRelation();
              }}
              placeholder="关系（如：提交、关联）"
              style={{ ...inputStyle, width: 140 }}
            />
            <select value={relTo} onChange={(event) => onRelToChange(Number(event.target.value))} style={{ ...inputStyle, width: 120 }}>
              {objects.map((object, index) => (
                <option key={index} value={index}>
                  {object.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onAddRelation}
              style={{ ...btnBase, padding: "8px 16px", background: C.surface, color: C.text, border: `1px solid ${C.border}` }}
            >
              添加
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
