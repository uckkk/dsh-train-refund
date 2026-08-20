import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "火车票退改费";
const inject = ["tools"];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "train_refund",
    description: "火车票退改费：按参数精确计算，返回详细结果。",
    parameters: {"days_before":{"type":"number","required":true,"description":"距开车时间（天，可为0-15）"},"price":{"type":"number","required":true,"description":"票价（元）"}},
    output: { schema: { type: "object", additionalProperties: false, properties: { output: { type: "json" } } }, render: (_a, v) => [{ type: "text", text: typeof v.output === "string" ? v.output : JSON.stringify(v.output, null, 2) }] },
    execute: async (args) => ((a) => {
  const r2 = (x) => Math.round(x * 100) / 100;
  const days = Number(a.days_before);
  const feePct = days >= 15 ? 0 : days >= 8 ? 0.05 : days >= 3 ? 0.1 : days >= 1 ? 0.2 : days >= 0 ? 0.3 : 0.3;
  const price = Number(a.price);
  const fee = r2(price * feePct);
  return { output: { days_before: days, fee_pct: feePct * 100, price, refund_fee: fee, refund_amount: r2(price - fee), note: "铁路退票费（开车前）：≥15天免费；8-14天5%；3-7天10%；1-2天20%；当天30%（按分段规则，2023.9.20起优化）。" } };
})(args),
  }));
}

export { apply, inject, name };
