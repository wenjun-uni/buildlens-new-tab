# BuildLens 新标签页

![BuildLens New Tab](showcase/cover.svg)

[English](README.en.md) · [架构、开发与路线图](DEVELOPMENT.md) · [自动测试](https://github.com/wenjun-uni/buildlens-new-tab/actions/workflows/checks.yml) · **[在线演示](https://wenjun-uni-projects.wenjunzeng.chatgpt.site/demo/buildlens-new-tab/)** · [发布版本](https://github.com/wenjun-uni/buildlens-new-tab/releases)

打开浏览器时，先看到上次留下的任务和下一步动作。配合专注计时、案例拆解、收藏和实践记录，把浏览时发现的线索变成自己的小实验。

![BuildLens New Tab · 示例画面](showcase/preview.png)

## 安装

1. 下载仓库压缩包并解压到固定目录，或克隆仓库。
2. 用桌面 Chrome 102 或更高版本打开 `chrome://extensions`，启用开发者模式。
3. 选择「加载已解压的扩展程序」，打开包含 `manifest.json` 的仓库根目录。新建一个标签页即可使用。

只想体验任务、计时与案例功能，可以直接用浏览器打开 `index.html`。网页版与扩展版的记录互相独立，网页模式无法在其他标签页提醒你。

## 第一次使用

- 编辑首页任务，写下一个几分钟就能做完的动作，再开始计时。
- 专注期间可以开启首页提醒。进入支持的推荐入口时，会先出现当前任务，可选择对该网站放行 5 分钟。
- 遇到有用的案例，保存链接并记录你准备尝试的改动。个人设置里可以导出或恢复备份。

## 数据与权限

任务和笔记保存在当前浏览器。扩展使用本机存储权限，在抖音、小红书、YouTube、哔哩哔哩的部分桌面入口检查地址和专注期限。它不读取聊天或浏览历史。搜索结果、视频详情与不认识的参数会直接放行。网站路径变化可能使提醒失效。

停用时到扩展管理页关闭开关。卸载或清除数据前请先导出备份，不要把备份提交到仓库。内置案例的外部链接仅用于查阅原文，网站内容可能变化。图标授权见 [Lucide 许可](lucide-license.txt)。

## 验证

使用 Node.js 22 运行 `node tests/focus.cjs`。测试模拟 Chrome 存储和页面跳转，覆盖入口匹配、限时放行、结束专注和异常状态。完整权限流程仍需在 Chrome 中手动检查。

## 相关项目

[BuildLens](https://github.com/wenjun-uni/buildlens-research) · [Learn by Building](https://github.com/wenjun-uni/learn-by-building) · [作品目录](https://github.com/wenjun-uni/wenjun-uni)

## 许可范围

本项目的原创代码采用 [MIT 许可](LICENSE)。上游代码、第三方数据、素材和商标分别遵循原有条款。
