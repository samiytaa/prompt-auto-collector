import type { FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface CreatePromptModalProps {
  open: boolean;
  newPromptName: string;
  newPromptScene: string;
  newPromptText: string;
  newPromptTags: string;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
  onNameChange: (value: string) => void;
  onSceneChange: (value: string) => void;
  onTextChange: (value: string) => void;
  onTagsChange: (value: string) => void;
}

export function CreatePromptModal(props: CreatePromptModalProps) {
  const {
    open,
    newPromptName,
    newPromptScene,
    newPromptText,
    newPromptTags,
    onClose,
    onSubmit,
    onNameChange,
    onSceneChange,
    onTextChange,
    onTagsChange
  } = props;

  return (
    <AnimatePresence>
      {open && (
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
            transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
            className="relative z-60 flex max-h-[calc(100vh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[#ddb892] bg-[#faf8f5] text-stone-800 shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[#4a3525] p-5 text-[#faf0e6]">
              <div className="flex items-center space-x-2">
                <div className="rounded-xl bg-white/10 p-2 text-amber-300">
                  <Plus className="h-5 w-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold tracking-tight sm:text-base">直接创建新提示卡</h3>
                  <p className="text-[10px] font-normal text-amber-100/60">
                    在提示词库中直接新建，并可自动补全分类信息
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-stone-300 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-600">卡片名称 / 标题 (如: 销售软文专家)</label>
                  <input
                    type="text"
                    value={newPromptName}
                    onChange={(e) => onNameChange(e.target.value)}
                    placeholder="留空则由 AI 算法在入库时自动提炼简短名称..."
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-[#7f4f24] sm:text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-600">特定场景 / 说明 (如: 自媒体引流、代码审查)</label>
                  <input
                    type="text"
                    value={newPromptScene}
                    onChange={(e) => onSceneChange(e.target.value)}
                    placeholder="留空则由 AI 或本地规则帮你整理一句适用场景..."
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-[#7f4f24] sm:text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-600">
                    提示词内容主体 (支持填充参数如: [角色] 或 (主题) 或 {"{{关键字}}"} ) *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={newPromptText}
                    onChange={(e) => onTextChange(e.target.value)}
                    placeholder="请输入提示词具体文本。可在此插入中英文括号（例如：编写一个关于[具体语言]的[具体主题]程序），保存后将自动建立可变参数一键插值组件功能！"
                    className="w-full resize-none rounded-xl border border-stone-200 px-3.5 py-2.5 text-xs outline-none placeholder:text-stone-300 focus:ring-2 focus:ring-[#7f4f24] sm:text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-600">手动分类 (逗号或空格分隔)</label>
                  <input
                    type="text"
                    value={newPromptTags}
                    onChange={(e) => onTagsChange(e.target.value)}
                    placeholder="可留空，之后在编辑弹窗中选择或创建分类..."
                    className="w-full rounded-xl border border-stone-200 px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-[#7f4f24] sm:text-sm"
                  />
                </div>
              </div>

              <div className="flex shrink-0 justify-end space-x-2 border-t border-[#ede0d4]/40 bg-[#faf8f5] px-6 py-4 shadow-[0_-10px_24px_rgba(74,53,37,0.04)]">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-bold text-stone-600 transition hover:bg-stone-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#4a3525] px-5 py-2 text-xs font-bold text-[#faf0e6] shadow-xs transition hover:bg-[#3c2a21]"
                >
                  创建卡片
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
