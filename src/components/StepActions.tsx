import { useEffect, useMemo, useState } from "react";
import { btnBase, C, DATA_SOURCES, inputStyle, LOGIC_TEMPLATES, ROLE_TYPES } from "../lib/constants";
import { BusinessObject, ObjectActionsMap, RoleValue } from "../types";

interface StepActionsProps {
  objects: BusinessObject[];
  objectActions: ObjectActionsMap;
  onAddAction: (objectIndex: number, name: string) => void;
  onRemoveAction: (objectIndex: number, actionIndex: number) => void;
  onToggleActionData: (objectIndex: number, actionIndex: number, source: string) => void;
  onToggleActionLogic: (objectIndex: number, actionIndex: number, logic: string) => void;
  onSetActionRole: (objectIndex: number, actionIndex: number, role: RoleValue) => void;
}

export function StepActions({
  objects,
  objectActions,
  onAddAction,
  onRemoveAction,
  onToggleActionData,
  onToggleActionLogic,
  onSetActionRole,
}: StepActionsProps) {
  const [activeObj, setActiveObj] = useState(0);
  const [expandedAction, setExpandedAction] = useState(-1);
  const [newAction, setNewAction] = useState("");

  useEffect(() => {
    if (activeObj > objects.length - 1) {
      setActiveObj(Math.max(0, objects.length - 1));
    }
  }, [activeObj, objects.length]);

  const actions = useMemo(() => objectActions[activeObj] || [], [activeObj, objectActions]);

  if (objects.length === 0) {
    return null;
  }

  return (
    <div>
      <h3 style={{ fontSize: 15, margin: "0 0 4px", color: C.text }}>③ 动作配置</h3>
      <p style={{ fontSize: 12, color: C.dim, margin: "0 0 16px" }}>每个动作需要看什么数据、用什么逻辑判断、谁来执行？点击动作卡片展开配置</p>

      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        {objects.map((object, index) => {
          const objectActionList = objectActions[index] || [];
          const complete = objectActionList.length > 0 && objectActionList.every((action) => action.data.length > 0);

          return (
            <button
              key={index}
              type="button"
              onClick={() => {
                setActiveObj(index);
                setExpandedAction(-1);
              }}
              style={{
                ...btnBase,
                padding: "7px 14px",
                background: activeObj === index ? `${object.color}22` : C.surface,
                color: activeObj === index ? object.color : C.dim,
                border: `1px solid ${activeObj === index ? `${object.color}55` : C.border}`,
                position: "relative",
              }}
            >
              {object.name} <span style={{ fontSize: 11, opacity: 0.6 }}>({objectActionList.length})</span>
              {complete ? (
                <span
                  style={{
                    position: "absolute",
                    top: -4,
                    right: -4,
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    background: C.green,
                  }}
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {objects[activeObj] ? (
        <div>
          {actions.map((action, actionIndex) => {
            const expanded = expandedAction === actionIndex;
            const roleInfo = ROLE_TYPES.find((item) => item.value === action.role);
            const objectColor = objects[activeObj]?.color || C.blue;

            return (
              <div
                key={`${activeObj}-${actionIndex}`}
                style={{
                  background: C.surface,
                  borderRadius: 10,
                  border: `1px solid ${expanded ? `${objectColor}55` : C.border}`,
                  marginBottom: 8,
                  overflow: "hidden",
                }}
              >
                <div
                  onClick={() => setExpandedAction(expanded ? -1 : actionIndex)}
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", cursor: "pointer" }}
                >
                  <span style={{ fontSize: 14 }}>⚡</span>
                  <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: C.text }}>
                    {action.fromRel ? <span style={{ fontSize: 10, marginRight: 4 }}>🔗</span> : null}
                    {action.name}
                  </span>
                  {action.data.length > 0 ? (
                    <span style={{ fontSize: 10, color: C.cyan, padding: "2px 6px", borderRadius: 4, background: `${C.cyan}12` }}>
                      {action.data.length} 数据源
                    </span>
                  ) : null}
                  {action.logic.length > 0 ? (
                    <span style={{ fontSize: 10, color: C.purple, padding: "2px 6px", borderRadius: 4, background: `${C.purple}12` }}>
                      {action.logic.length} 逻辑
                    </span>
                  ) : null}
                  <span style={{ fontSize: 11, color: roleInfo?.color, padding: "2px 8px", borderRadius: 4, background: `${roleInfo?.color || C.faint}18` }}>
                    {roleInfo?.icon} {roleInfo?.label}
                  </span>
                  <span
                    onClick={(event) => {
                      event.stopPropagation();
                      onRemoveAction(activeObj, actionIndex);
                    }}
                    style={{ color: C.faint, cursor: "pointer", fontSize: 14 }}
                  >
                    ✕
                  </span>
                </div>

                {expanded ? (
                  <div style={{ padding: "0 14px 14px", borderTop: `1px solid ${C.border}` }}>
                    <div style={{ marginTop: 12, marginBottom: 14 }}>
                      <label style={{ fontSize: 11, fontWeight: 600, color: C.cyan }}>
                        📊 数据 <span style={{ fontWeight: 400, color: C.faint }}>— 做「{action.name}」需要看什么？</span>
                      </label>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 6 }}>
                        {DATA_SOURCES.map((source) => {
                          const selected = action.data.includes(source);
                          return (
                            <button
                              key={source}
                              type="button"
                              onClick={() => onToggleActionData(activeObj, actionIndex, source)}
                              style={{
                                ...btnBase,
                                padding: "4px 10px",
                                fontSize: 11,
                                background: selected ? `${C.cyan}18` : C.bg,
                                color: selected ? C.cyan : C.faint,
                                border: `1px solid ${selected ? `${C.cyan}44` : C.border}`,
                              }}
                            >
                              {source}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div style={{ marginBottom: 14 }}>
                      <label style={{ fontSize: 11, fontWeight: 600, color: C.purple }}>
                        🧠 逻辑 <span style={{ fontWeight: 400, color: C.faint }}>— 怎么判断该不该「{action.name}」？</span>
                      </label>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 6 }}>
                        {LOGIC_TEMPLATES.map((logic) => {
                          const selected = action.logic.includes(logic);
                          return (
                            <button
                              key={logic}
                              type="button"
                              onClick={() => onToggleActionLogic(activeObj, actionIndex, logic)}
                              style={{
                                ...btnBase,
                                padding: "4px 10px",
                                fontSize: 11,
                                background: selected ? `${C.purple}18` : C.bg,
                                color: selected ? C.purple : C.faint,
                                border: `1px solid ${selected ? `${C.purple}44` : C.border}`,
                              }}
                            >
                              {logic}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: 11, fontWeight: 600, color: C.amber }}>
                        🔐 权限 <span style={{ fontWeight: 400, color: C.faint }}>— 谁来执行？</span>
                      </label>
                      <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                        {ROLE_TYPES.map((role) => (
                          <button
                            key={role.value}
                            type="button"
                            onClick={() => onSetActionRole(activeObj, actionIndex, role.value)}
                            style={{
                              ...btnBase,
                              flex: 1,
                              padding: "8px 6px",
                              fontSize: 12,
                              background: action.role === role.value ? `${role.color}22` : C.bg,
                              color: action.role === role.value ? role.color : C.faint,
                              border: `1px solid ${action.role === role.value ? `${role.color}55` : C.border}`,
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              gap: 2,
                            }}
                          >
                            <span style={{ fontSize: 16 }}>{role.icon}</span>
                            {role.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}

          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <input
              value={newAction}
              onChange={(event) => setNewAction(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && newAction.trim()) {
                  onAddAction(activeObj, newAction.trim());
                  setNewAction("");
                }
              }}
              placeholder="补充动作（如：升级优先级、触发换货）"
              style={{ ...inputStyle, flex: 1 }}
            />
            <button
              type="button"
              onClick={() => {
                if (!newAction.trim()) return;
                onAddAction(activeObj, newAction.trim());
                setNewAction("");
              }}
              style={{ ...btnBase, padding: "8px 16px", background: C.surface, color: C.text, border: `1px solid ${C.border}` }}
            >
              添加
            </button>
          </div>

          {actions.length > 0 ? (
            <div
              style={{
                display: "flex",
                gap: 12,
                justifyContent: "center",
                padding: 12,
                background: C.bg,
                borderRadius: 10,
                marginTop: 14,
                border: `1px solid ${C.border}`,
              }}
            >
              {ROLE_TYPES.map((role) => {
                const count = actions.filter((action) => action.role === role.value).length;
                return (
                  <div key={role.value} style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: role.color }}>{count}</div>
                    <div style={{ fontSize: 11, color: C.dim }}>{role.label}</div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
