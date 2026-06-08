import { Check, Sparkles, Tag } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { PromptItem } from "../../types";
import { extractPlaceholders } from "../../utils";

interface FillPromptModalProps {
  prompt: PromptItem | null;
  variableValues: Record<string, string>;
  compiledPrompt: string;
  onClose: () => void;
  onVariableChange: (placeholder: string, value: string) => void;
  onCopyCompiled: () => void;
}

export function FillPromptModal({
  prompt,
  variableValues,
  compiledPrompt,
  onClose,
  onVariableChange,
  onCopyCompiled
}: FillPromptModalProps) {
  const placeholders = prompt ? extractPlaceholders(prompt.rawPrompt) : [];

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
            transition={{ type: "spring", duration: 0.38, bounce: 0.15 }}
            className="relative z-60 flex h-112 max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#ddb892] bg-[#faf8f5] text-stone-800 shadow-2xl md:h-auto md:flex-row"
          >
            <div className="flex-1 space-y-4 overflow-y-auto border-b border-stone-100 p-5 sm:p-6 md:border-b-0 md:border-r">
              <div className="flex items-center space-x-2 border-b border-stone-100 pb-2">
                <div className="rounded-lg bg-amber-50 p-1.5 text-amber-700">
                  <Sparkles className="h-4 w-4 animate-spin" style={{ animationDuration: "8s" }} />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-[#3c2a21] sm:text-sm">变量填充面板</h3>
                  <p className="text-[10px] font-normal text-stone-400">
                    请输入以下关键填参变量以生成最终执行命令
                  </p>
                </div>
              </div>

              <div className="space-y-4 pt-1.5">
                {placeholders.map((placeholder) => (
                  <div key={placeholder} className="space-y-1">
                    <label className="flex items-center gap-1 text-[11px] font-bold text-[#7f5539]">
                      <Tag className="h-2.5 w-2.5 text-[#b07d62]" />
                      <span>填充 {placeholder}</span>
                    </label>
                    <input
                      type="text"
                      value={variableValues[placeholder] || ""}
                      onChange={(e) => onVariableChange(placeholder, e.target.value)}
                      placeholder="请输入替换内容..."
                      className="w-full rounded-xl border border-[#e6ccb2]/30 bg-white px-3.5 py-2.5 text-xs font-medium outline-none focus:border-transparent focus:ring-2 focus:ring-[#7f4f24] sm:text-sm"
                    />
                  </div>
                ))}
              </div>

              <p className="rounded-lg border border-[#e6ccb2]/20 bg-amber-50/50 p-2.5 text-[9.5px] leading-relaxed text-[#7f5539]">
                系统会识别提示词中的占位符，并把您填写的变量实时替换到最终提示词中。
              </p>
            </div>

            <div className="flex min-h-0 w-full flex-col bg-[#fcfaf4] md:w-[280px] lg:w-[320px]">
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-5 sm:p-6">
                <div className="flex items-center justify-between text-stone-400">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7f5539]">命令合成实时预览</span>
                  <span className="rounded-full bg-[#ede0d4] px-2 py-0.5 font-mono text-[9px] text-[#7f5539]">
                    已填充: {Object.values(variableValues).filter(Boolean).length}/{placeholders.length}
                  </span>
                </div>

                <div className="h-40 max-h-[220px] flex-grow overflow-y-auto whitespace-pre-wrap rounded-2xl border border-[#e6ccb2]/35 bg-white p-3.5 font-mono text-[11px] leading-relaxed text-stone-700 select-all md:h-auto md:max-h-[300px]">
                  {compiledPrompt}
                </div>
              </div>

              <div className="flex shrink-0 flex-col gap-2 border-t border-[#e6ccb2]/30 bg-[#fcfaf4] p-5 shadow-[0_-10px_24px_rgba(74,53,37,0.04)] sm:p-6">
                <button
                  type="button"
                  onClick={onCopyCompiled}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#4a3525] py-3 text-xs font-bold text-white shadow-md shadow-[#4a3525]/10 transition duration-150"
                >
                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span>合成并复制去执行</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full rounded-xl bg-stone-100 py-2 text-[11px] font-bold text-stone-500 transition hover:bg-stone-150 hover:text-stone-850"
                >
                  返回提示词库
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
