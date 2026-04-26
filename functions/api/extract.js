function jsonResponse(body, init = {}) {
  return new Response(JSON.stringify(body), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
}

function buildPrompt(unit, steps) {
  const stepsText = steps.map((step, index) => `${index + 1}. ${step}`).join("\n");

  return `业务单元：${unit}

流程步骤：
${stepsText}

请提取业务对象和关系，返回格式：
{"objects":["对象名1","对象名2"],"relations":[{"from":"对象名","to":"对象名","label":"关系动词"}]}

规则：
- 只提取能关联到具体数据的业务实体，不要抽象概念
- 对象不超过6个
- 关系标签用动词
- from和to必须是objects数组中的对象名`;
}

function cleanJson(text) {
  return text.replace(/```json|```/g, "").trim();
}

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}

export async function onRequestPost(context) {
  let payload;
  try {
    payload = await context.request.json();
  } catch {
    return jsonResponse({ error: "请求体格式错误" }, { status: 400 });
  }

  const unit = typeof payload?.unit === "string" ? payload.unit.trim() : "";
  const steps = Array.isArray(payload?.steps) ? payload.steps.filter((step) => typeof step === "string" && step.trim()) : [];

  if (!unit || steps.length === 0) {
    return jsonResponse({ error: "缺少必要参数" }, { status: 400 });
  }

  try {
    const resp = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${context.env.DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        max_tokens: 1000,
        messages: [
          {
            role: "system",
            content: "你是一个企业业务分析专家。从业务流程描述中提取核心业务对象（名词实体）和对象之间的关系（动词）。只返回JSON，不要解释。",
          },
          {
            role: "user",
            content: buildPrompt(unit, steps),
          },
        ],
      }),
    });

    const data = await resp.json();

    if (!resp.ok || data?.error) {
      return jsonResponse({ error: data?.error?.message || "代理请求失败" }, { status: 500 });
    }

    const text = data?.choices?.[0]?.message?.content;
    if (!text || typeof text !== "string") {
      return jsonResponse({ error: "AI返回格式异常" }, { status: 500 });
    }

    try {
      const result = JSON.parse(cleanJson(text));
      return jsonResponse(result);
    } catch {
      return jsonResponse({ error: "AI返回格式异常" }, { status: 500 });
    }
  } catch {
    return jsonResponse({ error: "代理服务异常" }, { status: 500 });
  }
}

export async function onRequest() {
  return new Response("Method not allowed", { status: 405 });
}
