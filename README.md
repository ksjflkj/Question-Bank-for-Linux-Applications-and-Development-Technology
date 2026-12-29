# Linux 题练

**[打开在线刷题页面](https://ksjflkj.github.io/Question-Bank-for-Linux-Applications-and-Development-Technology/)** · [下载单文件离线版](https://github.com/ksjflkj/Question-Bank-for-Linux-Applications-and-Development-Technology/raw/refs/heads/main/docs/index.html)

全国计算机等级考试三级「Linux 应用与开发技术」（科目 71）的个人离线练习工具。构建后只需一个 HTML 文件，可在电脑或手机浏览器里使用，答题数据保存在本机。

- **日常练习** · 按顺序、随机或按知识点刷题，333 道去重题，另有 260 道变式练习。
- **计时模考** · 7 套模拟卷，每套 52 题，120 分钟。交卷后显示参考成绩、解析及逐空复核入口。
- **复习** · 错题重练、收藏、全文搜索、28 篇知识笔记、进度导入导出。

[使用说明](使用说明.md) · [官方大纲](https://ncre.neea.edu.cn/xhtml1/report/2412/185-1.htm) · [官方样题](https://ncre.neea.edu.cn/xhtml1/category/1507/848-2.htm)

## 静态部署

已编译的网页位于 [docs/index.html](docs/index.html)。GitHub Pages 从 `main` 分支的 `/docs` 目录发布。其他静态托管平台也可以直接使用 `docs` 作为发布目录，无需构建命令。网页内含全部题目和参考答案，请仅用于个人非商业学习。

线上和本地文件的进度分开保存。切换时，请先在原页面右上角的「设置与数据」导出备份，再到新页面导入。导入会覆盖新页面已有的进度。

## 从源码生成网页

准备 Git、Python 3.10 或以上版本、Node.js 和 npm。首次构建需要联网。两个题源通过 Git 子模块引用，GitHub 的 Download ZIP 不含子模块内容，请使用 Git 克隆。

```sh
git clone --recurse-submodules https://github.com/ksjflkj/Question-Bank-for-Linux-Applications-and-Development-Technology.git
cd Question-Bank-for-Linux-Applications-and-Development-Technology
```

**Windows** 用户可以在克隆的目录里双击 `build.cmd`。成功后双击同目录的 **Linux刷题.html**。

**macOS 或 Linux** 用户在项目目录执行以下命令。

```sh
git submodule update --init --recursive
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
npm ci --prefix tools --ignore-scripts
.venv/bin/python -X utf8 tools/build.py
```

构建脚本同时更新本地的 `Linux刷题.html` 和发布用的 `docs/index.html`。更新源码后重新构建，将 `docs/index.html` 一同提交即可更新网站。

## 代码与测试

- `src/` 包含 HTML 模板、样式和交互逻辑。
- `tools/parse.py` 读取 Markdown 与 Word 题目，`tools/mapping.json` 保存原题号映射。
- `tools/bank.py` 整理分类、去重、校订及等价答案，`tools/build.py` 生成单文件网站。
- 构建后可选运行浏览器测试。安装 Chrome，在项目根目录执行 `npm install --prefix tools --no-save playwright`，再执行 `node tools/qa.cjs`。测试使用独立浏览器上下文。

## 题源与使用范围

本项目用于个人非商业备考。两份题源有重合，部分解析由 AI 生成，题目和评分未经官方审定。

1. [Ian-Lee01 整理的 Linux 应用与开发技术试题](https://github.com/Ian-Lee01/National-Computer-Rank-Examination-Linux-Application-and-Development-Technology) 源自[尚应锴的备考指南](https://www.bilibili.com/video/BV1Akjjz2ECr/)。作者要求仅限个人学习，禁止商用。
2. [计算机三级 Linux 备考资料](https://github.com/RenAhsAcme/NCRE-III-Linux) © 2026 刃律 RenAhsAcme。题目及笔记经摘编、校订和重排后，相应部分沿用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans) 许可。
3. [Lucide](https://github.com/lucide-icons/lucide) 的图标许可文本随网页一并生成。
