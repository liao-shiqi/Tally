"use client";

import {
  IMPORT_FIELD_GUIDES,
  IMPORT_TEMPLATE_STYLE,
  IMPORT_USAGE_STEPS,
} from "@/lib/import-guide";

export function ImportGuide() {
  return (
    <div className="mb-4 grid gap-3">
      <section className="card p-5">
        <h2 className="mt-0 mb-3 text-lg">使用说明</h2>
        <ol className="mb-0 mt-0 list-decimal space-y-2 pl-5 text-sm leading-6">
          {IMPORT_USAGE_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="card p-5">
        <h2 className="mt-0 mb-3 text-lg">导入模板样式</h2>
        <ul className="mb-0 mt-0 list-disc space-y-2 pl-5 text-sm leading-6">
          {IMPORT_TEMPLATE_STYLE.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="import-table-wrap mt-4 overflow-auto rounded-xl border border-[var(--line)]">
          <table className="import-table">
            <thead>
              <tr>
                {IMPORT_FIELD_GUIDES.map((f) => (
                  <th key={f.name}>{f.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {IMPORT_FIELD_GUIDES.map((f) => (
                  <td key={f.name} className="muted">
                    {f.example}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="muted mb-0 mt-3 text-xs">
          上表为表头示意与示例值，实际请以下载的 Excel 模板为准。
        </p>
      </section>

      <section className="card p-5">
        <h2 className="mt-0 mb-3 text-lg">字段类型说明</h2>
        <div className="import-table-wrap overflow-auto rounded-xl border border-[var(--line)]">
          <table className="import-table">
            <thead>
              <tr>
                <th>字段</th>
                <th>是否必填</th>
                <th>类型</th>
                <th>示例</th>
                <th>填写规则</th>
              </tr>
            </thead>
            <tbody>
              {IMPORT_FIELD_GUIDES.map((f) => (
                <tr key={f.name}>
                  <td>
                    <strong>{f.name}</strong>
                  </td>
                  <td>{f.required ? "必填" : "选填"}</td>
                  <td>{f.typeLabel}</td>
                  <td>{f.example}</td>
                  <td className="msg-cell">{f.rules}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
