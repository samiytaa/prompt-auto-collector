import { useState, type FormEvent } from "react";
import { PenSquare, Plus, Save, Tag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { TAG_COLOR_PALETTE } from "../../constants";
import { buildTagStyle, getDefaultTagColor, getTagColor, normalizeCategories } from "../../lib/promptManager";
import type { PromptItem, TagConfig } from "../../types";

interface EditPromptModalProps {
  prompt: PromptItem | null;
  allTags: TagConfig[];
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
  onChange: (prompt: PromptItem) => void;
  onUpsertTagConfig: (name: string, color: string) => void;
}

export function EditPromptModal({
  prompt,
  allTags,
  onClose,
  onSubmit,
  onChange,
  onUpsertTagConfig
}: EditPromptModalProps) {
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
            className="relative z-60 flex max-h-[calc(100vh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[#ddb892] bg-[#faf8f5] text-stone-800 shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[#4a3525] p-5 text-[#faf0e6]">
              <div className="flex items-center space-x-2">
                <div className="rounded-xl bg-white/10 p-2 text-amber-300">
                  <PenSquare className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold tracking-tight sm:text-base">修改卡片属性属性</h3>
                  <p className="text-[10px] font-normal text-amber-100/60">
                    您可以即时同步并归纳修改原库中的信息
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
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-600">提示词标题名称 *</label>
                  <input
                    type="text"
                    required
                    value={prompt.name}
                    onChange={(e) => onChange({ ...prompt, name: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs font-extrabold outline-none focus:ring-2 focus:ring-[#7f4f24] sm:text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-600">应用场景场景类别描述 *</label>
                  <input
                    type="text"
                    required
                    value={prompt.scene}
                    onChange={(e) => onChange({ ...prompt, scene: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs outline-none focus:ring-2 focus:ring-[#7f4f24] sm:text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-600">提示词内容核心正文 *</label>
                  <textarea
                    rows={6}
                    required
                    value={prompt.rawPrompt}
                    onChange={(e) => onChange({ ...prompt, rawPrompt: e.target.value })}
                    className="w-full resize-y rounded-xl border border-stone-200 px-3.5 py-2.5 font-mono text-xs leading-relaxed outline-none focus:ring-2 focus:ring-[#7f4f24] sm:text-sm"
                  />
                </div>

                <div className="space-y-3 rounded-2xl border border-[#e6ccb2]/50 bg-white/60 p-3">
                  <div className="flex justify-between">
                    <label className="text-xs font-bold text-stone-600">手动分类</label>
                    <span className="font-mono text-[10px] font-semibold text-stone-400">
                      当前: {prompt.tags.length} 个
                    </span>
                  </div>

                  <div className="flex min-h-9 flex-wrap gap-1.5">
                    {prompt.tags.length === 0 ? (
                      <span className="rounded-xl border border-dashed border-stone-200 px-3 py-2 text-[11px] font-semibold text-stone-400">
                        暂无分类，可从下方选择或创建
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
                              title={`从当前卡片移除 ${tag}`}
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </span>
                        );
                      })
                    )}
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-stone-400">已有分类</p>
                    <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto pr-1">
                      {allTags.length === 0 ? (
                        <span className="text-[11px] text-stone-400">还没有可选分类</span>
                      ) : (
                        allTags.map((tag) => {
                          const selected = prompt.tags.includes(tag.name);
                          return (
                            <span
                              key={tag.name}
                              className="inline-flex items-center overflow-hidden rounded-xl border text-[11px] font-bold"
                              style={buildTagStyle(tag.color)}
                            >
                              <button
                                type="button"
                                disabled={selected}
                                onClick={() => addTagToPrompt(tag.name, tag.color)}
                                className="px-2.5 py-1 disabled:cursor-not-allowed disabled:opacity-45"
                              >
                                {selected ? "已添加" : tag.name}
                              </button>
                              <input
                                type="color"
                                value={tag.color}
                                onChange={(e) => onUpsertTagConfig(tag.name, e.target.value)}
                                className="h-6 w-7 cursor-pointer border-l border-white/50 bg-transparent p-0.5"
                                title={`设置 ${tag.name} 颜色`}
                              />
                            </span>
                          );
                        })
                      )}
                    </div>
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
              </div>

              <div className="flex shrink-0 justify-end space-x-2 border-t border-[#ede0d4]/40 bg-[#faf8f5] px-6 py-4 shadow-[0_-10px_24px_rgba(74,53,37,0.04)]">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-bold text-stone-600 transition hover:bg-stone-50"
                >
                  放弃更改
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4a3525] px-5 py-2 text-xs font-bold text-[#faf0e6] shadow-xs transition hover:bg-[#3c2a21]"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>确认并保存</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
