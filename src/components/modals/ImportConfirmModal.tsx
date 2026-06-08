import { useState, type FormEvent } from "react";
import { FilePenLine, Loader2, Plus, Save, Sparkles, Tag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { TAG_COLOR_PALETTE } from "../../constants";
import { buildTagStyle, getDefaultTagColor, getTagColor, normalizeCategories } from "../../lib/promptManager";
import type { PromptItem, TagConfig } from "../../types";

interface ImportConfirmModalProps {
  prompt: PromptItem | null;
  allTags: TagConfig[];
  isOptimizing: boolean;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
  onChange: (prompt: PromptItem) => void;
  onUpsertTagConfig: (name: string, color: string) => void;
  onOptimize: () => void;
}

export function ImportConfirmModal({
  prompt,
  allTags,
  isOptimizing,
  onClose,
  onSubmit,
  onChange,
  onUpsertTagConfig,
  onOptimize
}: ImportConfirmModalProps) {
  const [newTagName, setNewTagName] = useState("");
  const [newTagColor, setNewTagColor] = useState(TAG_COLOR_PALETTE[0]);

  const addTagToPrompt = (name: string, color?: string) => {
    if (!prompt) return;
    const tagName = name.trim();
    if (!tagName) return;

    onUpsertTagConfig(tagName, color || getTagColor(tagName, allTags));
    onChange({ ...prompt, tags: normalizeCategories([tagName]) });
  };

  const removeTagFromPrompt = (name: string) => {
    if (!prompt) return;
    onChange({ ...prompt, tags: prompt.tags.filter((tag) => tag !== name) });
  };

  const handleCreateTag = () => {
    const tagName = newTagName.trim();
    if (!tagName) return;
    addTagToPrompt(tagName, newTagColor);
    setNewTagName("");
    setNewTagColor(getDefaultTagColor(tagName, allTags.length + 1));
  };

  return (
    <AnimatePresence>
      {prompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-900/60 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", duration: 0.35, bounce: 0.2 }}
            className="relative z-60 flex max-h-[calc(100vh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#ddb892] bg-[#faf8f5] text-stone-800 shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[#4a3525] p-5 text-[#faf0e6]">
              <div className="flex items-center space-x-2">
                <div className="rounded-xl bg-white/10 p-2 text-amber-300">
                  <FilePenLine className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold tracking-tight sm:text-base">
                    确认导入内容
                  </h3>
                  <p className="text-[10px] font-normal text-amber-100/60">
                    系统已整理标题与场景，分类请按自己的分组手动选择
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1 text-stone-300 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-600">提示词标题 *</label>
                    <input
                      type="text"
                      required
                      value={prompt.name}
                      onChange={(e) => onChange({ ...prompt, name: e.target.value })}
                      className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#7f4f24] sm:text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-stone-600">适用场景 *</label>
                    <input
                      type="text"
                      required
                      value={prompt.scene}
                      onChange={(e) => onChange({ ...prompt, scene: e.target.value })}
                      className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs outline-none focus:ring-2 focus:ring-[#7f4f24] sm:text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-[#e6ccb2]/50 bg-white/60 p-3">
                  <div className="flex justify-between">
                    <label className="text-xs font-bold text-stone-600">手动分类</label>
                    <span className="font-mono text-[10px] font-semibold text-stone-400">
                      当前分类数: {prompt.tags.length}
                    </span>
                  </div>

                  <div className="flex min-h-9 flex-wrap gap-1.5">
                    {prompt.tags.length === 0 ? (
                      <span className="rounded-xl border border-dashed border-stone-200 px-3 py-2 text-[11px] font-semibold text-stone-400">
                        请选择或创建分类
                      </span>
                    ) : (
                      prompt.tags.map((tag) => {
                        const color = getTagColor(tag, allTags);
                        return (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-bold"
                            style={buildTagStyle(color)}
                          >
                            <Tag className="h-3 w-3 opacity-70" />
                            <span>{tag}</span>
                            <button
                              type="button"
                              onClick={() => removeTagFromPrompt(tag)}
                              className="rounded-full p-0.5 hover:bg-white/50"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </span>
                        );
                      })
                    )}
                  </div>

                  <div className="flex max-h-20 flex-wrap gap-1.5 overflow-y-auto pr-1">
                    {allTags.map((tag) => {
                      const selected = prompt.tags.includes(tag.name);
                      return (
                        <button
                          key={tag.name}
                          type="button"
                          disabled={selected}
                          onClick={() => addTagToPrompt(tag.name, tag.color)}
                          className="rounded-xl border px-2.5 py-1 text-[11px] font-bold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-45"
                          style={buildTagStyle(tag.color)}
                        >
                          {selected ? `已添加 ${tag.name}` : tag.name}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#ede0d4]/60 pt-2">
                    <input
                      type="text"
                      value={newTagName}
                      onChange={(e) => {
                        setNewTagName(e.target.value);
                        if (e.target.value.trim()) {
                          setNewTagColor(getDefaultTagColor(e.target.value.trim(), allTags.length));
                        }
                      }}
                      placeholder="创建新分类"
                      className="min-w-[160px] flex-1 rounded-xl border border-stone-200 px-3 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-[#7f4f24]"
                    />
                    <input
                      type="color"
                      value={newTagColor}
                      onChange={(e) => setNewTagColor(e.target.value)}
                      className="h-9 w-11 cursor-pointer rounded-xl border border-stone-200 bg-white p-1"
                      title="新分类颜色"
                    />
                    <button
                      type="button"
                      onClick={handleCreateTag}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#7f5539] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#6f482f]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      添加
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-xs font-bold text-stone-600">提示词正文 *</label>
                    <button
                      type="button"
                      onClick={onOptimize}
                      disabled={isOptimizing}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#ddb892] bg-[#f5ebe0] px-3 py-1.5 text-[11px] font-bold text-[#7f5539] transition hover:bg-[#ede0d4] disabled:opacity-50"
                    >
                      {isOptimizing ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>优化中...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                          <span>优化提示词</span>
                        </>
                      )}
                    </button>
                  </div>
                  <textarea
                    rows={12}
                    required
                    value={prompt.rawPrompt}
                    onChange={(e) => onChange({ ...prompt, rawPrompt: e.target.value })}
                    className="max-h-72 w-full resize-y rounded-xl border border-stone-200 px-3.5 py-2.5 font-mono text-xs leading-relaxed outline-none focus:ring-2 focus:ring-[#7f4f24] sm:text-sm"
                  />
                </div>
              </div>

              <div className="flex shrink-0 justify-end space-x-2 border-t border-[#ede0d4]/40 bg-[#faf8f5] px-6 py-4 shadow-[0_-10px_24px_rgba(74,53,37,0.04)]">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-bold text-stone-600 transition hover:bg-stone-50"
                >
                  暂不导入
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4a3525] px-5 py-2 text-xs font-bold text-[#faf0e6] shadow-xs transition hover:bg-[#3c2a21]"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>确认导入提示词库</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
