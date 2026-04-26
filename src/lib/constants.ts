import { CSSProperties } from "react";
import { RoleType, SampleState } from "../types";

export const C = {
  bg: "#0c1220",
  card: "#151f32",
  border: "#1e3050",
  blue: "#3b82f6",
  amber: "#f59e0b",
  green: "#10b981",
  purple: "#8b5cf6",
  cyan: "#06b6d4",
  red: "#ef4444",
  pink: "#ec4899",
  text: "#dfe8f5",
  dim: "#7a8ba8",
  faint: "#4a5b73",
  surface: "#1a2740",
} as const;

export const ROLE_TYPES: RoleType[] = [
  { value: "auto", label: "AI自动", icon: "🤖", color: C.blue },
  { value: "approve", label: "人审批", icon: "🛡️", color: C.purple },
  { value: "human", label: "人执行", icon: "👤", color: C.amber },
];

export const DATA_SOURCES = [
  "CRM",
  "ERP",
  "MES",
  "WMS",
  "售后系统",
  "财务系统",
  "IoT传感器",
  "用户行为数据",
  "第三方API",
  "内部知识库",
  "社交媒体",
  "产品数据库",
];

export const LOGIC_TEMPLATES = [
  "超过阈值就触发（规则引擎）",
  "预测趋势（ML预测模型）",
  "发现异常（异常检测）",
  "自动分类（分类/打标）",
  "排优先级（排序算法）",
  "智能推荐（推荐算法）",
  "理解文字（NLP）",
  "看图识别（图像识别）",
];

export const SAMPLE: SampleState = {
  unit: "某消费电子企业售后服务部",
  steps: [
    "客户来电/在线咨询",
    "问题分类与工单创建",
    "常见问题自动应答",
    "维修工程师派单",
    "故障诊断与维修",
    "维修报告生成",
    "客户回访与满意度",
  ],
  objects: [
    { name: "客户", color: C.blue },
    { name: "工单", color: C.amber },
    { name: "产品", color: C.green },
    { name: "维修工程师", color: C.purple },
    { name: "备件", color: C.cyan },
  ],
  relations: [
    { from: 0, to: 1, label: "提交" },
    { from: 1, to: 2, label: "关联" },
    { from: 1, to: 3, label: "派给" },
    { from: 2, to: 4, label: "需要" },
  ],
  objectActions: {
    0: [
      { name: "提交", fromRel: true, data: ["售后系统"], logic: ["理解文字（NLP）"], role: "auto" },
      { name: "触发主动联系", fromRel: false, data: ["CRM", "用户行为数据"], logic: ["预测趋势（ML预测模型）"], role: "approve" },
      { name: "升级VIP优先级", fromRel: false, data: ["CRM"], logic: ["超过阈值就触发（规则引擎）"], role: "approve" },
      { name: "生成换货方案", fromRel: false, data: ["ERP", "产品数据库"], logic: ["智能推荐（推荐算法）"], role: "approve" },
    ],
    1: [
      { name: "关联", fromRel: true, data: ["售后系统", "产品数据库"], logic: ["自动分类（分类/打标）"], role: "auto" },
      { name: "派给", fromRel: true, data: ["ERP", "内部知识库"], logic: ["智能推荐（推荐算法）"], role: "approve" },
      { name: "升级优先级", fromRel: false, data: ["CRM", "售后系统"], logic: ["超过阈值就触发（规则引擎）"], role: "approve" },
      { name: "转派团队", fromRel: false, data: ["ERP"], logic: ["排优先级（排序算法）"], role: "human" },
      { name: "关闭工单", fromRel: false, data: ["售后系统"], logic: ["超过阈值就触发（规则引擎）"], role: "approve" },
    ],
    2: [
      { name: "需要", fromRel: true, data: ["产品数据库", "MES"], logic: ["发现异常（异常检测）"], role: "auto" },
      { name: "标记批次待检", fromRel: false, data: ["MES"], logic: ["发现异常（异常检测）"], role: "approve" },
      { name: "暂停同批次出货", fromRel: false, data: ["MES", "WMS"], logic: ["超过阈值就触发（规则引擎）"], role: "human" },
      { name: "触发来料复检", fromRel: false, data: ["MES", "ERP"], logic: ["发现异常（异常检测）"], role: "approve" },
    ],
    3: [
      { name: "接单", fromRel: false, data: ["ERP", "内部知识库"], logic: ["智能推荐（推荐算法）"], role: "approve" },
      { name: "转派", fromRel: false, data: ["ERP"], logic: ["排优先级（排序算法）"], role: "human" },
      { name: "申请备件", fromRel: false, data: ["WMS", "ERP"], logic: ["预测趋势（ML预测模型）"], role: "approve" },
    ],
    4: [
      { name: "调拨库存", fromRel: false, data: ["WMS", "ERP"], logic: ["预测趋势（ML预测模型）"], role: "approve" },
      { name: "触发采购", fromRel: false, data: ["ERP", "财务系统"], logic: ["超过阈值就触发（规则引擎）"], role: "human" },
      { name: "预留备件", fromRel: false, data: ["WMS"], logic: ["智能推荐（推荐算法）"], role: "auto" },
    ],
  },
};

export const OBJ_COLORS = [C.blue, C.amber, C.green, C.purple, C.cyan, C.pink, C.red, "#a78bfa"];

export const PHASE_NAMES = ["① 流程拆解", "② 识别对象", "③ 动作配置", "④ 架构总览"] as const;

export const btnBase: CSSProperties = {
  border: "none",
  borderRadius: 8,
  cursor: "pointer",
  fontSize: 13,
  fontWeight: 600,
  fontFamily: "inherit",
  transition: "all 0.15s",
};

export const inputStyle: CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  background: C.surface,
  border: `1px solid ${C.border}`,
  borderRadius: 8,
  padding: "10px 12px",
  color: C.text,
  fontSize: 13,
  outline: "none",
  fontFamily: "inherit",
};
