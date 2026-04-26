import { btnBase, C, inputStyle } from "../lib/constants";

interface StepWorkflowProps {
  unit: string;
  steps: string[];
  onUnitChange: (value: string) => void;
  onStepChange: (index: number, value: string) => void;
  onAddStep: () => void;
  onRemoveStep: (index: number) => void;
}

export function StepWorkflow({
  unit,
  steps,
  onUnitChange,
  onStepChange,
  onAddStep,
  onRemoveStep,
}: StepWorkflowProps) {
  return (
    <div>
      <h3 style={{ fontSize: 15, margin: "0 0 4px", color: C.text }}>① 现有流程拆解</h3>
      <p style={{ fontSize: 12, color: C.dim, margin: "0 0 16px" }}>写出业务单元名称，把当前工作流拆成5-8个步骤</p>

      <label style={{ fontSize: 12, fontWeight: 600, color: C.dim }}>业务单元</label>

      <input
        value={unit}
        onChange={(event) => onUnitChange(event.target.value)}
        placeholder="例：某企业售后服务部"
        style={{ ...inputStyle, marginTop: 4, marginBottom: 16 }}
      />

      <label style={{ fontSize: 12, fontWeight: 600, color: C.dim }}>流程步骤</label>
      <div style={{ marginTop: 6 }}>
        {steps.map((step, index) => (
          <div key={index} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: C.faint, width: 20, flexShrink: 0 }}>{index + 1}.</span>
            <input
              value={step}
              onChange={(event) => onStepChange(index, event.target.value)}
              placeholder="步骤描述"
              style={{ ...inputStyle, flex: 1 }}
            />
            {steps.length > 5 ? (
              <span onClick={() => onRemoveStep(index)} style={{ color: C.faint, cursor: "pointer", fontSize: 16 }}>
                ✕
              </span>
            ) : null}
          </div>
        ))}

        {steps.length < 8 ? (
          <button
            type="button"
            onClick={onAddStep}
            style={{
              ...btnBase,
              padding: "6px 14px",
              background: C.surface,
              color: C.dim,
              border: `1px dashed ${C.border}`,
              width: "100%",
            }}
          >
            + 添加步骤
          </button>
        ) : null}
      </div>
    </div>
  );
}
