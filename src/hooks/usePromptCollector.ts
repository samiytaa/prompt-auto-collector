import type { FormEvent, MouseEvent } from "react";
import { useEffect, useState } from "react";
import {
  AI_ANALYZER_SYSTEM_PROMPT,
  AI_PROMPT_OPTIMIZER_SYSTEM_PROMPT,
  AI_RECOMMENDER_SYSTEM_PROMPT,
  DEFAULT_API_ENDPOINT,
  DEFAULT_MODEL_LIST,
  sortModelList
} from "../constants";
import {
  buildSamplePrompts,
  getAllTags,
  getCompiledPrompt,
  getFilteredData,
  getStoredCustomTags,
  getStoredPrompts,
  getDefaultTagColor,
  normalizeCategories,
  normalizeTags,
  normalizeTagConfigs,
  sanitizePromptBody,
  saveCustomTags,
  savePrompts
} from "../lib/promptManager";
import type { PromptItem, TagConfig } from "../types";
import { analyzePrompt, scorePrompt, uid } from "../utils";
import { useToast } from "./useToast";

export function usePromptCollector() {
  const { toast, showToastMsg } = useToast();

  const [prompts, setPrompts] = useState<PromptItem[]>([]);
  const [activeMainTab, setActiveMainTab] = useState<"input" | "library">("input");
  const [unifiedInput, setUnifiedInput] = useState("");
  const [searchText, setSearchText] = useState("");
  const [activeTag, setActiveTag] = useState("");
  const [customTags, setCustomTags] = useState<TagConfig[]>(() => getStoredCustomTags());
  const [newTagName, setNewTagName] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest" | "name" | "hot">("newest");
  const [recommendedIds, setRecommendedIds] = useState<Record<string, number>>({});
  const [recommendResultText, setRecommendResultText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [editingPrompt, setEditingPrompt] = useState<PromptItem | null>(null);
  const [pendingImportPrompt, setPendingImportPrompt] = useState<PromptItem | null>(null);
  const [fillingPrompt, setFillingPrompt] = useState<PromptItem | null>(null);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPromptName, setNewPromptName] = useState("");
  const [newPromptText, setNewPromptText] = useState("");
  const [newPromptScene, setNewPromptScene] = useState("");
  const [newPromptTags, setNewPromptTags] = useState("");
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [showSettings, setShowSettings] = useState(false);
  const [apiEndpoint, setApiEndpoint] = useState(
    () => localStorage.getItem("prompt_collector_api_endpoint") || DEFAULT_API_ENDPOINT
  );
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem("prompt_collector_api_key") || ""
  );
  const [selectedModel, setSelectedModel] = useState(
    () => localStorage.getItem("prompt_collector_selected_model") || DEFAULT_MODEL_LIST[0]
  );
  const [modelList, setModelList] = useState<string[]>(() => {
    const saved = localStorage.getItem("prompt_collector_model_list");
    if (saved) {
      try {
        return sortModelList(JSON.parse(saved));
      } catch {
        return sortModelList(DEFAULT_MODEL_LIST);
      }
    }
    return sortModelList(DEFAULT_MODEL_LIST);
  });
  const [isFetchingModels, setIsFetchingModels] = useState(false);

  useEffect(() => {
    localStorage.setItem("prompt_collector_api_endpoint", apiEndpoint);
  }, [apiEndpoint]);

  useEffect(() => {
    localStorage.setItem("prompt_collector_api_key", apiKey);
  }, [apiKey]);

  useEffect(() => {
    localStorage.setItem("prompt_collector_selected_model", selectedModel);
  }, [selectedModel]);

  useEffect(() => {
    localStorage.setItem("prompt_collector_model_list", JSON.stringify(modelList));
  }, [modelList]);

  useEffect(() => {
    saveCustomTags(customTags);
  }, [customTags]);

  useEffect(() => {
    const stored = getStoredPrompts();
    if (stored) {
      setPrompts(stored);
    } else {
      initializeSamplePrompts();
    }
  }, []);

  const initializeSamplePrompts = () => {
    const defaultPrompts = buildSamplePrompts();
    setPrompts(defaultPrompts);
    savePrompts(defaultPrompts);
  };

  const handleFetchModelList = async () => {
    if (!apiEndpoint) {
      showToastMsg("请先填写 API 端点地址");
      return;
    }

    setIsFetchingModels(true);
    try {
      const cleanEndpoint = apiEndpoint.endsWith("/") ? apiEndpoint : `${apiEndpoint}/`;
      const response = await fetch(`${cleanEndpoint}models`, {
        method: "GET",
        headers: {
          Authorization: apiKey ? `Bearer ${apiKey}` : "",
          "Content-Type": "application/json"
        }
      });
      if (!response.ok) {
        throw new Error(`网络拉取失败，HTTP状态码: ${response.status}`);
      }

      const data = await response.json();
      if (data && Array.isArray(data.data)) {
        const models = sortModelList(data.data.map((m: any) => m.id).filter(Boolean));
        if (models.length > 0) {
          setModelList(models);
          showToastMsg(`成功载入 ${models.length} 款可用 AI 模型`);
          if (!models.includes(selectedModel)) {
            setSelectedModel(models[0]);
          }
        } else {
          showToastMsg("未在当前端点检索到可用模型");
        }
      } else if (Array.isArray(data)) {
        const models = data.map((m: any) => (typeof m === "string" ? m : m.id || m.name || ""));
        const cleanModels = sortModelList(models.filter(Boolean));
        if (cleanModels.length > 0) {
          setModelList(cleanModels);
          showToastMsg(`成功载入 ${cleanModels.length} 款可用 AI 模型`);
          if (!cleanModels.includes(selectedModel)) {
            setSelectedModel(cleanModels[0]);
          }
        } else {
          showToastMsg("未能提取到有效模型名称");
        }
      } else {
        showToastMsg("API 响应结构不是标准的 models 数组");
      }
    } catch (err: any) {
      console.error(err);
      showToastMsg(`拉取模型失败：${err.message || "请求服务器时发生未知网络错误"}`);
    } finally {
      setIsFetchingModels(false);
    }
  };

  const ensureTagConfigs = (tagNames: string[], existingConfigs = customTags) => {
    const normalizedNames = normalizeCategories(normalizeTags(tagNames));
    const nextConfigs = normalizeTagConfigs([
      ...existingConfigs,
      ...normalizedNames.map((name, index) => ({
        name,
        color: getDefaultTagColor(name, existingConfigs.length + index)
      }))
    ]);
    setCustomTags(nextConfigs);
    return nextConfigs;
  };

  const upsertTagConfig = (name: string, color: string, existingConfigs = customTags) => {
    const tagName = normalizeCategories([name])[0];
    if (!tagName) return existingConfigs;

    const nextConfigs = normalizeTagConfigs([
      ...existingConfigs.filter((tag) => tag.name.toLowerCase() !== tagName.toLowerCase()),
      { name: tagName, color }
    ]);
    setCustomTags(nextConfigs);
    return nextConfigs;
  };

  const callConfiguredAIAnalyzer = async (
    rawPrompt: string
  ): Promise<Pick<PromptItem, "name" | "tags" | "scene"> | null> => {
    const endpoint = apiEndpoint.trim().replace(/\/+$/, "");
    const key = apiKey.trim();
    const model = selectedModel.trim();
    if (!endpoint || !key || !model) return null;

    const response = await fetch(`${endpoint}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: AI_ANALYZER_SYSTEM_PROMPT },
          { role: "user", content: rawPrompt }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`AI 接口返回 ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("AI 响应中没有分类结果");
    }

    const parsed = JSON.parse(content);
    const tags = Array.isArray(parsed.tags)
      ? parsed.tags.map((tag: unknown) => String(tag).trim()).filter(Boolean)
      : [];

    if (!parsed.name || !parsed.scene) {
      throw new Error("AI 响应字段不完整");
    }

    return {
      name: String(parsed.name).trim().slice(0, 28),
      tags: normalizeCategories(tags),
      scene: String(parsed.scene).trim()
    };
  };

  const callConfiguredAIRecommender = async (
    need: string,
    candidatePrompts: PromptItem[],
    tag: string
  ): Promise<Array<{ id: string; score: number; reason: string }> | null> => {
    const endpoint = apiEndpoint.trim().replace(/\/+$/, "");
    const key = apiKey.trim();
    const model = selectedModel.trim();
    if (!endpoint || !key || !model) return null;

    const payload = {
      need,
      activeTag: tag,
      prompts: candidatePrompts.map((item) => ({
        id: item.id,
        name: item.name,
        scene: item.scene,
        tags: item.tags,
        rawPrompt: item.rawPrompt
      }))
    };

    const response = await fetch(`${endpoint}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: AI_RECOMMENDER_SYSTEM_PROMPT },
          { role: "user", content: JSON.stringify(payload) }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`AI 接口返回 ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("AI 响应中没有匹配结果");
    }

    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed.matches)) return [];

    return parsed.matches
      .map((item: any) => ({
        id: String(item.id || ""),
        score: Math.max(0, Math.min(100, Number(item.score) || 0)),
        reason: String(item.reason || "").trim()
      }))
      .filter((item: { id: string; score: number }) =>
        candidatePrompts.some((prompt) => prompt.id === item.id) && item.score > 0
      )
      .slice(0, 5);
  };

  const callConfiguredPromptOptimizer = async (rawPrompt: string): Promise<string | null> => {
    const endpoint = apiEndpoint.trim().replace(/\/+$/, "");
    const key = apiKey.trim();
    const model = selectedModel.trim();
    if (!endpoint || !key || !model) return null;

    const response = await fetch(`${endpoint}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: AI_PROMPT_OPTIMIZER_SYSTEM_PROMPT },
          { role: "user", content: rawPrompt }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`AI 接口返回 ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("AI 响应中没有优化结果");
    }

    const parsed = JSON.parse(content);
    const optimizedPrompt = sanitizePromptBody(String(parsed?.optimizedPrompt || ""));
    if (!optimizedPrompt) {
      throw new Error("AI 返回的优化提示词为空");
    }

    return optimizedPrompt;
  };

  const analyzePromptWithConfiguredAI = async (
    rawPrompt: string
  ): Promise<Pick<PromptItem, "name" | "tags" | "scene">> => {
    try {
      const aiResult = await callConfiguredAIAnalyzer(rawPrompt);
      if (aiResult) return aiResult;
    } catch (error: any) {
      showToastMsg(`AI 接口不可用，已使用本地规则整理标题和场景：${error.message || "请求失败"}`);
    }
    return analyzePrompt(rawPrompt);
  };

  const optimizePromptWithConfiguredAI = async (rawPrompt: string) => {
    try {
      const optimized = await callConfiguredPromptOptimizer(rawPrompt);
      if (optimized) return optimized;
    } catch (error: any) {
      showToastMsg(`提示词优化失败，已保留原文继续处理：${error.message || "请求失败"}`);
    }
    return rawPrompt;
  };

  const buildPendingImportPrompt = async (shouldOptimize: boolean) => {
    const trimmed = sanitizePromptBody(unifiedInput);
    if (!trimmed) {
      showToastMsg("请先在输入框中填入需要收录的提示词");
      return;
    }

    if (prompts.some((item) => item.rawPrompt === trimmed)) {
      showToastMsg("该提示词已经收录过了");
      return;
    }

    setIsAnalyzing(true);
    try {
      const promptBody = shouldOptimize ? await optimizePromptWithConfiguredAI(trimmed) : trimmed;
      if (prompts.some((item) => item.rawPrompt === promptBody)) {
        showToastMsg(shouldOptimize ? "优化后的提示词已经收录过了" : "该提示词已经收录过了");
        return;
      }

      const analysis = await analyzePromptWithConfiguredAI(promptBody);
      const draftPrompt: PromptItem = {
        id: uid(),
        rawPrompt: promptBody,
        ...analysis,
        tags: normalizeCategories(analysis.tags),
        createdAt: new Date().toISOString()
      };

      setPendingImportPrompt(draftPrompt);
      showToastMsg(
        shouldOptimize ? "已完成提示词优化，请确认后导入" : "已整理标题与场景，请确认后导入"
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSavePrompt = async () => {
    await buildPendingImportPrompt(false);
  };

  const handleSaveOptimizedPrompt = async () => {
    await buildPendingImportPrompt(true);
  };

  const handleConfirmImportPrompt = (e: FormEvent) => {
    e.preventDefault();
    if (!pendingImportPrompt) return;

    const name = pendingImportPrompt.name.trim();
    const scene = pendingImportPrompt.scene.trim();
    const rawPrompt = sanitizePromptBody(pendingImportPrompt.rawPrompt);
    const tags = normalizeCategories(pendingImportPrompt.tags);

    if (!name || !scene || !rawPrompt) {
      showToastMsg("标题、场景和提示词正文均不能为空");
      return;
    }

    if (prompts.some((item) => item.rawPrompt === rawPrompt)) {
      showToastMsg("该提示词已经收录过了");
      return;
    }

    const newPrompt: PromptItem = {
      ...pendingImportPrompt,
      name,
      scene,
      rawPrompt,
      tags,
      createdAt: pendingImportPrompt.createdAt || new Date().toISOString()
    };

    ensureTagConfigs(tags);
    const updated = [newPrompt, ...prompts];
    setPrompts(updated);
    savePrompts(updated);
    setPendingImportPrompt(null);
    setUnifiedInput("");
    setActiveMainTab("library");
    showToastMsg(`提示词「${newPrompt.name}」已确认导入`);
  };

  const handleOptimizePendingImportPrompt = async () => {
    if (!pendingImportPrompt) return;

    const rawPrompt = sanitizePromptBody(pendingImportPrompt.rawPrompt);
    if (!rawPrompt) {
      showToastMsg("请输入提示词主体内容");
      return;
    }

    setIsAnalyzing(true);
    try {
      const optimizedPrompt = await optimizePromptWithConfiguredAI(rawPrompt);
      setPendingImportPrompt({
        ...pendingImportPrompt,
        rawPrompt: optimizedPrompt
      });
      showToastMsg("提示词正文已优化，可继续检查后导入");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRecommend = async () => {
    const trimmedNeed = unifiedInput.trim();
    if (!trimmedNeed) {
      showToastMsg("请先在上方输入框描述您当前需要匹配的任务功能");
      return;
    }

    const candidatePrompts = activeTag
      ? prompts.filter((item) => item.tags.includes(activeTag))
      : prompts;

    if (candidatePrompts.length === 0) {
      showToastMsg(activeTag ? `分类「${activeTag}」下还没有提示词` : "提示词库还是空的，先收录或点重置加载预设吧");
      return;
    }

    if (prompts.length === 0) {
      showToastMsg("提示词库还是空的，先收录或点重置加载预设吧");
      return;
    }

    setIsAnalyzing(true);
    try {
      const aiMatches = await callConfiguredAIRecommender(trimmedNeed, candidatePrompts, activeTag);
      if (aiMatches && aiMatches.length > 0) {
        const nextRecommendedIds: Record<string, number> = {};
        aiMatches.forEach((item) => {
          nextRecommendedIds[item.id] = item.score;
        });
        setRecommendedIds(nextRecommendedIds);
        setRecommendResultText(
          aiMatches
            .map((match, idx) => {
              const item = candidatePrompts.find((prompt) => prompt.id === match.id);
              return `第 ${idx + 1} 推荐: 【${item?.name || match.id}】 匹配度 ${match.score}%\n理由: ${match.reason || item?.scene || "符合当前需求"}`;
            })
            .join("\n\n")
        );
        showToastMsg(activeTag ? `AI 已在「${activeTag}」分类内完成匹配` : "AI 已在全部提示词中完成匹配");
        return;
      }
    } catch (error: any) {
      showToastMsg(`AI 匹配不可用，已使用本地匹配：${error.message || "请求失败"}`);
    } finally {
      setIsAnalyzing(false);
    }

    const scoredList = candidatePrompts.map((item) => ({
      id: item.id,
      name: item.name,
      scene: item.scene,
      score: scorePrompt(trimmedNeed, item)
    }));

    const nextRecommendedIds: Record<string, number> = {};
    const validMatches = scoredList.filter((item) => item.score > 0);

    if (validMatches.length === 0) {
      setRecommendResultText("未找到高匹配度提示词。可以换一种任务描述，或先收录更多相关提示词。");
      setRecommendedIds({});
      showToastMsg("未找到匹配此场景的提示词");
      return;
    }

    const sortedMatches = [...validMatches].sort((a, b) => b.score - a.score).slice(0, 3);
    sortedMatches.forEach((item) => {
      nextRecommendedIds[item.id] = item.score;
    });
    setRecommendedIds(nextRecommendedIds);
    setRecommendResultText(
      sortedMatches
        .map(
          (item, idx) =>
            `第 ${idx + 1} 推荐: 【${item.name}】 匹配度 ${item.score}%\n适合场景: ${item.scene}`
        )
        .join("\n\n")
    );
    showToastMsg("智能匹配完成，已高亮并置顶推荐提示词");
  };

  const handleCopyText = async (text: string, title: string, id?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (id) {
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 1500);
        setPrompts((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, usageCount: (item.usageCount || 0) + 1 } : item
          )
        );
      }
      showToastMsg(`「${title}」内容已成功复制！`);
    } catch {
      showToastMsg("复制失败，请手动选词进行复制");
    }
  };

  const handlePromptCardClick = async (item: PromptItem) => {
    await handleCopyText(item.rawPrompt, item.name, item.id);
  };

  const handleReuse = (item: PromptItem) => {
    setUnifiedInput(item.rawPrompt);
    setActiveMainTab("input");
    showToastMsg("已载入录入区，可修改后重新收录或用于匹配");
    setTimeout(() => {
      const container = document.getElementById("master-input-container");
      if (container) {
        container.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        window.scrollTo({ top: 30, behavior: "smooth" });
      }
    }, 100);
  };

  const handleDelete = (item: PromptItem) => {
    if (!window.confirm(`确定删除「${item.name}」吗？`)) return;

    const filtered = prompts.filter((p) => p.id !== item.id);
    setPrompts(filtered);
    savePrompts(filtered);

    if (recommendedIds[item.id]) {
      const copy = { ...recommendedIds };
      delete copy[item.id];
      setRecommendedIds(copy);
    }

    if (selectedIds[item.id]) {
      const copy = { ...selectedIds };
      delete copy[item.id];
      setSelectedIds(copy);
    }

    showToastMsg("已安全抹去该卡片");
  };

  const handleBatchDelete = () => {
    const selectedList = Object.keys(selectedIds).filter((id) => selectedIds[id]);
    if (selectedList.length === 0) {
      showToastMsg("请先勾选需要删除的卡片");
      return;
    }

    if (
      !window.confirm(`确定要一次性永久删除选中的 ${selectedList.length} 个提示词吗？该操作不可撤销。`)
    ) {
      return;
    }

    const filtered = prompts.filter((p) => !selectedIds[p.id]);
    setPrompts(filtered);
    savePrompts(filtered);

    const recoCopy = { ...recommendedIds };
    let changed = false;
    selectedList.forEach((id) => {
      if (recoCopy[id] !== undefined) {
        delete recoCopy[id];
        changed = true;
      }
    });
    if (changed) {
      setRecommendedIds(recoCopy);
    }

    setSelectedIds({});
    setIsBatchMode(false);
    showToastMsg(`已批量删除 ${selectedList.length} 个提示词`);
  };

  const handleExport = () => {
    const payload = JSON.stringify(prompts, null, 2);
    const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `prompt-library-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToastMsg("提示词库已导出完毕");
  };

  const handleResetFilters = () => {
    setSearchText("");
    setActiveTag("");
    setRecommendedIds({});
    setUnifiedInput("");
    setRecommendResultText("");
    setSortOrder("newest");
    setIsBatchMode(false);
    setSelectedIds({});
    showToastMsg("所有条件已重设。输入区与管理状态已还原");
  };

  const handleAddTagGroup = (e: FormEvent) => {
    e.preventDefault();
    const tagName = newTagName.trim();
    if (!tagName) {
      showToastMsg("请输入新的分类名称");
      return;
    }

    const allTagNames = [...customTags.map((tag) => tag.name), ...prompts.flatMap((item) => item.tags)];
    const exists = allTagNames.some(
      (tag) => tag.toLowerCase() === tagName.toLowerCase()
    );
    if (exists) {
      setNewTagName("");
      setActiveTag(tagName);
      setRecommendedIds({});
      showToastMsg(`已切换到分类：「${tagName}」`);
      return;
    }

    const nextTags = normalizeTagConfigs([
      ...customTags,
      { name: tagName, color: getDefaultTagColor(tagName, customTags.length) }
    ]);
    setCustomTags(nextTags);
    setNewTagName("");
    setActiveTag(tagName);
    setRecommendedIds({});
    showToastMsg(`已新增分类：「${tagName}」`);
  };

  const handleDeleteTagGroup = (tag: string, e: MouseEvent) => {
    e.stopPropagation();
    const affectedCount = prompts.filter((item) => item.tags.includes(tag)).length;
    const message = affectedCount
      ? `确定删除分类「${tag}」吗？该分类会从 ${affectedCount} 张提示词卡片中移除。`
      : `确定删除空分类「${tag}」吗？`;
    if (!window.confirm(message)) return;

    const updatedPrompts = prompts.map((item) => ({
      ...item,
      tags: item.tags.filter((itemTag) => itemTag !== tag)
    }));
    setPrompts(updatedPrompts);
    savePrompts(updatedPrompts);
    setCustomTags((prev) => prev.filter((itemTag) => itemTag.name !== tag));
    if (activeTag === tag) {
      setActiveTag("");
    }
    showToastMsg(`已删除分类：「${tag}」`);
  };

  const handleTogglePin = (id: string, e?: MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = prompts.map((item) =>
      item.id === id ? { ...item, isPinned: !item.isPinned } : item
    );
    setPrompts(updated);
    savePrompts(updated);
    const isNowPinned = updated.find((item) => item.id === id)?.isPinned;
    showToastMsg(isNowPinned ? "已置顶该提示词" : "已取消置顶");
  };

  const handleSaveDirectEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingPrompt) return;

    const nameStr = editingPrompt.name.trim();
    const rawStr = sanitizePromptBody(editingPrompt.rawPrompt);
    if (!nameStr || !rawStr) {
      showToastMsg("提示词名称和内容均不能为空");
      return;
    }

    const normalizedTags = normalizeCategories(editingPrompt.tags);
    ensureTagConfigs(normalizedTags);
    const updatedPrompt = { ...editingPrompt, rawPrompt: rawStr, tags: normalizedTags };
    const updated = prompts.map((item) =>
      item.id === editingPrompt.id ? updatedPrompt : item
    );
    setPrompts(updated);
    savePrompts(updated);
    setEditingPrompt(null);
    showToastMsg(`「${nameStr}」已更新保存`);
  };

  const handleSaveDirectCreate = async (e: FormEvent) => {
    e.preventDefault();
    const txt = sanitizePromptBody(newPromptText);
    if (!txt) {
      showToastMsg("请输入提示词主体内容");
      return;
    }

    setIsAnalyzing(true);
    try {
      const analysis = await analyzePromptWithConfiguredAI(txt);
      const tagsArr = newPromptTags ? newPromptTags.split(/[,，\s]+/).filter(Boolean) : [];
      const normalizedTags = normalizeCategories(tagsArr.length > 0 ? tagsArr : analysis.tags);
      const newPrompt: PromptItem = {
        id: uid(),
        rawPrompt: txt,
        name: newPromptName.trim() || analysis.name,
        scene: newPromptScene.trim() || analysis.scene,
        tags: normalizedTags,
        createdAt: new Date().toISOString(),
        isPinned: false,
        usageCount: 0
      };

      ensureTagConfigs(normalizedTags);
      const updated = [newPrompt, ...prompts];
      setPrompts(updated);
      savePrompts(updated);
      setNewPromptName("");
      setNewPromptText("");
      setNewPromptScene("");
      setNewPromptTags("");
      setShowCreateModal(false);
      showToastMsg(`提示词「${newPrompt.name}」已入库，可在编辑弹窗继续维护分类`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const allTags = getAllTags(prompts, customTags);
  const processedList = getFilteredData({
    prompts,
    searchText,
    activeTag,
    sortOrder,
    recommendedIds
  });
  const selectedCount = Object.values(selectedIds).filter(Boolean).length;
  const compiledPrompt = getCompiledPrompt(fillingPrompt, variableValues);

  return {
    toast,
    showToastMsg,
    prompts,
    activeMainTab,
    unifiedInput,
    searchText,
    activeTag,
    customTags,
    newTagName,
    sortOrder,
    recommendedIds,
    recommendResultText,
    isAnalyzing,
    copiedId,
    viewMode,
    editingPrompt,
    pendingImportPrompt,
    fillingPrompt,
    variableValues,
    showCreateModal,
    newPromptName,
    newPromptText,
    newPromptScene,
    newPromptTags,
    isBatchMode,
    selectedIds,
    showSettings,
    apiEndpoint,
    apiKey,
    selectedModel,
    modelList,
    isFetchingModels,
    allTags,
    processedList,
    selectedCount,
    compiledPrompt,
    setPrompts,
    setActiveMainTab,
    setUnifiedInput,
    setSearchText,
    setActiveTag,
    setCustomTags,
    setNewTagName,
    setSortOrder,
    setRecommendedIds,
    setRecommendResultText,
    setCopiedId,
    setViewMode,
    setEditingPrompt,
    setPendingImportPrompt,
    setFillingPrompt,
    setVariableValues,
    setShowCreateModal,
    setNewPromptName,
    setNewPromptText,
    setNewPromptScene,
    setNewPromptTags,
    setIsBatchMode,
    setSelectedIds,
    setShowSettings,
    setApiEndpoint,
    setApiKey,
    setSelectedModel,
    initializeSamplePrompts,
    handleFetchModelList,
    handleSavePrompt,
    handleSaveOptimizedPrompt,
    handleConfirmImportPrompt,
    handleOptimizePendingImportPrompt,
    handleRecommend,
    handleCopyText,
    handlePromptCardClick,
    handleReuse,
    handleDelete,
    handleBatchDelete,
    handleExport,
    handleResetFilters,
    handleAddTagGroup,
    handleDeleteTagGroup,
    handleTogglePin,
    handleSaveDirectEdit,
    handleSaveDirectCreate,
    ensureTagConfigs,
    upsertTagConfig
  };
}
