# 水豚噜噜点菜 · 小程序端

两个人的专属点菜小程序。分类点菜 → 购物车 → 下单 → 确认/完成，附带随机「今天吃什么」、菜品管理与统计面板。

- 技术栈：Vue 3 + uni-app + TypeScript + Pinia + Vite + Sass
- 目标平台：微信小程序（同时支持 H5 预览）
- 数据来源：业务数据全部走后端 REST API（`src/api`），本地只用 `uni.setStorageSync` 保存登录令牌

## 功能

| 模块 | 说明 |
| --- | --- |
| 点菜 | 分类筛选、购物车加减、随机「今天吃什么」抽签 |
| 下单 | 购物车抽屉、留言、提交订单 |
| 订单 | 待确认 / 已确认 / 已完成 三态流转，历史订单按月查看 |
| 菜品管理 | 新增 / 编辑 / 上下架 / 删除（仅下架后可删除） |
| 统计 | 订单总数与菜品热度排行（按已完成订单在前端聚合） |
| 我的 | 当前用户与角色、管理员入口、身份切换 |

权限约定：读接口公开；新增/修改/删除菜品、订单流转需要管理员（`admin`）。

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
├── App.vue                应用入口，启动时拉取菜品与当前用户
├── manifest.json          小程序配置（名称 / 描述 / AppID）
├── pages.json             页面与 tabBar 配置
├── types.ts               共享类型与分类常量
├── api/                   REST 封装：request / dish / order / user
├── components/            DishArt / LuluSprite / OrderCard
├── config/env.ts          后端地址、超时、令牌存储 key
├── data/sprites.ts        角色素材坐标（配合 LuluSprite 裁切）
├── pages/
│   ├── index/index.vue    点菜首页
│   ├── order/             订单列表 / 详情 / 历史
│   ├── dish/              菜品管理 / 新增·编辑
│   ├── stats/stats.vue    统计面板
│   └── mine/mine.vue      我的
├── stores/app.ts          Pinia store：菜品 / 订单 / 购物车 / 用户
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

`src/manifest.json`：把 `mp-weixin.appid` 换成自己的小程序 AppID。

联调须知：微信开发者工具需勾选「不校验合法域名」；真机调试把 `localhost` 换成电脑局域网 IP；正式发布需要合法的 HTTPS 域名。

## 接口对接

所有请求以 `API_BASE_URL` 为前缀。响应统一为 `{ code, message, data }`，由 `src/api/request.ts` 统一解析：`code !== 200` 时抛错并提示，`401` 自动清除本地令牌。

| 方法 | 路径 | 说明 | 权限 |
| --- | --- | --- | --- |
| GET | `/health` | 健康检查 | 公开 |
| GET | `/categories` | 分类列表 | 公开 |
| POST | `/auth/dev-login` | 本地联调登录，直接换取角色令牌 | 公开 |
| POST | `/auth/wechat` | 微信登录（`code` 换 openid） | 公开 |
| GET | `/users/me` | 当前用户 `{ id, nickname, role }` | 公开 |
| GET | `/dishes` | 菜品列表，可带 `?enable=true` | 公开 |
| POST | `/dishes` | 新增菜品 | 管理员 |
| PUT | `/dishes/{id}` | 更新菜品（仅更新传入字段） | 管理员 |
| PUT | `/dishes/{id}/enable` | 上下架 `{ enable }` | 管理员 |
| DELETE | `/dishes/{id}` | 删除菜品 | 管理员 |
| GET | `/orders` | 订单列表，可带 `?status=wait` | 公开 |
| POST | `/orders` | 下单 `{ items: [{ dishId, quantity }], message }` | 公开 |
| GET | `/orders/{id}` | 订单详情 | 公开 |
| PUT | `/orders/{id}/confirm` | 待确认 → 已确认 | 管理员 |
| PUT | `/orders/{id}/finish` | 已确认 → 已完成 | 管理员 |
| GET | `/orders/history` | 历史订单，可带 `?month=YYYY-MM` | 公开 |
| GET | `/stats/summary` | 统计概览 | 管理员 |

## 鉴权

- 令牌：JWT（HS256），请求头 `Authorization: Bearer <token>`（兼容 `token` 头）
- 未携带令牌按游客处理，只读接口仍可用
- `POST /auth/dev-login`：本地联调用，直接换取 `admin` / `user` 角色的令牌
- `POST /auth/wechat`：正式登录，由 `wx.login` 的 `code` 换取 openid

## 素材

`src/static/lulu/sheet.png` 是素材总览图，`src/data/sprites.ts` 保存各角色与元素的坐标，`components/LuluSprite.vue` 通过 `overflow` 裁切显示对应区域。

注意：素材保留原图背景，**不是透明 PNG**；修改 `sprites.ts` 中的坐标即可调整显示范围。按钮、图表、标签等元素由 CSS 绘制。

## 相关仓库

- 小程序端：[`capybara-lulu-miniapp`](https://github.com/LweiQAQ/capybara-lulu-miniapp)（当前仓库）
- 后端服务：[`capybara-lulu-server`](https://github.com/LweiQAQ/capybara-lulu-server)（Spring Boot 2.7 + MyBatis-Plus + MySQL 8）
