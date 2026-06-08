import { Compass, Eraser, Flame, Layers, Loader2, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface InputWorkspaceProps {
  unifiedInput: string;
  isAnalyzing: boolean;
  recommendResultText: string;
  onUnifiedInputChange: (value: string) => void;
  onDirectImport: () => void;
  onOptimizedImport: () => void;
  onRecommend: () => void;
  onClearInput: (message: string) => void;
  onClearRecommendation: () => void;
  onGoToLibrary: () => void;
}

export function InputWorkspace({
  unifiedInput,
  isAnalyzing,
  recommendResultText,
  onUnifiedInputChange,
  onDirectImport,
  onOptimizedImport,
  onRecommend,
  onClearInput,
  onClearRecommendation,
  onGoToLibrary
}: InputWorkspaceProps) {
  return (
    <motion.div
      key="input-tab-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.18 }}
      className="space-y-6"
    >
      <section
        id="master-input-container"
        className="space-y-4 rounded-3xl border border-[#ddb892]/60 bg-[#f5ebe0] p-5 shadow-sm md:p-6"
      >
        <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
          <div className="flex items-center space-x-2.5">
            <div className="rounded-xl bg-[#4a3525] p-2.5 text-[#faf0e6] shadow-xs">
              <Sparkles className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#3c2a21]">智能处理区</h3>
              <p className="text-xs font-normal text-stone-500">
                可直接导入原提示词，也可先优化正文再导入，导入前都会先展示分类结果供您确认。
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="rounded-lg bg-[#e6ccb2]/50 px-2.5 py-1 font-mono text-xs text-[#7f5539]">
              当前输入: {unifiedInput.length} 字符
            </span>
          </div>
        </div>

        <div className="relative">
          <textarea
            id="unified-input"
            rows={6}
            value={unifiedInput}
            onChange={(e) => onUnifiedInputChange(e.target.value)}
            placeholder="请输入您要进行分类收录的提示词原文本，或者输入您当前的具体日常任务（如：我想快速生成一篇小红书种草文案、写一段 JavaScript 程序、分析产品前景等）"
            className="w-full resize-y rounded-2xl border border-[#ddb892] bg-[#fdfbf9] p-4 pr-12 text-sm font-normal leading-relaxed tracking-wide text-[#2d1a0f] outline-none transition-all duration-300 placeholder:text-stone-400 focus:border-transparent focus:ring-2 focus:ring-[#7f5539] sm:text-base"
          />
          {unifiedInput && (
            <button
              type="button"
              onClick={() => onClearInput("输入内容已归零")}
              className="absolute right-4 top-4 rounded-lg p-1 text-stone-400 transition hover:bg-[#ede0d4] hover:text-stone-700"
              title="清空文本"
            >
              <Eraser className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-grow flex-col gap-3 lg:flex-row">
            <button
              type="button"
              onClick={onDirectImport}
              disabled={isAnalyzing}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#4a3525] px-5 py-3 text-sm font-bold text-[#faf0e6] shadow-sm transition-all duration-200 disabled:opacity-50 hover:bg-[#3c2a21]"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-amber-200" />
                  <span>处理中...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span>直接导入</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOptimizedImport}
              disabled={isAnalyzing}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#7f5539] px-5 py-3 text-sm font-bold text-[#faf0e6] shadow-sm transition-all duration-200 disabled:opacity-50 hover:bg-[#6f4518]"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-amber-200" />
                  <span>处理中...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-amber-200" />
                  <span>优化后导入</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onRecommend}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#b07d62] px-5 py-3 text-sm font-bold text-[#faf0e6] shadow-sm transition-all duration-200 hover:bg-[#9c6644]"
            >
              <Compass className="h-4 w-4" />
              <span>查找匹配最契合提示词</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onClearInput("输入板已清空")}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-[#ddb892] px-4 py-3 text-sm font-semibold text-[#7f5539] transition-all duration-200 hover:bg-[#ede0d4]"
          >
            <Eraser className="h-4 w-4" />
            <span>清空内容</span>
          </button>
        </div>

        {recommendResultText && (
          <div className="animate-fade-in space-y-2.5 rounded-2xl border border-amber-600/20 bg-[#fcfaf2] p-4 shadow-inner">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-[#7f5539]">
                <Flame className="h-4 w-4 text-amber-500" />
                <span>AI 意图挖掘比对结果</span>
              </div>
              <button
                onClick={onClearRecommendation}
                className="text-[10px] font-semibold text-stone-400 hover:text-[#7f5539]"
              >
                清除推荐
              </button>
            </div>
            <p className="rounded-xl border border-amber-100 bg-white p-3 font-mono text-xs font-mono leading-relaxed text-stone-700 whitespace-pre-line">
              {recommendResultText}
            </p>
            <div className="flex justify-end pt-1">
              <button
                onClick={onGoToLibrary}
                className="flex items-center gap-1 rounded-xl bg-[#e6ccb2]/40 px-3 py-1.5 text-xs font-extrabold text-[#7f5539] transition duration-200 hover:text-[#5c4033]"
              >
                <span>去查看置顶匹配卡片</span>
                <Layers className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>
    </motion.div>
  );
}
