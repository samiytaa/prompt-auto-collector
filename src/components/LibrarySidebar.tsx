import { Filter, Plus, X } from "lucide-react";
import type { FormEvent, MouseEvent } from "react";
import type { PromptItem, TagConfig } from "../types";
import { buildTagStyle } from "../lib/promptManager";

interface LibrarySidebarProps {
  prompts: PromptItem[];
  allTags: TagConfig[];
  activeTag: string;
  newTagName: string;
  onNewTagNameChange: (value: string) => void;
  onResetFilters: () => void;
  onAddTagGroup: (e: FormEvent) => void;
  onSelectAllTags: () => void;
  onSelectTag: (tag: string) => void;
  onDeleteTagGroup: (tag: string, e: MouseEvent) => void;
  onExport: () => void;
  onResetSamples: () => void;
}

export function LibrarySidebar({
  prompts,
  allTags,
  activeTag,
  newTagName,
  onNewTagNameChange,
  onResetFilters,
  onAddTagGroup,
  onSelectAllTags,
  onSelectTag,
  onDeleteTagGroup,
  onExport,
  onResetSamples
}: LibrarySidebarProps) {
  return (
    <aside className="lg:order-2 lg:col-span-4">
      <div className="space-y-4 rounded-2xl border border-[#e6ccb2] bg-[#fbfbf9] p-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="mr-auto flex min-w-0 items-center space-x-2">
            <Filter className="h-4 w-4 text-[#7f5539]" />
            <h4 className="text-sm font-bold text-stone-800">分类</h4>
          </div>
          <button
            onClick={onExport}
            className="rounded-xl border border-[#ddb892]/60 bg-white px-3 py-2 text-xs font-bold text-[#7f5539] transition duration-200 hover:bg-stone-50"
          >
            导出 JSON
          </button>
          <button
            onClick={onResetSamples}
            className="rounded-xl bg-[#7f5539] px-3 py-2 text-xs font-bold text-white transition duration-200 hover:bg-[#6f482f]"
          >
            恢复预设
          </button>
          <button
            onClick={onResetFilters}
            className="shrink-0 text-[11px] font-bold text-[#7f5539] transition hover:opacity-70"
          >
            清空筛选
          </button>
        </div>

        <form onSubmit={onAddTagGroup} className="flex items-center gap-2">
          <input
            type="text"
            value={newTagName}
            onChange={(e) => onNewTagNameChange(e.target.value)}
            placeholder="新增分类"
            className="min-w-0 flex-1 rounded-xl border border-[#e6ccb2] bg-white px-3 py-2 text-xs text-[#3c2a21] outline-none placeholder:text-stone-400 focus:ring-2 focus:ring-[#ddb892]/60"
          />
          <button
            type="submit"
            title="新增分类"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4a3525] text-[#faf0e6] transition-colors hover:bg-[#3c2a21]"
          >
            <Plus className="h-4 w-4" />
          </button>
        </form>

        <div className="flex max-h-[220px] flex-wrap gap-1.5 overflow-y-auto pr-1">
          <button
            onClick={onSelectAllTags}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all duration-200 ${activeTag === ""
              ? "bg-[#4a3525] text-[#faf0e6] shadow-xs"
              : "bg-[#f5ebe0] text-[#5c4033] hover:bg-[#ede0d4]"
              }`}
          >
            全部 {prompts.length}
          </button>
          {allTags.map((tag) => {
            const tagCount = prompts.filter((p) => p.tags.includes(tag.name)).length;
            const isActive = activeTag === tag.name;
            const inactiveStyle = buildTagStyle(tag.color);

            return (
              <div
                key={tag.name}
                className={`inline-flex items-center overflow-hidden rounded-xl border text-xs font-semibold transition-all duration-200 ${isActive
                  ? "border-[#4a3525] bg-[#4a3525] text-[#faf0e6] shadow-xs"
                  : "hover:brightness-95"
                  }`}
                style={isActive ? undefined : inactiveStyle}
              >
                <button
                  type="button"
                  onClick={() => onSelectTag(tag.name)}
                  className="inline-flex cursor-pointer items-center gap-1 px-3 py-1.5"
                >
                  <span>{tag.name}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[9px] ${isActive ? "bg-[#3c2a21] text-amber-200" : "bg-white/70"
                      }`}
                  >
                    {tagCount}
                  </span>
                </button>
                <button
                  type="button"
                  title={`删除分类 ${tag.name}`}
                  onClick={(e) => onDeleteTagGroup(tag.name, e)}
                  className={`self-stretch px-2 transition-colors ${isActive
                    ? "text-[#faf0e6] hover:bg-[#3c2a21]"
                    : "hover:bg-white/40"
                    }`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
