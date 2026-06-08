import { Globe, Key, Loader2, RefreshCw, Settings } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface SettingsModalProps {
  open: boolean;
  apiEndpoint: string;
  apiKey: string;
  selectedModel: string;
  modelList: string[];
  isFetchingModels: boolean;
  onClose: () => void;
  onApiEndpointChange: (value: string) => void;
  onApiKeyChange: (value: string) => void;
  onSelectedModelChange: (value: string) => void;
  onClearApiKey: () => void;
  onFetchModels: () => void;
}

export function SettingsModal({
  open,
  apiEndpoint,
  apiKey,
  selectedModel,
  modelList,
  isFetchingModels,
  onClose,
  onApiEndpointChange,
  onApiKeyChange,
  onSelectedModelChange,
  onClearApiKey,
  onFetchModels
}: SettingsModalProps) {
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
            transition={{ type: "spring", duration: 0.35, bounce: 0.25 }}
            className="relative z-60 flex max-h-[calc(100vh-2rem)] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[#ddb892] bg-[#faf8f5] text-stone-800 shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[#4a3525] p-5 text-[#faf0e6]">
              <div className="flex items-center space-x-2.5">
                <div className="rounded-xl bg-white/10 p-2 text-amber-300">
                  <Settings className="h-5 w-5 animate-spin" style={{ animationDuration: "6s" }} />
                </div>
                <h3 className="text-base font-extrabold tracking-tight">api配置</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1 text-stone-300 transition hover:bg-white/10 hover:text-white"
                title="关闭"
              >
                <span className="font-sans text-xl font-bold">&times;</span>
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-6">
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-bold text-stone-600">
                  <Globe className="h-3.5 w-3.5 text-[#7f5539]" />
                  <span>API 端点 (Base URL)</span>
                </label>
                <input
                  type="url"
                  value={apiEndpoint}
                  onChange={(e) => onApiEndpointChange(e.target.value)}
                  placeholder="https://api.openai.com/v1"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 font-mono text-xs tracking-wide outline-none placeholder:text-stone-300 focus:border-transparent focus:ring-2 focus:ring-[#7f4f24] sm:text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-stone-600">
                    <Key className="h-3.5 w-3.5 text-[#7f5539]" />
                    <span>API 密钥 (Auth Token)</span>
                  </label>
                  {apiKey && (
                    <button
                      type="button"
                      onClick={onClearApiKey}
                      className="text-[10px] font-semibold text-red-500 hover:underline"
                    >
                      清空密钥
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => onApiKeyChange(e.target.value)}
                  placeholder={apiKey ? "••••••••••••••••••••" : "sk-..."}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2.5 font-mono text-xs outline-none placeholder:text-stone-300 focus:border-transparent focus:ring-2 focus:ring-[#7f4f24] sm:text-sm"
                />
              </div>

              <div className="space-y-1.5 border-t border-[#e6ccb2]/20 pt-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-stone-600">
                    <Settings className="h-3.5 w-3.5 text-[#7f5539]" />
                    <span>当前选择模型 (Model ID)</span>
                  </label>
                  <button
                    type="button"
                    disabled={isFetchingModels}
                    onClick={onFetchModels}
                    className="flex w-fit items-center gap-1 self-start rounded-lg border border-[#e6ccb2]/40 bg-[#ede0d4]/50 px-3 py-1.5 text-xs font-bold text-[#7f5539] transition duration-200 disabled:opacity-40"
                  >
                    {isFetchingModels ? (
                      <Loader2 className="h-3 w-3 animate-spin text-[#7f5539]" />
                    ) : (
                      <RefreshCw className="h-3 w-3 text-[#7f5539]" />
                    )}
                    <span>拉取端点模型</span>
                  </button>
                </div>

                <select
                  value={selectedModel}
                  onChange={(e) => onSelectedModelChange(e.target.value)}
                  className="w-full cursor-pointer rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 font-mono text-xs font-bold text-stone-800 outline-none focus:border-transparent focus:ring-2 focus:ring-[#7f5539] sm:text-sm md:max-w-[42rem]"
                >
                  {modelList.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-[#e6ccb2]/30 bg-[#ede0d4]/30 px-6 py-4 shadow-[0_-10px_24px_rgba(74,53,37,0.04)]">
              <button
                type="button"
                onClick={onClose}
                className="ml-auto rounded-xl bg-[#4a3525] px-4 py-2 text-xs font-bold text-[#faf0e6] shadow-xs transition hover:bg-[#3c2a21]"
              >
                确定并保存
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
