import { ArrowDownAZ, Clock3, Flame, type LucideIcon, History } from "lucide-react";

export const STORAGE_KEY = "prompt_auto_collector_v2";
export const CUSTOM_TAGS_STORAGE_KEY = "prompt_collector_custom_tags_v1";
export const DEFAULT_API_ENDPOINT = "";
export const DEFAULT_MODEL_LIST = ["deepseek-chat", "gpt-4o-mini", "gpt-4o"];
export const DEFAULT_CATEGORIES = ["写作", "编程", "其他"] as const;
export const DEFAULT_CATEGORY_CONFIGS = [
  { name: "写作", color: "#b56576" },
  { name: "编程", color: "#3a6ea5" },
  { name: "其他", color: "#606c38" }
];
export const TAG_COLOR_PALETTE = [
  "#7f5539",
  "#b08968",
  "#bc6c25",
  "#606c38",
  "#386641",
  "#287271",
  "#3a6ea5",
  "#5e548e",
  "#9d4edd",
  "#b56576",
  "#d62828",
  "#f77f00"
];

export const AI_ANALYZER_SYSTEM_PROMPT =
  "你是一个中文提示词库整理助手，负责把用户输入的原始提示词归档为统一结构。请严格只输出一个 JSON 对象，不要输出代码块、解释、前后缀或额外文字。JSON 结构必须是：{\"name\":\"...\",\"tags\":[\"写作\"],\"scene\":\"...\"}。要求：1. name 为中文短标题，8 到 18 个字，准确概括用途，不要出现“提示词”“助手”“模板”这类空泛词，除非确有必要。2. tags 表示分类，只能从“写作、编程、其他”三类中选择 1 个最合适的分类。3. scene 用 1 句话说明最适合的使用场景，具体、自然、可落地，不超过 40 个字。4. 如果原文信息不足，也要基于核心意图给出最合理归类。5. 所有字段都必须填写，语言统一为简体中文。";

export const AI_PROMPT_OPTIMIZER_SYSTEM_PROMPT =
  "你是一个中文提示词优化助手，负责把用户输入的原始提示词整理成更清晰、更完整、更易于直接投喂给大模型执行的版本。请严格只输出一个 JSON 对象，不要输出代码块、解释、前后缀或额外文字。JSON 结构必须是：{\"optimizedPrompt\":\"...\"}。要求：1. 保留用户原始意图，不得改变任务目标。2. 只优化表达结构、补齐必要步骤、明确输出要求、增强可执行性。3. 使用简体中文输出，内容自然专业。4. 如果原文已经很完整，也应做轻量润色，而不是原样照抄。5. optimizedPrompt 必须是可直接使用的完整提示词正文。";

export const AI_RECOMMENDER_SYSTEM_PROMPT =
  "你是一个提示词库检索助手。用户会提供 JSON：{\"need\":\"用户需求\",\"activeTag\":\"当前分类或空字符串\",\"prompts\":[{\"id\":\"...\",\"name\":\"...\",\"scene\":\"...\",\"tags\":[\"...\"],\"rawPrompt\":\"...\"}]}。请只输出 JSON 对象，不要代码块或解释。输出结构为：{\"matches\":[{\"id\":\"提示词id\",\"score\":0-100,\"reason\":\"不超过28字的中文理由\"}]}。要求：1. 只从 prompts 中选择真正适合 need 的项目。2. 最多返回 5 个，按 score 从高到低。3. 如果没有合适项，matches 返回空数组。4. activeTag 非空时，prompts 已经限定在该分类内，不要推荐分类外内容。";

export const sortModelList = (models: string[]) =>
  [...new Set(models)].sort((a, b) => a.localeCompare(b, "zh-CN"));

export const SORT_OPTION_META: Record<
  "newest" | "hot" | "name" | "oldest",
  { label: string; icon: LucideIcon }
> = {
  newest: { label: "最新收录优先", icon: Clock3 },
  hot: { label: "高频常用优先", icon: Flame },
  name: { label: "标题首字排序", icon: ArrowDownAZ },
  oldest: { label: "最早时间优先", icon: History }
};
