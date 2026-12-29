# Linux 题练

全国计算机等级考试三级「Linux 应用与开发技术」（科目 71）的个人离线练习工具。构建后只需一个 HTML 文件，可在电脑或手机浏览器里使用，答题数据保存在本机。

- **日常练习** · 按顺序、随机或按知识点刷题，333 道去重题，另有 260 道变式练习。
- **计时模考** · 7 套模拟卷，每套 52 题，120 分钟。交卷后显示参考成绩、解析及逐空复核入口。
- **复习** · 错题重练、收藏、全文搜索、28 篇知识笔记、进度导入导出。

[使用说明](使用说明.md) · [官方大纲](https://ncre.neea.edu.cn/xhtml1/report/2412/185-1.htm) · [官方样题](https://ncre.neea.edu.cn/xhtml1/category/1507/848-2.htm)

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

生成的网页已内嵌题库、图标和样式，使用时不需要服务器。移动文件或更换浏览器前，请在网页右上角设置中导出进度。

## 代码与测试

- `src/` 包含 HTML 模板、样式和交互逻辑。
- `tools/parse.py` 读取 Markdown 与 Word 题目，`tools/mapping.json` 保存原题号映射。
- `tools/bank.py` 整理分类、去重、校订及等价答案，`tools/build.py` 生成单文件网站。
- 构建后可选运行浏览器测试。安装 Chrome，在项目根目录执行 `npm install --prefix tools --no-save playwright`，再执行 `node tools/qa.cjs`。测试使用独立浏览器上下文。

## 题源与使用范围

本项目用于个人非商业备考。两份题源有重合，部分解析由 AI 生成，题目和评分未经官方审定。公开仓库只包含源码、整理规则与题源引用，生成的完整题库网页请留在本地使用。

1. [Ian-Lee01 整理的 Linux 应用与开发技术试题](https://github.com/Ian-Lee01/National-Computer-Rank-Examination-Linux-Application-and-Development-Technology) 源自[尚应锴的备考指南](https://www.bilibili.com/video/BV1Akjjz2ECr/)。作者要求仅限个人学习，禁止商用。
2. [计算机三级 Linux 备考资料](https://github.com/RenAhsAcme/NCRE-III-Linux) © 2026 刃律 RenAhsAcme。题目及笔记经摘编、校订和重排后，相应部分沿用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans) 许可。
3. [Lucide](https://github.com/lucide-icons/lucide) 的图标许可文本随网页一并生成。
