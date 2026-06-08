import { Check, Layers, Settings, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { FormEvent, MouseEvent } from "react";
import { CreatePromptModal } from "./modals/CreatePromptModal";
import { EditPromptModal } from "./modals/EditPromptModal";
import { FillPromptModal } from "./modals/FillPromptModal";
import { ImportConfirmModal } from "./modals/ImportConfirmModal";
import { SettingsModal } from "./modals/SettingsModal";
import { InputWorkspace } from "./InputWorkspace";
import { LibraryWorkspace } from "./LibraryWorkspace";
import type { PromptItem, TagConfig } from "../types";

interface AppViewProps {
  prompts: PromptItem[];
  activeMainTab: "input" | "library";
  unifiedInput: string;
  recommendResultText: string;
  isAnalyzing: boolean;
  toast: { message: string; visible: boolean };
  showSettings: boolean;
  apiEndpoint: string;
  apiKey: string;
  selectedModel: string;
  modelList: string[];
  isFetchingModels: boolean;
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
  showCreateModal: boolean;
  newPromptName: string;
  newPromptScene: string;
  newPromptText: string;
  newPromptTags: string;
  fillingPrompt: PromptItem | null;
  variableValues: Record<string, string>;
  compiledPrompt: string;
  editingPrompt: PromptItem | null;
  pendingImportPrompt: PromptItem | null;
  onUpsertTagConfig: (name: string, color: string) => void;
  onSetActiveMainTab: (tab: "input" | "library") => void;
  onShowToast: (message: string) => void;
  onSetShowSettings: (value: boolean) => void;
  onApiEndpointChange: (value: string) => void;
  onApiKeyChange: (value: string) => void;
  onSelectedModelChange: (value: string) => void;
  onClearApiKey: () => void;
  onFetchModels: () => void;
  onUnifiedInputChange: (value: string) => void;
  onDirectImport: () => void;
  onOptimizedImport: () => void;
  onRecommend: () => void;
  onClearInput: (message: string) => void;
  onClearRecommendation: () => void;
  onGoToLibrary: () => void;
  onNewTagNameChange: (value: string) => void;
  onResetFilters: () => void;
  onAddTagGroup: (e: FormEvent) => void;
  onSelectAllTags: () => void;
  onSelectTag: (tag: string) => void;
  onDeleteTagGroup: (tag: string, e: MouseEvent) => void;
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
  onTogglePin: (id: string, e?: MouseEvent) => void;
  onTagChipClick: (tag: string, e: MouseEvent) => void;
  onOpenFillPrompt: (item: PromptItem, placeholders: string[]) => void;
  onCopyText: (text: string, title: string, id?: string) => void;
  onOpenEditPrompt: (item: PromptItem, notify?: boolean) => void;
  onReusePrompt: (item: PromptItem) => void;
  onDeletePrompt: (item: PromptItem) => void;
  onCloseCreateModal: () => void;
  onCreatePromptSubmit: (e: FormEvent) => void;
  onNewPromptNameChange: (value: string) => void;
  onNewPromptSceneChange: (value: string) => void;
  onNewPromptTextChange: (value: string) => void;
  onNewPromptTagsChange: (value: string) => void;
  onCloseFillPrompt: () => void;
  onVariableChange: (placeholder: string, value: string) => void;
  onCopyCompiled: () => void;
  onCloseEditPrompt: () => void;
  onEditPromptSubmit: (e: FormEvent) => void;
  onEditingPromptChange: (prompt: PromptItem) => void;
  onCloseImportConfirm: () => void;
  onImportConfirmSubmit: (e: FormEvent) => void;
  onPendingImportPromptChange: (prompt: PromptItem) => void;
  onOptimizePendingImportPrompt: () => void;
}

export function AppView(props: AppViewProps) {
  const {
    prompts,
    activeMainTab,
    unifiedInput,
    recommendResultText,
    isAnalyzing,
    toast,
    showSettings,
    apiEndpoint,
    apiKey,
    selectedModel,
    modelList,
    isFetchingModels,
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
    showCreateModal,
    newPromptName,
    newPromptScene,
    newPromptText,
    newPromptTags,
    fillingPrompt,
    variableValues,
    compiledPrompt,
    editingPrompt,
    pendingImportPrompt,
    onUpsertTagConfig,
    onSetActiveMainTab,
    onShowToast,
    onSetShowSettings,
    onApiEndpointChange,
    onApiKeyChange,
    onSelectedModelChange,
    onClearApiKey,
    onFetchModels,
    onUnifiedInputChange,
    onDirectImport,
    onOptimizedImport,
    onRecommend,
    onClearInput,
    onClearRecommendation,
    onGoToLibrary,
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
    onDeletePrompt,
    onCloseCreateModal,
    onCreatePromptSubmit,
    onNewPromptNameChange,
    onNewPromptSceneChange,
    onNewPromptTextChange,
    onNewPromptTagsChange,
    onCloseFillPrompt,
    onVariableChange,
    onCopyCompiled,
    onCloseEditPrompt,
    onEditPromptSubmit,
    onEditingPromptChange,
    onCloseImportConfirm,
    onImportConfirmSubmit,
    onPendingImportPromptChange,
    onOptimizePendingImportPrompt
  } = props;

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-800 flex flex-col font-sans selection:bg-[#4a3525] selection:text-amber-100 transition-colors duration-300">
      <nav id="top-tab-navigation" className="sticky top-0 z-50 w-full shrink-0 bg-[#fdfaf6] border-b border-[#e6ccb2]/30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2.5">
              <div className="p-2.5 bg-[#4a3525] rounded-xl text-[#ede0d4]" id="tab-nav-brand">
                <Layers className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-[#3c2a21] text-xs sm:text-sm tracking-tight hidden sm:inline">提示词自动收集分类器</span>
            </div>

            <div className="flex h-11 bg-[#ede0d4]/50 p-1 rounded-2xl border border-amber-900/10 items-center space-x-1">
              <button
                type="button"
                id="tab-btn-input"
                onClick={() => {
                  onSetActiveMainTab("input");
                  onShowToast("已切至智能操作");
                }}
                className={`flex items-center space-x-1.5 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all duration-200 cursor-pointer ${activeMainTab === "input"
                    ? "bg-[#4a3525] text-[#faf0e6] shadow-sm transform scale-[1.02]"
                    : "text-stone-500 hover:text-[#4a3525] hover:bg-white/40"
                  }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>智能操作</span>
              </button>

              <button
                type="button"
                id="tab-btn-library"
                onClick={() => {
                  onSetActiveMainTab("library");
                  onShowToast("已切至提示词库");
                }}
                className={`flex items-center space-x-1.5 px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all duration-200 cursor-pointer ${activeMainTab === "library"
                    ? "bg-[#4a3525] text-[#faf0e6] shadow-sm transform scale-[1.02]"
                    : "text-stone-500 hover:text-[#4a3525] hover:bg-white/40"
                  }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>提示词库 ({prompts.length})</span>
              </button>
            </div>

            <button
              onClick={() => {
                onSetShowSettings(true);
                onShowToast("已打开 API 智能设定面板");
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs bg-[#f5ebe0] text-[#7f5539] hover:bg-[#ede0d4] hover:text-[#5c4033] font-bold rounded-xl transition-all duration-200 cursor-pointer shadow-2xs border border-[#e6ccb2]/40 active:scale-95"
            >
              <Settings className="w-3.5 h-3.5 text-[#7f5539]" />
              <span>API 设置</span>
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {toast.visible && (
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.96 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
          >
            <div className="px-5 py-3.5 bg-[#3e2723] text-[#faf0e6] rounded-2xl shadow-xl flex items-center space-x-2.5 text-sm border border-[#2d1a0f]/50 font-medium whitespace-nowrap">
              <Check className="w-4 h-4 text-[#d4a373]" />
              <span>{toast.message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <SettingsModal
        open={showSettings}
        apiEndpoint={apiEndpoint}
        apiKey={apiKey}
        selectedModel={selectedModel}
        modelList={modelList}
        isFetchingModels={isFetchingModels}
        onClose={() => {
          onSetShowSettings(false);
          onShowToast("API 配置已保存");
        }}
        onApiEndpointChange={onApiEndpointChange}
        onApiKeyChange={onApiKeyChange}
        onSelectedModelChange={onSelectedModelChange}
        onClearApiKey={onClearApiKey}
        onFetchModels={onFetchModels}
      />

      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10 flex-grow flex flex-col space-y-8">
        <AnimatePresence mode="wait">
          {activeMainTab === "input" ? (
            <InputWorkspace
              unifiedInput={unifiedInput}
              isAnalyzing={isAnalyzing}
              recommendResultText={recommendResultText}
              onUnifiedInputChange={onUnifiedInputChange}
              onDirectImport={onDirectImport}
              onOptimizedImport={onOptimizedImport}
              onRecommend={onRecommend}
              onClearInput={onClearInput}
              onClearRecommendation={onClearRecommendation}
              onGoToLibrary={onGoToLibrary}
            />
          ) : (
            <LibraryWorkspace
              prompts={prompts}
              allTags={allTags}
              activeTag={activeTag}
              newTagName={newTagName}
              searchText={searchText}
              sortOrder={sortOrder}
              viewMode={viewMode}
              isBatchMode={isBatchMode}
              selectedCount={selectedCount}
              processedList={processedList}
              selectedIds={selectedIds}
              recommendedIds={recommendedIds}
              copiedId={copiedId}
              onNewTagNameChange={onNewTagNameChange}
              onResetFilters={onResetFilters}
              onAddTagGroup={onAddTagGroup}
              onSelectAllTags={onSelectAllTags}
              onSelectTag={onSelectTag}
              onDeleteTagGroup={onDeleteTagGroup}
              onExport={onExport}
              onResetSamples={onResetSamples}
              onSearchTextChange={onSearchTextChange}
              onClearSearch={onClearSearch}
              onSortOrderChange={onSortOrderChange}
              onSetViewMode={onSetViewMode}
              onOpenCreateModal={onOpenCreateModal}
              onToggleBatchMode={onToggleBatchMode}
              onSelectAllProcessed={onSelectAllProcessed}
              onClearSelected={onClearSelected}
              onBatchDelete={onBatchDelete}
              onToggleItemSelected={onToggleItemSelected}
              onPromptCardClick={onPromptCardClick}
              onTogglePin={onTogglePin}
              onTagChipClick={onTagChipClick}
              onOpenFillPrompt={onOpenFillPrompt}
              onCopyText={onCopyText}
              onOpenEditPrompt={onOpenEditPrompt}
              onReusePrompt={onReusePrompt}
              onDeletePrompt={onDeletePrompt}
            />
          )}
        </AnimatePresence>
      </div>

      <CreatePromptModal
        open={showCreateModal}
        newPromptName={newPromptName}
        newPromptScene={newPromptScene}
        newPromptText={newPromptText}
        newPromptTags={newPromptTags}
        onClose={onCloseCreateModal}
        onSubmit={onCreatePromptSubmit}
        onNameChange={onNewPromptNameChange}
        onSceneChange={onNewPromptSceneChange}
        onTextChange={onNewPromptTextChange}
        onTagsChange={onNewPromptTagsChange}
      />

      <FillPromptModal
        prompt={fillingPrompt}
        variableValues={variableValues}
        compiledPrompt={compiledPrompt}
        onClose={onCloseFillPrompt}
        onVariableChange={onVariableChange}
        onCopyCompiled={onCopyCompiled}
      />

      <EditPromptModal
        prompt={editingPrompt}
        allTags={allTags}
        onClose={onCloseEditPrompt}
        onSubmit={onEditPromptSubmit}
        onChange={onEditingPromptChange}
        onUpsertTagConfig={onUpsertTagConfig}
      />

      <ImportConfirmModal
        prompt={pendingImportPrompt}
        allTags={allTags}
        isOptimizing={isAnalyzing}
        onClose={onCloseImportConfirm}
        onSubmit={onImportConfirmSubmit}
        onChange={onPendingImportPromptChange}
        onUpsertTagConfig={onUpsertTagConfig}
        onOptimize={onOptimizePendingImportPrompt}
      />
    </div>
  );
}
