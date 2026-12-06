"use client";

import { useMemo, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { EmptyState, PageHeader } from "@/components/ui";
import { HELP_SECTIONS, searchHelpSections } from "@/lib/help-docs";

function highlight(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={`${part}-${i}`} className="help-mark">
        {part}
      </mark>
    ) : (
      <span key={`${part}-${i}`}>{part}</span>
    )
  );
}

export default function HelpPage() {
  const [query, setQuery] = useState("");
  const sections = useMemo(() => searchHelpSections(query), [query]);

  return (
    <main className="app-shell">
      <AppNav />
      <PageHeader
        title="说明文档"
        subtitle="使用说明、备份删除、忘记密码等；可搜索关键词快速定位"
      />

      <div className="field mb-4">
        <label htmlFor="help-search">搜索文档</label>
        <input
          id="help-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="例如：备份、忘记密码、Excel、清除"
          autoFocus
        />
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {HELP_SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="btn btn-ghost">
            {s.title}
          </a>
        ))}
      </div>

      {sections.length === 0 ? (
        <EmptyState text="没有匹配的说明，换个关键词试试" />
      ) : (
        <div className="grid gap-3">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="card p-5">
              <h2 className="mt-0 mb-3 text-lg">{highlight(section.title, query)}</h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="muted mt-0 mb-3 text-sm leading-6">
                  {highlight(p, query)}
                </p>
              ))}
              {section.bullets?.length ? (
                <ul className="mb-0 mt-2 list-disc space-y-2 pl-5 text-sm leading-6">
                  {section.bullets.map((b) => (
                    <li key={b}>{highlight(b, query)}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
