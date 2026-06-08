# 提示词自动收集分类器

收集、分类、检索和复用提示词的前端应用。

## 功能

- 导入提示词并自动生成名称、分类和场景
- 支持搜索、筛选、置顶、编辑、删除和导出
- 支持变量填充与场景推荐
- 可选接入 OpenAI 兼容接口增强分类效果

## 开发

```bash
npm install
npm run dev
```

## 部署

第一次部署前，先到 GitHub 仓库的 `Settings` -> `Pages`，将 `Build and deployment` 的 `Source` 设置为 `GitHub Actions`。

推送到 `main` 后，GitHub Actions 会删除旧 `dist`、重新构建，并发布到 GitHub Pages。
