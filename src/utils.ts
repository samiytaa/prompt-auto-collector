import { PromptItem } from "./types";
import { DEFAULT_CATEGORIES } from "./constants";

export function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function tokenize(text: string): string[] {
  const clean = String(text || "").toLowerCase();
  const latin = clean.match(/[a-z0-9+#.]{2,}/g) || [];
  const chinese = clean.match(/[\u4e00-\u9fa5]{2,}/g) || [];
  const phrases: string[] = [];

  chinese.forEach(part => {
    for (let size = 2; size <= Math.min(4, part.length); size += 1) {
      for (let index = 0; index <= part.length - size; index += 1) {
        phrases.push(part.slice(index, index + size));
      }
    }
  });

  return Array.from(new Set([...latin, ...phrases]));
}

function buildName(text: string, fallback: string): string {
  const compact = text
    .replace(/请|你是|你将|帮我|下面|以下|扮演|作为/g, "")
    .replace(/[，。！？、：:,.!?]/g, " ")
    .trim()
    .split(/\s+/)
    .slice(0, 8)
    .join(" ");

  if (compact.length >= 6) {
    return compact.length > 22 ? `${compact.slice(0, 22)}...` : compact;
  }
  return fallback;
}

export function analyzePrompt(rawPrompt: string): { name: string; tags: string[]; scene: string } {
  const text = rawPrompt.trim();
  const lower = text.toLowerCase();
  const rules = [
    { keys: ["代码", "编程", "javascript", "typescript", "python", "debug", "bug", "函数", "api", "组件", "数据库", "算法"], name: "代码开发助手", category: DEFAULT_CATEGORIES[1], scene: "代码生成、问题排查、架构说明和开发效率提升。" },
    { keys: ["文案", "写作", "文章", "故事", "脚本", "小红书", "公众号", "营销", "广告", "品牌", "种草", "翻译", "润色", "标题", "起名"], name: "内容写作助手", category: DEFAULT_CATEGORIES[0], scene: "内容创作、文案润色、脚本生成和表达优化。" },
    { keys: ["分析", "评估", "决策", "对比", "风险", "复盘"], name: "分析决策助手", category: DEFAULT_CATEGORIES[2], scene: "方案评估、风险识别、复盘总结和结构化思考。" },
    { keys: ["产品", "需求", "用户", "功能", "路线图"], name: "产品规划助手", category: DEFAULT_CATEGORIES[2], scene: "产品构思、用户研究、需求拆解和迭代规划。" },
    { keys: ["学习", "教学", "解释", "课程", "知识", "考试"], name: "学习辅导助手", category: DEFAULT_CATEGORIES[2], scene: "知识讲解、学习计划、课程设计和答疑辅导。" },
    { keys: ["总结", "摘要", "会议", "纪要", "提炼"], name: "摘要总结助手", category: DEFAULT_CATEGORIES[2], scene: "长文摘要、会议纪要、资料提炼和重点整理。" }
  ];

  const matched = rules.find(rule => rule.keys.some(key => lower.includes(key)));
  const base = matched || { name: "通用智能助手", category: DEFAULT_CATEGORIES[2], scene: "日常问答、任务拆解、信息整理和个人效率提升。" };

  return {
    name: buildName(text, base.name),
    tags: [base.category],
    scene: base.scene
  };
}

export function scorePrompt(need: string, item: PromptItem): number {
  const needTokens = tokenize(need);
  const itemText = [item.name, item.rawPrompt, item.scene, item.tags.join(" ")].join(" ");
  const itemTokens = tokenize(itemText);
  const itemTokenSet = new Set(itemTokens);
  let score = 0;

  needTokens.forEach(token => {
    if (itemTokenSet.has(token)) score += 11;
    if (item.tags.some(tag => tag.toLowerCase().includes(token))) score += 14;
    if (item.name.toLowerCase().includes(token)) score += 10;
    if (item.scene.toLowerCase().includes(token)) score += 7;
    if (item.rawPrompt.toLowerCase().includes(token)) score += 4;
  });

  if (need.length > 0 && item.rawPrompt.includes(need)) score += 18;
  return Math.min(99, Math.round(score));
}

export function extractPlaceholders(text: string): string[] {
  if (!text) return [];
  // Matches placeholders of forms like [角色角色], {topic}, {{variable}}, or <angle_bracket_variable>
  const regexes = [
    /\{\{([^}]+)\}\}/g, // {{double curly}}
    /\{([^{}]+)\}/g,    // {single curly}
    /\[([^\]\s]+)\]/g,  // [square brackets]
    /\<([^<>\s]+)\>/g   // <angle brackets>
  ];
  const placeholders = new Set<string>();
  regexes.forEach(regex => {
    regex.lastIndex = 0;
    let match;
    while ((match = regex.exec(text)) !== null) {
      const fullMatch = match[0].trim();
      const rawInBrackets = match[1].trim();
      // Safeguard against raw number indices and check if it's not a generic word
      if (fullMatch && rawInBrackets.length >= 2 && !/^[0-9\s]+$/.test(rawInBrackets)) {
        placeholders.add(fullMatch);
      }
    }
  });
  return Array.from(placeholders);
}

export const SAMPLE_PROMPTS: Omit<PromptItem, "id" | "createdAt">[] = [
  {
    rawPrompt: "请扮演资深[岗位角色，如：产品专家/技术架构师]，帮我把下面这个模糊的想法：[模糊想法] 拆解成包含目标用户、核心功能、可替代方案、技术风险和本周推荐的下一步具体行动。",
    name: "岗位角色想法拆解器",
    tags: ["其他"],
    scene: "任意垂直岗位深度对话。通过角色扮演，对各种想法或业务方向进行全面拆解与分析。",
    isPinned: true,
    usageCount: 12
  },
  {
    rawPrompt: "请把下面的产品描述改写成一则适合[受众平台，如：小红书/抖音/微信公众号]发布的引流种草文案。要求整体风格具有高话题性，语气[文风基调，如：自然幽默/知性温柔/犀利好玩]，包含有冲击力的标题：[卖点精炼]，并添加5个相关的自带流量话题。",
    name: "全能多渠道社媒引流神器",
    tags: ["写作"],
    scene: "自媒体运营、跨平台软文宣发、商业产品多维度文风种草特训。",
    isPinned: true,
    usageCount: 8
  },
  {
    rawPrompt: "你是深度代码审查助手，请仔细盘查这段以[编程语言，如：React/TypeScript/Go]编写的代码。请指出其中潜在的内存泄泄露、并发锁缺陷、边界跑飞情况以及大循环下的可读性问题，最后以Markdown表格形式输出[重构建议]： [待审查的代码内容]",
    name: "多语言高吞吐代码评审大师",
    tags: ["编程"],
    scene: "全栈工程师研发互助、关键逻辑上线前白盒审计与优化策略输出。",
    usageCount: 5
  },
  {
    rawPrompt: "请帮我为主题为 [会议/演讲主题] 的活动起10个富有创意感和传播度、能在一瞬间抓住听众注意力的主标题，要求能兼顾高级感与商业诉求，副标题需明确核心意义。",
    name: "金牌方案主题起名助手",
    tags: ["写作"],
    scene: "产品发布会筹划、高端商业峰会策划、公关联盟大会起名定制。",
    usageCount: 2
  }
];
