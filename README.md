# CareerPilot｜大学生求职规划 Web 原型

个人参赛作品，使用 React、TypeScript、Vite 和 Tailwind CSS 开发，用 Qoder 辅助实现。演示流程：岗位分析 → 技能自评 → 学习路线。

## 功能
- 输入岗位描述，按技能词库和规则识别要求。
- 根据自评生成学习建议；浏览器本地保留最近 30 条分析，支持 Markdown 导出。
- 默认使用本地规则引擎，不需要 API 密钥；不包含账号同步或已部署的大模型后端。

## 本地运行
```sh
npm ci
npm run dev
```
打开 Vite 输出的本地地址，进入「岗位分析」。构建用 `npm run build`。

作品集版本使用静态插图替代原首页的第三方视频。
