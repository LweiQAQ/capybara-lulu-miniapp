# AGENTS.md · 水豚噜噜点菜（小程序端）

本文件是本仓库对 AI 编码代理的**强制工作约定**，优先级高于默认行为。违反即视为出错。

## 1. 先出方案，确认后再动手（强制）

每次准备新增 / 修改代码之前，**必须先输出「方案」并等待用户明确确认**。方案至少包含：

1. **改动文件清单**：新增 / 修改 / 删除，逐条列出具体路径。
2. **实现思路**：数据模型、接口、状态流转、依赖变化、影响范围。
3. **样式 / 交互方案**：涉及 UI 时说明布局、样式、文案、交互反馈与异常提示。

输出方案后**停下来等待确认**（如「可以 / 开始 / 动手 / OK」）才能改代码。

**严禁**：
- 方案还没有确认就直接动手改代码；
- 一边描述方案一边改代码。

未被要求的改动不要做，不要顺手重构无关代码。

## 2. 需求不明确，先提问

存在歧义、信息缺失，或存在多种合理实现时，**先提问澄清**，不要自行假设后开做。提问时可给出推荐选项（标注「推荐」）供用户选择。

## 3. 完成后：先给提交信息，再问是否提交

代码改完后：

1. 列出建议的 **git 提交信息文本**（标题 + 必要正文）；
2. 询问用户是否提交；
3. **只有用户明确同意**（如「提交 / 是」）后才执行 `git add` / `commit` / `push`，不得自动提交。

提交信息使用中文，前缀参考：`feat` / `fix` / `docs` / `refactor` / `chore`。只提交与本次任务相关的文件。

## 4. 同步更新文档

每次更新后评估文档是否需要同步（功能、接口、配置、目录结构、权限、文案等变化）。需要时一并修改，至少考虑：

- `README.md`
- `docs/` 下的说明文档

## 5. 验证要求

改完前端后至少做静态校验（本机 `uni` 构建会崩，勿依赖）：

- SFC 编译：用 `@vue/compiler-sfc` 对每个 `.vue` 做 `parse` + `compileScript` + `compileTemplate`；
- 样式：用 `sass` 编译 `src/styles/theme.scss` 与各页 `<style lang="scss">`；
- 类型：对纯 `.ts` 文件用 `node_modules/.bin/tsc.cmd --noEmit --strict --target ESNext --module ESNext --moduleResolution Bundler --lib ESNext,DOM --types @dcloudio/types <files>`（`.vue` 文件无法用 tsc 校验，需用 vue-tsc 或 SFC 编译替代）；
- `src/pages.json` 必须是合法 JSON。

## 项目速览

- 定位：面向家庭的点菜小程序。微信登录 → 创建 / 加入家庭组（组长审核）→ 组内点菜下单。
- 技术栈：Vue 3 + uni-app（alpha）+ TypeScript + Pinia + Vite + Sass。
- 关键目录：`src/api`（REST 封装）、`src/stores/app.ts`（用户/组/菜品/订单/购物车）、`src/config/env.ts`（后端地址与开关）、`src/pages`（页面）。
- 权限模型：`owner`（组长，创建组的人）可管理菜品 / 审核成员 / 流转订单；`member` 只能点菜下单；未入组前会被引导页拦截。
- 关键配置：`API_BASE_URL`、`ORDER_TEMPLATE_ID`（订阅消息模板，留空则不显示提醒入口）、`DEV_MODE`（开发模式联调入口）。
- 开发脚本：`npm run dev:mp-weixin` / `npm run build:mp-weixin` / `npm run dev:h5`。
- 后端仓库：[`capybara-lulu-server`](https://github.com/LweiQAQ/capybara-lulu-server)，服务地址默认 `http://localhost:8080/api`。
- 约定：改动前端接口调用时，必须与后端 `src/api` 契约保持一致（响应体 `{ code, message, data }`，`id`/雪花主键为字符串，时间为毫秒时间戳）。
- 文件行尾统一使用 **LF**，编码 UTF-8（无 BOM）。