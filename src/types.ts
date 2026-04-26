export type RoleValue = "auto" | "approve" | "human";

export interface RoleType {
  value: RoleValue;
  label: string;
  icon: string;
  color: string;
}

export interface BusinessObject {
  name: string;
  color: string;
}

export interface Relation {
  from: number;
  to: number;
  label: string;
}

export interface ObjectAction {
  name: string;
  fromRel: boolean;
  data: string[];
  logic: string[];
  role: RoleValue;
}

export interface ObjectActionsMap {
  [objectIndex: number]: ObjectAction[];
}

export interface SampleState {
  unit: string;
  steps: string[];
  objects: BusinessObject[];
  relations: Relation[];
  objectActions: ObjectActionsMap;
}

export interface TraceChainItem {
  nodeIdx: number;
  viaRelIdx: number;
  viaLabel: string | null;
  fromName: string | null;
  forward: boolean;
}

export interface SuggestedRelationPayload {
  from: string;
  to: string;
  label: string;
}

export interface SuggestionResult {
  objects: string[];
  relations: SuggestedRelationPayload[];
}
