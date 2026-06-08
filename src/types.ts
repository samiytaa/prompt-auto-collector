export interface PromptItem {
  id: string;
  rawPrompt: string;
  name: string;
  tags: string[];
  scene: string;
  createdAt: string;
  isPinned?: boolean;
  usageCount?: number;
}

export interface TagConfig {
  name: string;
  color: string;
}
