import { SuggestionResult } from "../types";

export async function suggestObjectsAndRelations(unit: string, steps: string[]) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch("/api/extract", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ unit, steps }),
      signal: controller.signal,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error?.message || "请求失败，请重试");
    }
    return {
      objects: Array.isArray(data?.objects) ? (data.objects as SuggestionResult["objects"]) : [],
      relations: Array.isArray(data?.relations) ? (data.relations as SuggestionResult["relations"]) : [],
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("请求超时，请重试");
    }
    if (error instanceof TypeError) {
      throw new Error("网络连接失败，请重试");
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}
