# BuildLens · Focused new tab

![BuildLens New Tab](showcase/cover.svg)

[简体中文](README.md) · [Architecture & roadmap · 中文](DEVELOPMENT.md) · [Checks](https://github.com/wenjun-uni/buildlens-new-tab/actions/workflows/checks.yml) · **[Try it online](https://wenjun-uni-projects.wenjunzeng.chatgpt.site/demo/buildlens-new-tab/)** · [Releases](https://github.com/wenjun-uni/buildlens-new-tab/releases)

Resume a task when you open a tab. Start a focus timer, save an example and write down one small change you want to try. Optional reminders appear on selected recommendation pages while a focus session is active.

![BuildLens New Tab · Sample session](showcase/preview.png)

## Install or preview

1. Download and extract the project into a folder you will keep.
2. In desktop Chrome 102 or later, open `chrome://extensions` and enable Developer mode.
3. Choose **Load unpacked** and select the folder containing `manifest.json`. Open a new tab.

For a simpler preview, open `index.html` directly. The page and extension keep separate records. Only the extension can show reminders in other tabs.

## Test a focus session

Enter a short task, start the timer and enable reminders. Visit a supported home feed. You can allow that site for five minutes. Direct video pages, searches and unrecognized parameters pass through.

The extension uses browser storage and checks selected desktop entry URLs on Douyin, Xiaohongshu, YouTube and Bilibili. Routing changes can affect reminders. Export a private backup before clearing data or removing the extension.

Run `node tests/focus.cjs` with Node.js 22 to test simulated storage and navigation. Verify real extension permissions in Chrome. See the [Lucide license](lucide-license.txt) for icon credits.

## Related projects

[BuildLens](https://github.com/wenjun-uni/buildlens-research) · [Learn by Building](https://github.com/wenjun-uni/learn-by-building) · [All projects](https://github.com/wenjun-uni/wenjun-uni)

## License

[MIT](LICENSE) applies to the original code contributed here. Upstream code, third-party data, assets and trademarks retain their own terms.
