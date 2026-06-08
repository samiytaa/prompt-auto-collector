import {
  CUSTOM_TAGS_STORAGE_KEY,
  DEFAULT_CATEGORIES,
  DEFAULT_CATEGORY_CONFIGS,
  STORAGE_KEY,
  TAG_COLOR_PALETTE
} from "../constants";
import type { PromptItem, TagConfig } from "../types";
import { SAMPLE_PROMPTS, extractPlaceholders, uid } from "../utils";

export const normalizeTags = (tags: string[]) =>
  Array.from(new Set(tags.map((tag) => tag.trim()).filter(Boolean)));

const categoryAliasMap: Record<string, string> = {
  写作: "写作",
  内容: "写作",
  文案: "写作",
  营销: "写作",
  商业: "写作",
  社交媒体: "写作",
  创意: "写作",
  起名: "写作",
  语言: "写作",
  翻译: "写作",
  编程: "编程",
  技术: "编程",
  审查: "编程",
  代码质量: "编程",
  代码: "编程",
  开发: "编程",
  通用: "其他",
  助手: "其他",
  角色扮演: "其他",
  规划: "其他",
  模板: "其他",
  分析: "其他",
  决策: "其他",
  产品: "其他",
  学习: "其他",
  教育: "其他",
  总结: "其他",
  效率: "其他",
  其他: "其他"
};

export const normalizeCategories = (tags: string[]) => {
  const categories = normalizeTags(tags)
    .map((tag) => categoryAliasMap[tag] || tag)
    .filter(Boolean);

  return categories.length > 0 ? [categories[0]] : ["其他"];
};

export const getTagColor = (tagName: string, tagConfigs: TagConfig[]) =>
  tagConfigs.find((tag) => tag.name === tagName)?.color || TAG_COLOR_PALETTE[0];

export const buildTagStyle = (color: string) => ({
  borderColor: `${color}55`,
  backgroundColor: `${color}18`,
  color
});

export const buildEntryStyle = (color: string) => ({
  borderColor: `${color}40`,
  backgroundColor: `${color}12`
});

export const withAlpha = (color: string, alpha: string) =>
  color.startsWith("#") ? `${color}${alpha}` : color;

export const getDefaultTagColor = (name: string, index = 0) => {
  const seed = Array.from(name).reduce((total, char) => total + char.charCodeAt(0), index);
  return TAG_COLOR_PALETTE[Math.abs(seed) % TAG_COLOR_PALETTE.length];
};

export const normalizeTagConfigs = (tags: TagConfig[]) => {
  const seen = new Set<string>();
  return tags
    .map((tag, index) => ({
      name: String(tag.name || "").trim(),
      color: String(tag.color || "").trim() || getDefaultTagColor(String(tag.name || ""), index)
    }))
    .filter((tag) => {
      if (!tag.name || seen.has(tag.name.toLowerCase())) return false;
      seen.add(tag.name.toLowerCase());
      return true;
    })
    .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
};

export const getDefaultCategoryConfigs = () => normalizeTagConfigs(DEFAULT_CATEGORY_CONFIGS);

export const sanitizePromptBody = (text: string) => {
  const trimmed = text.trim();
  const wrappers = [
    /^请你帮我整理下面这条提示词，用于后续收藏归档：/u,
    /^请帮我整理下面这条提示词，用于后续收藏归档：/u
  ];

  let normalized = trimmed;
  wrappers.forEach((pattern) => {
    normalized = normalized.replace(pattern, "").trim();
  });

  return normalized.replace(/^(\[)\s*/u, "$1").replace(/\s*(\])$/u, "$1").trim();
};

export const getStoredCustomTags = () => {
  const saved = localStorage.getItem(CUSTOM_TAGS_STORAGE_KEY);
  if (!saved) return getDefaultCategoryConfigs();

  try {
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    const tagConfigs = parsed
      .map((tag, index) => {
        if (typeof tag === "string") {
          const name = tag.trim();
          return name ? { name, color: getDefaultTagColor(name, index) } : null;
        }

        if (tag && typeof tag === "object") {
          const name = String(tag.name || "").trim();
          return name
            ? { name, color: String(tag.color || "").trim() || getDefaultTagColor(name, index) }
            : null;
        }

        return null;
      })
      .filter(Boolean) as TagConfig[];

    return normalizeTagConfigs([...DEFAULT_CATEGORY_CONFIGS, ...tagConfigs.map((tag) => ({
      ...tag,
      name: normalizeCategories([tag.name])[0]
    }))]);
  } catch {
    return getDefaultCategoryConfigs();
  }
};

export const getStoredPrompts = (): PromptItem[] | null => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;

  try {
    const parsed = JSON.parse(stored) as PromptItem[];
    if (!Array.isArray(parsed)) return null;
    return parsed.map((item) => ({
      ...item,
      tags: normalizeCategories(item.tags || [])
    }));
  } catch {
    return null;
  }
};

export const buildSamplePrompts = (): PromptItem[] =>
  SAMPLE_PROMPTS.map((item) => ({
    ...item,
    tags: normalizeCategories(item.tags),
    id: uid(),
    createdAt: new Date().toISOString()
  })) as PromptItem[];

export const savePrompts = (prompts: PromptItem[]) => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(prompts.map((item) => ({ ...item, tags: normalizeCategories(item.tags) })))
  );
};

export const saveCustomTags = (customTags: TagConfig[]) => {
  localStorage.setItem(CUSTOM_TAGS_STORAGE_KEY, JSON.stringify(normalizeTagConfigs([
    ...DEFAULT_CATEGORY_CONFIGS,
    ...customTags.map((tag) => ({
      ...tag,
      name: normalizeCategories([tag.name])[0]
    }))
  ])));
};

export const getAllTags = (prompts: PromptItem[], customTags: TagConfig[]) =>
  normalizeTagConfigs([
    ...DEFAULT_CATEGORY_CONFIGS,
    ...customTags.map((tag) => ({
      ...tag,
      name: normalizeCategories([tag.name])[0]
    })),
    ...prompts.flatMap((item, index) =>
      normalizeCategories(item.tags).map((name) => ({
        name,
        color: getDefaultTagColor(name, index)
      }))
    )
  ]);

export const getCompiledPrompt = (
  prompt: PromptItem | null,
  values: Record<string, string>
) => {
  if (!prompt) return "";

  let result = prompt.rawPrompt;
  extractPlaceholders(prompt.rawPrompt).forEach((placeholder) => {
    const userVal = values[placeholder];
    if (userVal !== undefined && userVal !== "") {
      result = result.replaceAll(placeholder, userVal);
    }
  });

  return result;
};

export const getFilteredData = ({
  prompts,
  searchText,
  activeTag,
  sortOrder,
  recommendedIds
}: {
  prompts: PromptItem[];
  searchText: string;
  activeTag: string;
  sortOrder: "newest" | "oldest" | "name" | "hot";
  recommendedIds: Record<string, number>;
}) => {
  let data = prompts.filter((item) => {
    const keyword = searchText.toLowerCase();
    const tagString = item.tags.join(" ").toLowerCase();
    const matchSearch =
      !searchText ||
      item.name.toLowerCase().includes(keyword) ||
      item.rawPrompt.toLowerCase().includes(keyword) ||
      item.scene.toLowerCase().includes(keyword) ||
      tagString.includes(keyword);

    return matchSearch && (!activeTag || item.tags.includes(activeTag));
  });

  if (sortOrder === "oldest") {
    data = [...data].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  } else if (sortOrder === "name") {
    data = [...data].sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
  } else if (sortOrder === "hot") {
    data = [...data].sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0));
  } else {
    data = [...data].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const pinned = data.filter((item) => item.isPinned);
  const unpinned = data.filter((item) => !item.isPinned);
  const arranged = [...pinned, ...unpinned];
  const recommended = arranged.filter((item) => recommendedIds[item.id] !== undefined);
  const others = arranged.filter((item) => recommendedIds[item.id] === undefined);

  recommended.sort((a, b) => (recommendedIds[b.id] || 0) - (recommendedIds[a.id] || 0));

  return [...recommended, ...others];
};
