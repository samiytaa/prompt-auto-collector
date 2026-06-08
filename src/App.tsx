import { AppView } from "./components/AppView";
import { sanitizePromptBody } from "./lib/promptManager";
import { usePromptCollector } from "./hooks/usePromptCollector";

export default function App() {
  const collector = usePromptCollector();

  return (
    <AppView
      prompts={collector.prompts}
      activeMainTab={collector.activeMainTab}
      unifiedInput={collector.unifiedInput}
      recommendResultText={collector.recommendResultText}
      isAnalyzing={collector.isAnalyzing}
      toast={collector.toast}
      showSettings={collector.showSettings}
      apiEndpoint={collector.apiEndpoint}
      apiKey={collector.apiKey}
      selectedModel={collector.selectedModel}
      modelList={collector.modelList}
      isFetchingModels={collector.isFetchingModels}
      allTags={collector.allTags}
      activeTag={collector.activeTag}
      newTagName={collector.newTagName}
      searchText={collector.searchText}
      sortOrder={collector.sortOrder}
      viewMode={collector.viewMode}
      isBatchMode={collector.isBatchMode}
      selectedCount={collector.selectedCount}
      processedList={collector.processedList}
      selectedIds={collector.selectedIds}
      recommendedIds={collector.recommendedIds}
      copiedId={collector.copiedId}
      showCreateModal={collector.showCreateModal}
      newPromptName={collector.newPromptName}
      newPromptScene={collector.newPromptScene}
      newPromptText={collector.newPromptText}
      newPromptTags={collector.newPromptTags}
      fillingPrompt={collector.fillingPrompt}
      variableValues={collector.variableValues}
      compiledPrompt={collector.compiledPrompt}
      editingPrompt={collector.editingPrompt}
      pendingImportPrompt={collector.pendingImportPrompt}
      onSetActiveMainTab={collector.setActiveMainTab}
      onShowToast={collector.showToastMsg}
      onSetShowSettings={collector.setShowSettings}
      onApiEndpointChange={collector.setApiEndpoint}
      onApiKeyChange={collector.setApiKey}
      onSelectedModelChange={collector.setSelectedModel}
      onClearApiKey={() => {
        collector.setApiKey("");
        collector.showToastMsg("已重置本地 API 密钥存储");
      }}
      onFetchModels={collector.handleFetchModelList}
      onUnifiedInputChange={collector.setUnifiedInput}
      onDirectImport={() => void collector.handleSavePrompt()}
      onOptimizedImport={() => void collector.handleSaveOptimizedPrompt()}
      onRecommend={collector.handleRecommend}
      onClearInput={(message) => {
        collector.setUnifiedInput("");
        collector.showToastMsg(message);
      }}
      onClearRecommendation={() => {
        collector.setRecommendResultText("");
        collector.setRecommendedIds({});
        collector.showToastMsg("已收起匹配高亮");
      }}
      onGoToLibrary={() => {
        collector.setActiveMainTab("library");
        collector.showToastMsg("已跳转至提示词库，匹配内容已置顶高亮");
      }}
      onNewTagNameChange={collector.setNewTagName}
      onResetFilters={collector.handleResetFilters}
      onAddTagGroup={collector.handleAddTagGroup}
      onSelectAllTags={() => {
        collector.setActiveTag("");
        collector.setRecommendedIds({});
      }}
      onSelectTag={(tag) => {
        collector.setActiveTag(tag);
        collector.setRecommendedIds({});
      }}
      onDeleteTagGroup={collector.handleDeleteTagGroup}
      onExport={collector.handleExport}
      onResetSamples={() => {
        collector.initializeSamplePrompts();
        collector.showToastMsg("已恢复系统预设提示词模板");
      }}
      onSearchTextChange={(value) => {
        collector.setSearchText(value);
        collector.setRecommendedIds({});
      }}
      onClearSearch={() => collector.setSearchText("")}
      onSortOrderChange={collector.setSortOrder}
      onSetViewMode={(mode) => {
        collector.setViewMode(mode);
        collector.showToastMsg(mode === "grid" ? "已切至双列卡片面板" : "已切至高密度紧凑行");
      }}
      onOpenCreateModal={() => {
        collector.setShowCreateModal(true);
        collector.showToastMsg("已打开新卡片创建面板");
      }}
      onToggleBatchMode={() => {
        const newMode = !collector.isBatchMode;
        collector.setIsBatchMode(newMode);
        collector.setSelectedIds({});
        collector.showToastMsg(
          newMode ? "已开启批量管理，点击提示词卡片即可直接勾选" : "已退出批量管理模式"
        );
      }}
      onSelectAllProcessed={() => {
        const newSel: { [id: string]: boolean } = {};
        collector.processedList.forEach((item) => {
          newSel[item.id] = true;
        });
        collector.setSelectedIds(newSel);
        collector.showToastMsg(`已全选当前筛选下的 ${collector.processedList.length} 项提示词`);
      }}
      onClearSelected={() => {
        collector.setSelectedIds({});
        collector.showToastMsg("已清空当前全部勾选项");
      }}
      onBatchDelete={collector.handleBatchDelete}
      onToggleItemSelected={(id) => {
        collector.setSelectedIds((prev: { [x: string]: any; }) => ({
          ...prev,
          [id]: !prev[id]
        }));
      }}
      onPromptCardClick={collector.handlePromptCardClick}
      onTogglePin={collector.handleTogglePin}
      onTagChipClick={(tag, e) => {
        if (collector.isBatchMode) return;
        e.stopPropagation();
        collector.setActiveTag(tag);
        collector.showToastMsg(`已筛选分类：「${tag}」`);
      }}
      onOpenFillPrompt={(item, placeholders) => {
        collector.setFillingPrompt(item);
        const initialVals: { [key: string]: string } = {};
        placeholders.forEach((placeholder) => {
          initialVals[placeholder] = "";
        });
        collector.setVariableValues(initialVals);
        collector.showToastMsg(`已识别 ${placeholders.length} 个可填充变量`);
      }}
      onCopyText={collector.handleCopyText}
      onOpenEditPrompt={(item, notify) => {
        collector.setEditingPrompt({
          ...item,
          rawPrompt: sanitizePromptBody(item.rawPrompt)
        });
        if (notify) {
          collector.showToastMsg(`正在编辑「${item.name}」`);
        }
      }}
      onReusePrompt={collector.handleReuse}
      onDeletePrompt={collector.handleDelete}
      onCloseCreateModal={() => collector.setShowCreateModal(false)}
      onCreatePromptSubmit={collector.handleSaveDirectCreate}
      onNewPromptNameChange={collector.setNewPromptName}
      onNewPromptSceneChange={collector.setNewPromptScene}
      onNewPromptTextChange={collector.setNewPromptText}
      onNewPromptTagsChange={collector.setNewPromptTags}
      onCloseFillPrompt={() => collector.setFillingPrompt(null)}
      onVariableChange={(placeholder, value) => {
        collector.setVariableValues((prev) => ({
          ...prev,
          [placeholder]: value
        }));
      }}
      onCopyCompiled={() => {
        if (!collector.fillingPrompt) return;
        collector.handleCopyText(
          collector.compiledPrompt,
          collector.fillingPrompt.name,
          collector.fillingPrompt.id
        );
        collector.setFillingPrompt(null);
      }}
      onCloseEditPrompt={() => collector.setEditingPrompt(null)}
      onEditPromptSubmit={collector.handleSaveDirectEdit}
      onEditingPromptChange={collector.setEditingPrompt}
      onCloseImportConfirm={() => {
        collector.setPendingImportPrompt(null);
        collector.showToastMsg("已取消本次导入");
      }}
      onImportConfirmSubmit={collector.handleConfirmImportPrompt}
      onPendingImportPromptChange={collector.setPendingImportPrompt}
      onUpsertTagConfig={collector.upsertTagConfig}
      onOptimizePendingImportPrompt={() => void collector.handleOptimizePendingImportPrompt()}
    />
  );
}
