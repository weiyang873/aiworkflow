import { BusinessObject, Relation, TraceChainItem } from "../types";

export function buildTraceChain(originIdx: number, relations: Relation[], objects: BusinessObject[]): TraceChainItem[] {
  const visited = new Set([originIdx]);
  const chain: TraceChainItem[] = [
    { nodeIdx: originIdx, viaRelIdx: -1, viaLabel: null, fromName: null, forward: true },
  ];
  const queue = [originIdx];

  while (queue.length > 0) {
    const current = queue.shift()!;

    relations.forEach((relation, relationIndex) => {
      let next = -1;
      let fromIdx = -1;
      let forward = true;

      if (relation.from === current && !visited.has(relation.to)) {
        next = relation.to;
        fromIdx = relation.from;
        forward = true;
      }

      if (relation.to === current && !visited.has(relation.from)) {
        next = relation.from;
        fromIdx = relation.to;
        forward = false;
      }

      if (next >= 0) {
        visited.add(next);
        queue.push(next);
        chain.push({
          nodeIdx: next,
          viaRelIdx: relationIndex,
          viaLabel: relation.label,
          fromName: objects[fromIdx]?.name ?? null,
          forward,
        });
      }
    });
  }

  return chain;
}
