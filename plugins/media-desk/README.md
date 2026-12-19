# Cindy 自媒体工作台

当前同步版本：3.4.0。

这是 Cindy 本地插件源码，提供账号管理、抖音创作者中心按需同步、YouTube/Bluesky 读取、TikHub 抖音和小红书搜索、对标账号快照、选题和发布预览。

## 接入 TikHub

1. 在 [TikHub 后台](https://user.tikhub.io/) 创建 API Key，勾选 `/api/v1/douyin/search/`、`/api/v1/douyin/app/v3/`、`/api/v1/xiaohongshu/app_v2/` 三个接口。
2. 打开插件设置，在「平台令牌」里选 TikHub，粘贴 Key 并保存。首次保存时 Cindy 会弹窗确认添加 `api.tikhub.io`。
3. 让 AI 调用 `tikhub_status`。这个检查免费，会返回 Key 是否有效、余额和三个接口的权限。
4. 之后可以用 `tikhub_search` 搜抖音视频或小红书笔记，用 `tikhub_benchmark` 读对标账号作品（填 sec_user_id 或 `douyin.com/user/` 主页链接）。这两个工具按次计费，每次请求前都要确认。

`network.hosts` 最多 8 条，已经被其他平台占满，所以 TikHub 走「平台令牌」连接，没有写进静态白名单。

## 安全边界

- 不提交本地 SQLite、浏览器会话、OAuth 刷新令牌或 API 密钥。
- TikHub 请求逐次确认，默认不写账号历史。
- 工作台只生成发布草稿和预览，不代替用户发布。
- 平台令牌通过 Cindy 保险库配置。

## 目录

插件清单和运行入口在 ghost.json、main.js。面板在 desk.html、desk.js、desk.css。设置页在 settings.html、settings.js。

完整安装包由 Cindy Forge 生成，不把二进制包提交到此仓库。
