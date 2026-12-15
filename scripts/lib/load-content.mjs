import { readFileSync } from "node:fs";

import ts from "typescript";

const root = new URL("../../", import.meta.url);

/** Nạp một file .ts chỉ chứa dữ liệu (mọi import trong đó đều là `import type`). */
export async function loadData(path) {
  const js = ts.transpileModule(readFileSync(new URL(path, root), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return { ...(await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`)) };
}

/** Nội dung gốc, chưa đắp phần khách sửa. */
export const loadContent = () => loadData("content/client.ts");
export const loadEditable = async () => (await loadData("content/editable.ts")).editable;
