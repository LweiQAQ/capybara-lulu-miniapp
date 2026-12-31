# 水豚噜噜点菜 · 本地开发版

Vue 3 + UniApp + TypeScript + Pinia。数据全部走 Java 后端 REST API（见 `src/api`），本地不再存业务数据，仅用 `uni.setStorageSync` 保存登录令牌。

## 启动
在项目根目录执行 `npm install`，然后 `npm run dev:mp-weixin`。用微信开发者工具导入 `dist/dev/mp-weixin`，配置自己的小程序 AppID（src/manifest.json）。依赖安装需联网。未在微信开发者工具中实测。

## 使用
我的切换本地模拟管理员后可管理菜品、确认/完成订单和查看统计。历史仅展示已完成订单。图片上传保存于本机，不会同步到服务器。“我的”切换本地模拟管理员后可管理菜品、确认/完成订单和查看统计。历史仅展示已完成订单。图片上传保存于本机，不会同步到服务器。

## 素材
`src/static/lulu/sheet.png` 为此前分区素材的原始总览图；`src/data/sprites.ts` 保存坐标，`components/LuluSprite.vue` 用 overflow 裁切显示，保留原图背景，不是透明 PNG。分区图也保存在 static/lulu。修改坐标可调整显示区域。菜品图是示意图。按钮、图表和标签使用 CSS 绘制。

## Java 联调
后端工程见 `../shuiba_lulu_miniapp-server-boot`（Spring Boot 2.7 + MyBatis-Plus + MySQL）。`src/config/env.ts` 里的 `API_BASE_URL` 指向 Java 服务（默认 `http://localhost:8080/api`）。微信开发者工具需勾选「不校验合法域名」；真机把 `localhost` 换成电脑局域网 IP。服务端会校验令牌与管理员权限；「我的」里的身份切换调用 `/auth/dev-login`，仅供本地联调，正式环境请改用 `/auth/wechat`。正式版需要合法 HTTPS 域名。
