# 水豚噜噜点菜 · 小程序端

面向家庭的专属点菜小程序：**微信登录 → 创建 / 加入家庭组 → 分类点菜 → 购物车 → 下单 → 组长确认**。

- 技术栈：Vue 3 + uni-app + TypeScript + Pinia + Vite + Sass
- 目标平台：微信小程序（同时支持 H5 预览）
- 数据来源：业务数据全部走后端 REST API（`src/api`），本地只用 `uni.setStorageSync` 保存登录令牌

## 功能

| 模块 | 说明 |
| --- | --- |
| 登录 | 微信一键登录（`wx.login` 换 openid）；登录后进入「设置昵称与头像」页，昵称必填、头像可选 |
| 家庭组 | 创建家庭组（成为组长并生成 6 位邀请码）或凭邀请码申请加入 |
| 审核 | 组长在「成员管理」页通过 / 拒绝申请，可移出成员、解散家庭组 |
| 点菜 | 分类筛选、购物车加减、随机「今天吃什么」抽签 |
| 下单 | 购物车抽屉、留言、提交订单 |
| 订单 | 组长订单看板（含下单人 + 菜品明细），确认 / 完成流转；历史订单按月查看 |
| 菜品管理 | 组长新增 / 编辑 / 上下架 / 删除菜品 |
| 统计 | 本组订单总数与菜品热度排行 |
| 我的 | 头像与昵称、当前用户与组信息、邀请码、订单提醒、编辑资料、退出登录 |

权限约定：**组长**（创建组的人）可管理菜品、审核成员、流转订单；**成员**只能浏览菜品与点菜下单。

## 技术栈

| 组件 | 版本 |
| --- | --- |
| Vue | 3.4 |
| uni-app | 3.0（alpha 通道） |
| TypeScript | 5.4 |
| Pinia | 2.3 |
| Vite | 5.2 |
| Sass | 1.77 |

## 目录结构

```
src/
├── main.ts                入口：注册 Pinia、载入全局样式
├── App.vue                应用入口：启动初始化并处理登录 / 家庭组引导
├── manifest.json          小程序配置（名称 / 描述 / AppID）
├── pages.json             页面与 tabBar 配置
├── types.ts               共享类型与分类常量
├── api/                   REST 封装：request / user / group / dish / order
├── components/            DishArt / LuluSprite / OrderCard
├── config/env.ts          后端地址、超时、令牌 key、订阅模板 ID
├── data/sprites.ts        角色素材坐标（配合 LuluSprite 裁切）
├── pages/
│   ├── login/login.vue    微信一键登录
│   ├── profile/setup.vue  设置昵称与头像（昵称必填、头像可选）
│   ├── group/             家庭组：创建·加入 / 等待审核 / 成员管理
│   ├── index/index.vue    点菜首页
│   ├── order/             订单看板 / 详情 / 历史
│   ├── dish/              菜品管理 / 新增·编辑
│   ├── stats/stats.vue    统计面板
│   └── mine/mine.vue      我的（头像 / 组信息 / 邀请码 / 订单提醒）
├── stores/app.ts          Pinia store：用户·组 / 菜品 / 订单 / 购物车
├── static/lulu/           图片素材
└── styles/theme.scss      全局主题样式
```

## 快速开始

环境要求：Node.js 18+、微信开发者工具。

```bash
npm install
npm run dev:mp-weixin
```

产物输出到 `dist/dev/mp-weixin`，用微信开发者工具导入该目录即可预览。

其他脚本：

```bash
npm run build:mp-weixin   # 生产构建
npm run dev:h5            # H5 预览
npm run build:h5          # H5 构建
```

## 配置

`src/config/env.ts`

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `API_BASE_URL` | `http://localhost:8080/api` | 后端服务地址 |
| `REQUEST_TIMEOUT` | `15000` | 请求超时（毫秒） |
| `TOKEN_STORAGE_KEY` | `lulu_token` | 登录令牌的本地存储 key |
| `ORDER_TEMPLATE_ID` | 空 | 订单通知订阅消息模板 ID；留空则不显示「开启订单提醒」 |
| `DEV_MODE` | `true` | 是否显示本地联调登录入口（生产环境请置为 `false`） |

`src/manifest.json`：把 `mp-weixin.appid` 换成自己的小程序 AppID。

联调须知：微信开发者工具需勾选「不校验合法域名」；真机调试把 `localhost` 换成电脑局域网 IP；正式发布需要合法的 HTTPS 域名与已配置的微信 `AppSecret`。

## 登录与引导流程

1. 进入小程序自动调用 `wx.login` → `POST /auth/wechat` 换取令牌（登录本身不带昵称）。
2. 登录成功后若昵称为空，进入「设置昵称与头像」页：
   - 昵称：`<input type="nickname">` 唤起微信昵称键盘，1–16 个字符，**必填**；
   - 头像：`<button open-type="chooseAvatar">` 选择微信头像或相册图片，**可选**，经 `POST /users/me/avatar` 上传。
3. 根据 `/users/me` 返回的组信息决定去向：
   - 已通过审核 → 进入点菜首页
   - 申请审核中 → 进入「等待组长审核」页，可刷新状态 / 撤销申请
   - 未加入任何组 → 进入「创建 / 加入家庭组」页
4. 未进入家庭组前不能浏览菜单，入口页会自动重定向；「我的」页可随时进入「编辑资料」修改昵称与头像。
5. 开发模式下登录页提供「本地联调」按钮，直接以组长 / 成员身份登录（依赖后端 `/auth/dev-login`）。

## 接口对接

所有请求以 `API_BASE_URL` 为前缀。响应统一为 `{ code, message, data }`，由 `src/api/request.ts` 统一解析：`code !== 200` 时抛错并提示，`401` 自动清除本地令牌。

> 头像等静态资源由后端根路径 `/files/**` 提供（如 `/files/avatar/xxx.png`），**不在 `/api` 之下**。前端用 `src/config/env.ts` 的 `mediaUrl()` 把相对路径拼成完整地址（`API_ORIGIN` = `API_BASE_URL` 去掉末尾 `/api`）。

| 方法 | 路径 | 说明 | 权限 |
| --- | --- | --- | --- |
| POST | `/auth/wechat` | 微信登录 | 公开 |
| POST | `/auth/dev-login` | 本地联调登录 | 公开 |
| GET | `/users/me` | 当前用户 + 所属组 + 待审核组 | 公开 |
| PUT | `/users/me/nickname` | 设置昵称 `{ nickname }`（1–16 字），返回最新用户 | 登录 |
| POST | `/users/me/avatar` | 上传头像（multipart 字段 `file`），返回 `{ url }` | 登录 |
| POST | `/groups` | 创建家庭组（成为组长） | 登录 |
| GET | `/groups/current` | 当前家庭组 | 登录 |
| PUT | `/groups/current` | 修改组名 | 组长 |
| DELETE | `/groups/current` | 解散家庭组 | 组长 |
| POST | `/groups/join` | 凭邀请码申请加入 | 登录 |
| DELETE | `/groups/join` | 撤销加入申请 | 登录 |
| GET | `/groups/members` | 成员 + 待审核列表 | 组长 |
| PUT | `/groups/members/{userId}/approve` | 通过申请 | 组长 |
| PUT | `/groups/members/{userId}/reject` | 拒绝申请 | 组长 |
| DELETE | `/groups/members/{userId}` | 移出成员 | 组长 |
| GET | `/dishes` | 本组菜品，可带 `?enable=true` | 成员 |
| POST | `/dishes` | 新增菜品 | 组长 |
| PUT | `/dishes/{id}` | 更新菜品 | 组长 |
| PUT | `/dishes/{id}/enable` | 上下架 `{ enable }` | 组长 |
| DELETE | `/dishes/{id}` | 删除菜品 | 组长 |
| GET | `/orders` | 本组订单，可带 `?status=wait` | 成员 |
| POST | `/orders` | 下单 `{ items: [{ dishId, quantity }], message }` | 成员 |
| GET | `/orders/{id}` | 订单详情 | 成员 |
| PUT | `/orders/{id}/confirm` | 待确认 → 已确认 | 组长 |
| PUT | `/orders/{id}/finish` | 已确认 → 已完成 | 组长 |
| GET | `/orders/history` | 历史订单，可带 `?month=YYYY-MM` | 成员 |
| GET | `/stats/summary` | 统计概览 | 组长 |

## 鉴权

- 令牌：JWT（HS256），请求头 `Authorization: Bearer <token>`（兼容 `token` 头）
- 未携带令牌按未登录处理，会被重定向到登录页
- 组内角色由后端按令牌实时解析：被移出组 / 组被解散后，下次请求即失效
- 订单通知：组长在「我的」页点击「开启订单提醒」，调用 `wx.requestSubscribeMessage` 授权订阅；
  家人下单后由后端推送微信订阅消息（需配置 `ORDER_TEMPLATE_ID`）

## 素材

`src/static/lulu/sheet.png` 是素材总览图，`src/data/sprites.ts` 保存各角色与元素的坐标，`components/LuluSprite.vue` 通过 `overflow` 裁切显示对应区域。

注意：素材保留原图背景，**不是透明 PNG**；修改 `sprites.ts` 中的坐标即可调整显示范围。按钮、图表、标签等元素由 CSS 绘制。

## 相关仓库

- 小程序端：[`capybara-lulu-miniapp`](https://github.com/LweiQAQ/capybara-lulu-miniapp)（当前仓库）
- 后端服务：[`capybara-lulu-server`](https://github.com/LweiQAQ/capybara-lulu-server)（Spring Boot 2.7 + MyBatis-Plus + MySQL 8）