# SVG Phase 2 Tools

在项目根目录 `npm ci && npm run build:extension`。
使用 VSCode 扩展开发宿主加载本目录：
`code --new-window --extensionDevelopmentPath="<本目录绝对路径>" "<本目录>/examples"`。

Explorer 中 .svg 普通文件显示 []；打开 SVG 在原生 Outline 查看层级，点击节点定位，编辑自动更新。不完整 XML 返回空大纲。
若显示图片预览，请通过 Open With → Text Editor 打开 SVG 文本；工作区也可配置 `"workbench.editorAssociations": {"*.svg": "default"}`。
源码无文件改写行为。完整分析与真实截图见 ../doc/README.md。
