import { useMemo, useState } from "react";
import { StepActions } from "./components/StepActions";
import { StepObjects } from "./components/StepObjects";
import { StepOverview } from "./components/StepOverview";
import { StepWorkflow } from "./components/StepWorkflow";
import { suggestObjectsAndRelations } from "./lib/api";
import { btnBase, C, OBJ_COLORS, PHASE_NAMES, SAMPLE } from "./lib/constants";
import { ObjectAction, ObjectActionsMap, RoleValue, SuggestedRelationPayload } from "./types";

function createInitialSteps() {
  return Array.from({ length: 5 }, () => "");
}

function cloneObjectActions(source: ObjectActionsMap): ObjectActionsMap {
  const next: ObjectActionsMap = {};
  Object.entries(source).forEach(([key, value]) => {
    next[Number(key)] = (value as ObjectAction[]).map((action: ObjectAction) => ({
      ...action,
      data: [...action.data],
      logic: [...action.logic],
    }));
  });
  return next;
}

export default function App() {
  const [phase, setPhase] = useState(0);
  const [unit, setUnit] = useState("");
  const [steps, setSteps] = useState<string[]>(() => createInitialSteps());
  const [objects, setObjects] = useState(SAMPLE.objects.slice(0, 0));
  const [newObj, setNewObj] = useState("");
  const [relations, setRelations] = useState(SAMPLE.relations.slice(0, 0));
  const [relFrom, setRelFrom] = useState(0);
  const [relTo, setRelTo] = useState(1);
  const [relLabel, setRelLabel] = useState("");
  const [objectActions, setObjectActions] = useState<ObjectActionsMap>({});
  const [aiSuggestionLoading, setAiSuggestionLoading] = useState(false);
  const [aiSuggestionUsed, setAiSuggestionUsed] = useState(false);
  const [aiSuggestionError, setAiSuggestionError] = useState("");

  const canNext = useMemo(() => {
    if (phase === 0) {
      return Boolean(unit.trim()) && steps.length >= 5 && steps.every((step) => step.trim());
    }
    if (phase === 1) {
      return objects.length >= 2 && relations.length >= 1;
    }
    if (phase === 2) {
      return objects.every((_, index) => (objectActions[index] || []).length > 0);
    }
    return true;
  }, [objectActions, objects, phase, relations.length, steps, unit]);

  const loadSample = () => {
    setUnit(SAMPLE.unit);
    setSteps([...SAMPLE.steps]);
    setObjects(SAMPLE.objects.map((object) => ({ ...object })));
    setRelations(SAMPLE.relations.map((relation) => ({ ...relation })));
    setObjectActions(cloneObjectActions(SAMPLE.objectActions));
    setAiSuggestionError("");
  };

  const addObject = () => {
    if (!newObj.trim() || objects.length >= 8) return;

    const index = objects.length;
    setObjects((prev) => [...prev, { name: newObj.trim(), color: OBJ_COLORS[prev.length % OBJ_COLORS.length] }]);
    setObjectActions((prev) => ({ ...prev, [index]: [] }));
    setNewObj("");
  };

  const removeObject = (index: number) => {
    setObjects((prev) => prev.filter((_, currentIndex) => currentIndex !== index));
    setRelations((prev) =>
      prev
        .filter((relation) => relation.from !== index && relation.to !== index)
        .map((relation) => ({
          ...relation,
          from: relation.from > index ? relation.from - 1 : relation.from,
          to: relation.to > index ? relation.to - 1 : relation.to,
        })),
    );
    setObjectActions((prev) => {
      const next: ObjectActionsMap = {};
      Object.entries(prev).forEach(([key, value]) => {
        const numericKey = Number(key);
        if (numericKey < index) next[numericKey] = value;
        if (numericKey > index) next[numericKey - 1] = value;
      });
      return next;
    });
    setRelFrom((prev) => Math.max(0, prev > index ? prev - 1 : prev));
    setRelTo((prev) => Math.max(0, prev > index ? prev - 1 : prev));
  };

  const addRelation = () => {
    if (relFrom === relTo || !relLabel.trim()) return;

    const label = relLabel.trim();
    setRelations((prev) => [...prev, { from: relFrom, to: relTo, label }]);
    setObjectActions((prev) => ensureRelationAction(prev, relFrom, label));
    setRelLabel("");
  };

  const addActionToObject = (objectIndex: number, name: string) => {
    if (!name.trim()) return;
    setObjectActions((prev) => {
      const current = prev[objectIndex] || [];
      return {
        ...prev,
        [objectIndex]: [...current, { name: name.trim(), fromRel: false, data: [], logic: [], role: "approve" }],
      };
    });
  };

  const updateAction = (objectIndex: number, actionIndex: number, updater: (action: ObjectAction) => ObjectAction) => {
    setObjectActions((prev) => {
      const current = [...(prev[objectIndex] || [])];
      current[actionIndex] = updater(current[actionIndex]);
      return { ...prev, [objectIndex]: current };
    });
  };

  const handleAiSuggest = async () => {
    if (!unit.trim() || steps.filter((step) => step.trim()).length === 0 || aiSuggestionLoading) return;

    try {
      setAiSuggestionLoading(true);
      setAiSuggestionError("");

      const result = await suggestObjectsAndRelations(
        unit.trim(),
        steps.map((step) => step.trim()).filter(Boolean),
      );

      const nextObjects = [...objects];
      result.objects.slice(0, 6).forEach((name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const exists = nextObjects.some((object) => object.name.trim().toLowerCase() === trimmed.toLowerCase());
        if (!exists && nextObjects.length < 8) {
          nextObjects.push({ name: trimmed, color: OBJ_COLORS[nextObjects.length % OBJ_COLORS.length] });
        }
      });

      const objectNameToIndex = new Map(
        nextObjects.map((object, index) => [object.name.trim().toLowerCase(), index]),
      );

      const nextRelations = [...relations];
      const uniqueRelations: SuggestedRelationPayload[] = [];

      result.relations.forEach((relation) => {
        const fromName = relation.from?.trim();
        const toName = relation.to?.trim();
        const label = relation.label?.trim();
        if (!fromName || !toName || !label) return;

        const fromIndex = objectNameToIndex.get(fromName.toLowerCase());
        const toIndex = objectNameToIndex.get(toName.toLowerCase());
        if (fromIndex === undefined || toIndex === undefined || fromIndex === toIndex) return;

        const duplicate =
          nextRelations.some(
            (item) =>
              item.from === fromIndex &&
              item.to === toIndex &&
              item.label.trim().toLowerCase() === label.toLowerCase(),
          ) ||
          uniqueRelations.some(
            (item) =>
              item.from.trim().toLowerCase() === fromName.toLowerCase() &&
              item.to.trim().toLowerCase() === toName.toLowerCase() &&
              item.label.trim().toLowerCase() === label.toLowerCase(),
          );

        if (!duplicate) {
          uniqueRelations.push({ from: fromName, to: toName, label });
        }
      });

      uniqueRelations.forEach((relation) => {
        const fromIndex = objectNameToIndex.get(relation.from.trim().toLowerCase());
        const toIndex = objectNameToIndex.get(relation.to.trim().toLowerCase());
        if (fromIndex !== undefined && toIndex !== undefined) {
          nextRelations.push({ from: fromIndex, to: toIndex, label: relation.label });
        }
      });

      let nextActions = { ...objectActions };
      uniqueRelations.forEach((relation) => {
        const fromIndex = objectNameToIndex.get(relation.from.trim().toLowerCase());
        if (fromIndex !== undefined) {
          nextActions = ensureRelationAction(nextActions, fromIndex, relation.label);
        }
      });

      setObjects(nextObjects);
      setRelations(nextRelations);
      setObjectActions(nextActions);

      setAiSuggestionUsed(true);
    } catch (error) {
      setAiSuggestionError(error instanceof Error ? error.message : "请求失败，请重试");
    } finally {
      setAiSuggestionLoading(false);
    }
  };

  return (
    <div
      style={{
        background: C.bg,
        minHeight: "100vh",
        padding: "20px 12px",
        color: C.text,
        fontFamily: "'Segoe UI', system-ui, sans-serif",
      }}
    >
      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: C.blue }}>企业AI本体设计器</h1>
          <p style={{ fontSize: 12, color: C.faint, margin: "4px 0 0" }}>对象 · 关系 · 动作 → 从碎片化AI到企业AI操作系统</p>
        </div>

        <div style={{ display: "flex", gap: 3, marginBottom: 20 }}>
          {PHASE_NAMES.map((label, index) => (
            <div
              key={label}
              onClick={() => {
                if (index <= phase) setPhase(index);
              }}
              style={{
                flex: 1,
                textAlign: "center",
                padding: "8px 4px",
                fontSize: 12,
                fontWeight: 600,
                borderRadius: 6,
                cursor: index <= phase ? "pointer" : "default",
                background: index === phase ? `${C.blue}22` : index < phase ? `${C.green}15` : C.surface,
                color: index === phase ? C.blue : index < phase ? C.green : C.faint,
                border: `1px solid ${index === phase ? `${C.blue}44` : "transparent"}`,
              }}
            >
              {label}
            </div>
          ))}
        </div>

        {phase === 0 && !unit ? (
          <div
            style={{
              textAlign: "center",
              marginBottom: 16,
              padding: 10,
              background: C.surface,
              borderRadius: 8,
              border: `1px solid ${C.border}`,
            }}
          >
            <span style={{ fontSize: 12, color: C.dim }}>首次使用？</span>
            <span
              onClick={loadSample}
              style={{ fontSize: 12, color: C.blue, marginLeft: 8, cursor: "pointer", textDecoration: "underline" }}
            >
              加载售后场景示例
            </span>
          </div>
        ) : null}

        <div style={{ background: C.card, borderRadius: 12, border: `1px solid ${C.border}`, padding: 20 }}>
          {phase === 0 ? (
            <StepWorkflow
              unit={unit}
              steps={steps}
              onUnitChange={setUnit}
              onStepChange={(index, value) => setSteps((prev) => prev.map((item, currentIndex) => (currentIndex === index ? value : item)))}
              onAddStep={() => setSteps((prev) => (prev.length < 8 ? [...prev, ""] : prev))}
              onRemoveStep={(index) => setSteps((prev) => (prev.length > 5 ? prev.filter((_, currentIndex) => currentIndex !== index) : prev))}
            />
          ) : null}

          {phase === 1 ? (
            <StepObjects
              unit={unit}
              steps={steps}
              objects={objects}
              relations={relations}
              newObj={newObj}
              relFrom={relFrom}
              relTo={relTo}
              relLabel={relLabel}
              aiSuggestionLoading={aiSuggestionLoading}
              aiSuggestionUsed={aiSuggestionUsed}
              aiSuggestionError={aiSuggestionError}
              onNewObjChange={setNewObj}
              onAddObject={addObject}
              onRemoveObject={removeObject}
              onRelFromChange={setRelFrom}
              onRelToChange={setRelTo}
              onRelLabelChange={setRelLabel}
              onAddRelation={addRelation}
              onRemoveRelation={(index) => setRelations((prev) => prev.filter((_, currentIndex) => currentIndex !== index))}
              onAiSuggest={handleAiSuggest}
            />
          ) : null}

          {phase === 2 ? (
            <StepActions
              objects={objects}
              objectActions={objectActions}
              onAddAction={addActionToObject}
              onRemoveAction={(objectIndex, actionIndex) =>
                setObjectActions((prev) => ({
                  ...prev,
                  [objectIndex]: (prev[objectIndex] || []).filter((_, currentIndex) => currentIndex !== actionIndex),
                }))
              }
              onToggleActionData={(objectIndex, actionIndex, source) =>
                updateAction(objectIndex, actionIndex, (action) => ({
                  ...action,
                  data: action.data.includes(source) ? action.data.filter((item) => item !== source) : [...action.data, source],
                }))
              }
              onToggleActionLogic={(objectIndex, actionIndex, logic) =>
                updateAction(objectIndex, actionIndex, (action) => ({
                  ...action,
                  logic: action.logic.includes(logic) ? action.logic.filter((item) => item !== logic) : [...action.logic, logic],
                }))
              }
              onSetActionRole={(objectIndex, actionIndex, role: RoleValue) =>
                updateAction(objectIndex, actionIndex, (action) => ({ ...action, role }))
              }
            />
          ) : null}

          {phase === 3 ? <StepOverview objects={objects} relations={relations} objectActions={objectActions} /> : null}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
          <button
            type="button"
            onClick={() => setPhase((prev) => prev - 1)}
            disabled={phase === 0}
            style={{
              ...btnBase,
              padding: "8px 20px",
              background: C.surface,
              color: phase === 0 ? C.faint : C.text,
              border: `1px solid ${C.border}`,
              opacity: phase === 0 ? 0.5 : 1,
              cursor: phase === 0 ? "default" : "pointer",
            }}
          >
            ← 上一步
          </button>

          {phase < 3 ? (
            <button
              type="button"
              onClick={() => setPhase((prev) => prev + 1)}
              disabled={!canNext}
              style={{
                ...btnBase,
                padding: "8px 20px",
                background: canNext ? C.blue : C.surface,
                color: canNext ? "#fff" : C.faint,
                cursor: canNext ? "pointer" : "default",
                opacity: canNext ? 1 : 0.5,
              }}
            >
              下一步 →
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ensureRelationAction(objectActions: ObjectActionsMap, objectIndex: number, label: string) {
  const current = objectActions[objectIndex] || [];
  if (current.some((action) => action.name === label)) {
    return objectActions;
  }

  const derivedAction: ObjectAction = {
    name: label,
    fromRel: true,
    data: [],
    logic: [],
    role: "approve",
  };

  return {
    ...objectActions,
    [objectIndex]: [...current, derivedAction],
  };
}
