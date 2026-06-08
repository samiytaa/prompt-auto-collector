import {
  Calendar,
  Check,
  Compass,
  Copy,
  FileText,
  Flame,
  Layers2,
  LayoutGrid,
  List,
  PenSquare,
  Pin,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Undo
} from "lucide-react";
import { motion } from "motion/react";
import React from "react";
import { SORT_OPTION_META } from "../constants";
import type { PromptItem, TagConfig } from "../types";
import { buildEntryStyle, buildTagStyle, getTagColor, withAlpha } from "../lib/promptManager";
import { extractPlaceholders } from "../utils";
import { LibrarySidebar } from "./LibrarySidebar";

interface LibraryWorkspaceProps {
  prompts: PromptItem[];
  allTags: TagConfig[];
  activeTag: string;
  newTagName: string;
  searchText: string;
  sortOrder: "newest" | "oldest" | "name" | "hot";
  viewMode: "grid" | "list";
  isBatchMode: boolean;
  selectedCount: number;
  processedList: PromptItem[];
  selectedIds: Record<string, boolean>;
  recommendedIds: Record<string, number>;
  copiedId: string | null;
  onNewTagNameChange: (value: string) => void;
  onResetFilters: () => void;
  onAddTagGroup: (e: React.FormEvent) => void;
  onSelectAllTags: () => void;
  onSelectTag: (tag: string) => void;
  onDeleteTagGroup: (tag: string, e: React.MouseEvent) => void;
  onExport: () => void;
  onResetSamples: () => void;
  onSearchTextChange: (value: string) => void;
  onClearSearch: () => void;
  onSortOrderChange: (value: "newest" | "oldest" | "name" | "hot") => void;
  onSetViewMode: (mode: "grid" | "list") => void;
  onOpenCreateModal: () => void;
  onToggleBatchMode: () => void;
  onSelectAllProcessed: () => void;
  onClearSelected: () => void;
  onBatchDelete: () => void;
  onToggleItemSelected: (id: string) => void;
  onPromptCardClick: (item: PromptItem) => void;
  onTogglePin: (id: string, e?: React.MouseEvent) => void;
  onTagChipClick: (tag: string, e: React.MouseEvent) => void;
  onOpenFillPrompt: (item: PromptItem, placeholders: string[]) => void;
  onCopyText: (text: string, title: string, id?: string) => void;
  onOpenEditPrompt: (item: PromptItem, notify?: boolean) => void;
  onReusePrompt: (item: PromptItem) => void;
  onDeletePrompt: (item: PromptItem) => void;
}

export function LibraryWorkspace({
  prompts,
  allTags,
  activeTag,
  newTagName,
  searchText,
  sortOrder,
  viewMode,
  isBatchMode,
  selectedCount,
  processedList,
  selectedIds,
  recommendedIds,
  copiedId,
  onNewTagNameChange,
  onResetFilters,
  onAddTagGroup,
  onSelectAllTags,
  onSelectTag,
  onDeleteTagGroup,
  onExport,
  onResetSamples,
  onSearchTextChange,
  onClearSearch,
  onSortOrderChange,
  onSetViewMode,
  onOpenCreateModal,
  onToggleBatchMode,
  onSelectAllProcessed,
  onClearSelected,
  onBatchDelete,
  onToggleItemSelected,
  onPromptCardClick,
  onTogglePin,
  onTagChipClick,
  onOpenFillPrompt,
  onCopyText,
  onOpenEditPrompt,
  onReusePrompt,
  onDeletePrompt
}: LibraryWorkspaceProps) {
  return (
    <motion.div
      key="library-tab-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.18 }}
    >
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <LibrarySidebar
          prompts={prompts}
          allTags={allTags}
          activeTag={activeTag}
          newTagName={newTagName}
          onNewTagNameChange={onNewTagNameChange}
          onResetFilters={onResetFilters}
          onAddTagGroup={onAddTagGroup}
          onSelectAllTags={onSelectAllTags}
          onSelectTag={onSelectTag}
          onDeleteTagGroup={onDeleteTagGroup}
          onExport={onExport}
          onResetSamples={onResetSamples}
        />

        <main className="space-y-5 lg:order-1 lg:col-span-8">
          <div className="space-y-3 rounded-2xl border border-[#e6ccb2]/30 bg-white p-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[280px] flex-1">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-stone-400">
                  <Search className="h-4 w-4 text-stone-400" />
                </span>
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => onSearchTextChange(e.target.value)}
                  placeholder="搜索标题、场景、角色或提示词"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/20 py-2.5 pl-10 pr-12 text-xs outline-none transition-all duration-300 placeholder:text-stone-400 focus:border-transparent focus:ring-2 focus:ring-[#7f5539] sm:text-sm"
                />
                {searchText && (
                  <button
                    onClick={onClearSearch}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-xs text-stone-400 hover:text-stone-800"
                  >
                    清除
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  {React.createElement(SORT_OPTION_META[sortOrder].icon, {
                    className:
                      "pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7f5539]"
                  })}
                  <select
                    value={sortOrder}
                    onChange={(e) =>
                      onSortOrderChange(e.target.value as "newest" | "oldest" | "name" | "hot")
                    }
                    className="cursor-pointer rounded-xl border border-stone-200 bg-white py-2.5 pl-8 pr-3 text-xs font-bold text-stone-700 outline-none focus:border-transparent focus:ring-2 focus:ring-[#7f5539]"
                  >
                    <option value="newest">最新收录优先</option>
                    <option value="hot">高频常用优先</option>
                    <option value="name">标题首字排序</option>
                    <option value="oldest">最早时间优先</option>
                  </select>
                </div>

                <div className="flex items-center rounded-xl border border-stone-200/40 bg-[#f5ebe0]/40 p-1">
                  <button
                    type="button"
                    onClick={() => onSetViewMode("grid")}
                    className={`rounded-lg p-1.5 transition-all ${
                      viewMode === "grid"
                        ? "bg-white text-[#7f5539] shadow-xs"
                        : "text-stone-400 hover:text-[#7f5539]"
                    }`}
                    title="网格经典展示"
                  >
                    <LayoutGrid className="h-3.5 w-3.5 stroke-[2.5]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetViewMode("list")}
                    className={`rounded-lg p-1.5 transition-all ${
                      viewMode === "list"
                        ? "bg-white text-[#7f5539] shadow-xs"
                        : "text-stone-400 hover:text-[#7f5539]"
                    }`}
                    title="高敏捷指令行"
                  >
                    <List className="h-3.5 w-3.5 stroke-[2.5]" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onOpenCreateModal}
                  className="flex items-center gap-1 whitespace-nowrap rounded-xl bg-[#7f5539] px-3.5 py-2.5 text-xs font-bold text-white shadow-xs transition duration-150 hover:bg-[#6f482f] active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span>新建卡片</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6ccb2]/50 bg-[#fcfaf7] px-3.5 py-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="mr-auto flex min-w-0 items-center gap-2.5">
                  <div className="rounded-xl bg-[#f5ebe0] p-2 text-[#a66a38]">
                    <Layers2 className="h-4 w-4" />
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-stone-800">批量管理</h4>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        isBatchMode
                          ? "bg-[#7f5539] text-[#faf0e6]"
                          : "bg-[#f5ebe0] text-[#a66a38]"
                      }`}
                    >
                      {isBatchMode ? "运行中" : "待命"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[#e6ccb2]/60 bg-white px-2.5 py-1 text-[10px] font-semibold text-[#7f5539]">
                    已选 {selectedCount}
                  </span>
                  <span className="rounded-full border border-[#e6ccb2]/60 bg-white px-2.5 py-1 text-[10px] font-semibold text-[#7f5539]">
                    列表 {processedList.length}
                  </span>
                  <button
                    type="button"
                    onClick={onToggleBatchMode}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition duration-200 ${
                      isBatchMode
                        ? "bg-[#7f5539] text-[#faf0e6] shadow-sm hover:bg-[#6f482f]"
                        : "bg-[#f5ebe0] text-[#5c4033] hover:bg-[#ede0d4]"
                    }`}
                  >
                    <Layers2 className="h-3.5 w-3.5" />
                    <span>{isBatchMode ? "退出" : "开启批量"}</span>
                  </button>
                  {isBatchMode && (
                    <>
                      <button
                        type="button"
                        onClick={onSelectAllProcessed}
                        className="rounded-lg border border-[#ddb892]/50 px-3 py-1.5 text-[11px] font-bold text-[#7f5539] transition duration-200 hover:bg-white"
                      >
                        全选
                      </button>
                      <button
                        type="button"
                        onClick={onClearSelected}
                        className="rounded-lg border border-[#ddb892]/30 px-3 py-1.5 text-[11px] font-semibold text-stone-500 transition duration-200 hover:bg-white"
                      >
                        清空
                      </button>
                      <button
                        type="button"
                        disabled={selectedCount === 0}
                        onClick={onBatchDelete}
                        className="animate-slide-up ml-auto flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-red-600 px-3.5 py-2 font-mono text-xs font-bold text-stone-100 shadow-xs transition duration-200 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>删除 ({selectedCount})</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {processedList.length === 0 ? (
              <div className="rounded-3xl border-2 border-dashed border-[#e6ccb2] bg-white p-12 text-center text-stone-500">
                <FileText className="mx-auto mb-3 h-10 w-10 text-stone-300" />
                <p className="mb-1 text-sm font-bold text-[#3c2a21]">未过滤出契合的提示词</p>
                <p className="mx-auto max-w-sm text-xs leading-relaxed text-stone-400">
                  可以尝试更改左侧分类筛选、清除搜索字，或直接点击上方“新建卡片”补充提示词。
                </p>
                <button
                  onClick={onResetFilters}
                  className="mt-4 rounded-xl bg-[#7f5539] px-4 py-2 text-xs font-extrabold text-white transition duration-200 hover:bg-[#5c4033]"
                >
                  重置所有状态
                </button>
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {processedList.map((item) => {
                  const isRecommended = recommendedIds[item.id] !== undefined;
                  const matchScore = recommendedIds[item.id];
                  const timestampFormatted = new Date(item.createdAt).toLocaleDateString("zh-CN", {
                    month: "2-digit",
                    day: "2-digit"
                  });
                  const isSelectedInBatch = !!selectedIds[item.id];
                  const placeholders = extractPlaceholders(item.rawPrompt);
                  const primaryTag = item.tags[0];
                  const entryColor = primaryTag ? getTagColor(primaryTag, allTags) : null;
                  const accentTextColor = entryColor || "#7f5539";
                  const mutedTextColor = entryColor ? withAlpha(entryColor, "CC") : "#78716c";
                  const softTextColor = entryColor ? withAlpha(entryColor, "99") : "#a8a29e";
                  const panelStyle = entryColor
                    ? {
                        borderColor: withAlpha(entryColor, "22"),
                        backgroundColor: withAlpha(entryColor, "08"),
                        color: accentTextColor
                      }
                    : undefined;
                  const subPanelStyle = entryColor
                    ? {
                        borderColor: withAlpha(entryColor, "20"),
                        backgroundColor: withAlpha(entryColor, "10")
                      }
                    : undefined;
                  const subtleBadgeStyle = entryColor
                    ? {
                        borderColor: withAlpha(entryColor, "33"),
                        backgroundColor: withAlpha(entryColor, "14"),
                        color: accentTextColor
                      }
                    : undefined;
                  const actionButtonStyle = entryColor
                    ? {
                        borderColor: withAlpha(entryColor, "40"),
                        backgroundColor: withAlpha(entryColor, "10"),
                        color: accentTextColor
                      }
                    : undefined;

                  return (
                    <motion.article
                      key={item.id}
                      layout
                      onClick={() => {
                        if (isBatchMode) {
                          onToggleItemSelected(item.id);
                          return;
                        }
                        onPromptCardClick(item);
                      }}
                      title={isBatchMode ? "点击勾选此条目" : "单击卡片即可复制提示词"}
                      className={`group relative flex flex-col justify-between rounded-3xl border p-5 shadow-xs transition-all duration-300 sm:p-6 ${
                        isBatchMode
                          ? isSelectedInBatch
                            ? "scale-[0.98] cursor-pointer border-[#7f5539] bg-[#7f5539]/10 ring-2 ring-[#7f5539]/20 shadow-inner"
                            : "cursor-pointer border-stone-200 opacity-85 hover:border-[#ddb892] hover:opacity-100"
                          : isRecommended
                            ? "cursor-copy border-[#d4a373] bg-[#fdfaf6] shadow-md shadow-[#4a3525]/5 ring-1 ring-amber-500/30"
                            : "cursor-copy border-stone-100 hover:border-[#ddb892] hover:shadow-md"
                      }`}
                      style={!isBatchMode && entryColor ? buildEntryStyle(entryColor) : undefined}
                    >
                      {!isBatchMode && (
                        <button
                          type="button"
                          onClick={(e) => onTogglePin(item.id, e)}
                          className="absolute right-4 top-4 z-10 rounded-lg p-1.5 text-stone-300 transition-colors hover:bg-stone-100 hover:text-amber-600"
                          title={item.isPinned ? "取消置顶锁定" : "固定置顶于架首"}
                        >
                          <Pin
                            className={`h-3.5 w-3.5 ${
                              item.isPinned ? "rotate-45 fill-amber-500/30 text-amber-600" : ""
                            }`}
                          />
                        </button>
                      )}

                      {isRecommended && !isBatchMode && (
                        <div className="absolute right-14 top-0 z-1 flex -translate-y-1/2 items-center space-x-1 rounded-full bg-amber-600 px-2.5 py-0.5 text-[9px] font-bold text-[#faf0e6] shadow-md">
                          <Flame className="h-3 w-3 text-amber-100" />
                          <span>AI 推荐 {matchScore}%</span>
                        </div>
                      )}

                      {isBatchMode && (
                        <div className="absolute right-4 top-4 z-10 transition-all duration-200">
                          <div
                            className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all ${
                              isSelectedInBatch
                                ? "scale-110 border-[#7f5539] bg-[#7f5539] text-[#faf0e6] shadow-xs"
                                : "border-stone-300 bg-white text-transparent"
                            }`}
                          >
                            <Check className="h-3 w-3 stroke-[3]" />
                          </div>
                        </div>
                      )}

                      <div className="flex-grow space-y-3.5">
                        <div className="space-y-1 pr-6">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {item.isPinned && (
                              <span className="flex items-center gap-0.5 rounded-md border border-amber-500/20 bg-amber-500/10 px-1.5 py-0.2 text-[10px] font-extrabold text-amber-800 shadow-2xs">
                                <Pin className="h-2.5 w-2.5 stroke-[2.5]" />
                                <span>置顶</span>
                              </span>
                            )}
                            {!isBatchMode && copiedId === item.id && (
                              <span className="rounded-md border border-emerald-200 bg-emerald-50 px-1.5 py-0.2 text-[10px] font-bold text-emerald-700">
                                已复制
                              </span>
                            )}
                            {item.usageCount && item.usageCount > 0 ? (
                              <span className="flex items-center gap-0.5 rounded-md bg-amber-500 px-1.5 py-0.2 text-[10px] font-bold text-white shadow-2xs animate-pulse">
                                <Flame className="h-2.5 w-2.5 fill-current" />
                                <span>调用 {item.usageCount}</span>
                              </span>
                            ) : null}
                          </div>
                          <h3
                            className="text-sm font-extrabold leading-snug transition-colors sm:text-base"
                            style={{ color: accentTextColor }}
                          >
                            {item.name}
                          </h3>
                          <div
                            className="flex items-center gap-1 text-[11px] font-normal"
                            style={{ color: mutedTextColor }}
                          >
                            <Compass className="h-3 w-3 flex-shrink-0" style={{ color: mutedTextColor }} />
                            <span className="truncate">{item.scene}</span>
                          </div>
                        </div>

                        <div className="group/box relative mt-2">
                          <pre
                            className="max-h-[110px] overflow-y-auto whitespace-pre-wrap rounded-xl border p-3 text-[11px] font-mono leading-relaxed select-all"
                            style={panelStyle}
                          >
                            {item.rawPrompt}
                          </pre>
                          <div className="absolute bottom-2 right-2.5 flex items-center gap-1.5">
                            {placeholders.length > 0 && (
                              <span
                                className="flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-semibold"
                                style={subtleBadgeStyle}
                              >
                                <Sparkles className="h-2.5 w-2.5" />
                                <span>可填参组件 ({placeholders.length})</span>
                              </span>
                            )}
                            <span
                              className="rounded-full border px-2 py-0.5 text-[9px] tracking-wide"
                              style={subPanelStyle ? { ...subPanelStyle, color: softTextColor } : { color: softTextColor }}
                            >
                              {item.rawPrompt.length} 字
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1">
                          {item.tags.map((tag) => {
                            const color = getTagColor(tag, allTags);

                            return (
                            <span
                              key={tag}
                              onClick={(e) => onTagChipClick(tag, e)}
                              className={`inline-flex items-center space-x-1 rounded-lg border px-2 py-0.5 text-[10.5px] font-bold transition hover:brightness-95 ${
                                isBatchMode ? "cursor-default" : "cursor-pointer"
                              }`}
                              style={buildTagStyle(color)}
                            >
                              <Tag className="h-2.5 w-2.5 flex-shrink-0 opacity-60" />
                              <span>{tag}</span>
                            </span>
                            );
                          })}
                        </div>
                      </div>

                      <div
                        className="mt-5 flex items-center justify-between border-t pt-3.5 text-[11px]"
                        style={{ borderColor: entryColor ? withAlpha(entryColor, "22") : undefined, color: softTextColor }}
                      >
                        <span className="flex items-center gap-1 font-normal" style={{ color: softTextColor }}>
                          <Calendar className="h-3.5 w-3.5" style={{ color: softTextColor }} />
                          <span>{timestampFormatted}</span>
                        </span>

                        {isBatchMode ? (
                          <div className="flex items-center space-x-1 font-bold">
                            {isSelectedInBatch ? (
                              <span className="rounded-md bg-[#7f5539] px-2 py-0.5 text-[9px] text-[#faf0e6]">
                                已勾选
                              </span>
                            ) : (
                              <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[9px] text-stone-400">
                                未选中
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center space-x-1.5">
                            {placeholders.length > 0 ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenFillPrompt(item, placeholders);
                                }}
                                className="flex items-center gap-0.5 rounded-lg border px-2.5 py-1 text-[10px] font-extrabold transition duration-200 focus:outline-none"
                                style={actionButtonStyle}
                                title="智能填充文本字段"
                              >
                                <Sparkles
                                  className="h-3 w-3 animate-spin"
                                  style={{ animationDuration: "12s" }}
                                />
                                <span>填充变量</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onCopyText(item.rawPrompt, item.name, item.id);
                                }}
                                className="flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10px] font-extrabold transition duration-200 focus:outline-none"
                                style={actionButtonStyle}
                              >
                                <Copy className="h-3 w-3" />
                                <span>复制</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenEditPrompt(item, true);
                              }}
                              title="修改此提示词属性及正文"
                              className="rounded-lg border p-1 transition duration-150"
                              style={actionButtonStyle}
                            >
                              <PenSquare className="h-3 w-3" />
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onReusePrompt(item);
                              }}
                              title="载入智能分类匹配区二次拼接"
                              className="rounded-lg border p-1 transition duration-150"
                              style={actionButtonStyle}
                            >
                              <Undo className="h-3 w-3" />
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeletePrompt(item);
                              }}
                              title="彻底移去该卡片"
                              className="rounded-lg p-1 text-stone-300 transition duration-150 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            ) : (
              <div className="divide-y divide-stone-100 overflow-hidden rounded-2xl border border-[#e6ccb2]/30 bg-white shadow-xs">
                {processedList.map((item) => {
                  const isRecommended = recommendedIds[item.id] !== undefined;
                  const placeholders = extractPlaceholders(item.rawPrompt);
                  const isSelectedInBatch = !!selectedIds[item.id];
                  const primaryTag = item.tags[0];
                  const entryColor = primaryTag ? getTagColor(primaryTag, allTags) : null;
                  const accentTextColor = entryColor || "#7f5539";
                  const mutedTextColor = entryColor ? withAlpha(entryColor, "CC") : "#78716c";
                  const actionButtonStyle = entryColor
                    ? {
                        borderColor: withAlpha(entryColor, "40"),
                        backgroundColor: withAlpha(entryColor, "10"),
                        color: accentTextColor
                      }
                    : undefined;

                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        if (isBatchMode) {
                          onToggleItemSelected(item.id);
                          return;
                        }
                        onPromptCardClick(item);
                      }}
                      title={isBatchMode ? "点击勾选此条目" : "单击条目即可复制提示词"}
                      className={`relative flex flex-col justify-between gap-3 p-3.5 text-stone-800 transition duration-150 hover:bg-[#faf6f2]/40 sm:flex-row sm:items-center ${
                        isBatchMode && isSelectedInBatch ? "bg-[#7f5539]/5" : ""
                      }`}
                      style={{
                        ...(entryColor && !isBatchMode ? buildEntryStyle(entryColor) : {}),
                        cursor: isBatchMode ? "pointer" : "copy"
                      }}
                    >
                      <div className="flex flex-grow items-center space-x-3 truncate">
                        {isBatchMode ? (
                          <div className="flex-shrink-0">
                            <div
                              className={`flex h-4 w-4 items-center justify-center rounded border transition-all ${
                                isSelectedInBatch
                                  ? "border-[#7f5539] bg-[#7f5539] text-[#faf0e6]"
                                  : "border-stone-300 bg-white text-transparent"
                              }`}
                            >
                              <Check className="h-2.5 w-2.5 stroke-[3.5]" />
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={(e) => onTogglePin(item.id, e)}
                            className="flex-shrink-0 text-stone-300 transition-colors hover:text-amber-500"
                            title="反转置顶"
                          >
                            <Pin
                              className={`h-3.5 w-3.5 stroke-[2] ${
                                item.isPinned ? "rotate-45 fill-amber-500/20 text-amber-500" : "opacity-40"
                              }`}
                            />
                          </button>
                        )}

                        <div className="truncate pr-4">
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-bold tracking-tight sm:text-sm" style={{ color: accentTextColor }}>
                              {item.name}
                            </span>
                            {!isBatchMode && copiedId === item.id && (
                              <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[8px] font-bold text-emerald-700">
                                已复制
                              </span>
                            )}
                            {isRecommended && (
                              <span className="rounded bg-amber-600 px-1 text-[8px] font-bold text-[#faf0e6]">
                                推荐
                              </span>
                            )}
                            {item.usageCount && item.usageCount > 0 ? (
                              <span className="flex items-center gap-0.5 rounded bg-red-100 px-1 text-[8px] font-bold text-red-700">
                                <Flame className="h-2.5 w-2.5 fill-current" />
                                <span>{item.usageCount}</span>
                              </span>
                            ) : null}
                          </div>
                          <p className="truncate text-[11px]" style={{ color: mutedTextColor }}>
                            {item.scene}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-shrink-0 items-center space-x-2">
                        {placeholders.length > 0 && (
                          <span className="rounded-full bg-amber-100/50 px-2 py-0.5 text-[9px] font-bold text-[#7f5539]">
                            {placeholders.length} 变量
                          </span>
                        )}
                        <span className="hidden font-mono text-[10px] text-stone-400 md:inline">
                          {item.rawPrompt.length} 字
                        </span>
                      </div>

                      <div className="flex flex-shrink-0 items-center space-x-1.5 self-end sm:self-center">
                        {placeholders.length > 0 ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenFillPrompt(item, placeholders);
                            }}
                            className="rounded-lg border px-2.5 py-1 text-[9px] font-extrabold transition focus:outline-none"
                            style={actionButtonStyle}
                          >
                            填充变量
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onCopyText(item.rawPrompt, item.name, item.id);
                            }}
                            className="rounded-lg border px-2.5 py-1 text-[9px] font-bold transition focus:outline-none"
                            style={actionButtonStyle}
                          >
                            复制主文
                          </button>
                        )}

                        {!isBatchMode && (
                          <>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenEditPrompt(item);
                              }}
                              className="rounded-md p-1 text-stone-400 transition duration-150 hover:bg-stone-100 hover:text-stone-800"
                              title="直接编辑属性"
                            >
                              <PenSquare className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeletePrompt(item);
                              }}
                              className="rounded-md p-1 text-stone-300 transition duration-150 hover:bg-red-50 hover:text-red-600"
                              title="彻底移去卡片"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </motion.div>
  );
}
