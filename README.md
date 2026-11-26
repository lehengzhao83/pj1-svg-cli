# CLI SVG 编辑器 · PJ1 Phase 2

TypeScript 面向对象插件框架，支持 SVG 编辑、box 复合图形、stats/dir、树标签和 VSCode 文件标记与原生大纲。需要 Node.js 22 或更新版本（推荐 24）。

```sh
npm ci
npm run cli
```

输入 `help` 查看语法，`quit` 退出。验证：`npm run check`。

代码装配：`npm run cli`；配置装配：`npm run cli -- --config plugins.config.json`；Phase 1 基线：`npm run cli -- --no-plugins`。VSCode 扩展构建：`npm run build:extension`。

Windows 也可直接执行 `powershell -ExecutionPolicy Bypass -File .\run.ps1`。回放示例（Windows）：

```bat
npm run build
node dist/main.js < examples/flowchart.txt
```

生成的 [examples/flowchart.svg](examples/flowchart.svg) 可直接用浏览器打开。

完整架构、协作记录及验收说明见 [doc/README.md](doc/README.md)。
