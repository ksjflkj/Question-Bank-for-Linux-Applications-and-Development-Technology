---
name: Linux 题练
description: 面向三级 Linux 考试的离线练习与模考界面
colors:
  bg: '#f5f7fb'
  surface: '#fff'
  ink: '#19263e'
  muted: '#5b6a83'
  soft: '#f3f6fb'
  stroke: '#e1e7f0'
  border: '#dce2ec'
  blue: '#355de8'
  hover: '#264ad1'
  wash: '#edf2ff'
  green: '#0e7957'
  greenbg: '#e4f7ee'
  red: '#c33b50'
  redbg: '#fff0ef'
  sky: '#e6efff'
  gold: '#a06100'
  action-hover: '#274bca'
  action-disabled: '#5879e5'
typography:
  display: {fontFamily: '"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif', fontSize: 26px, fontWeight: 700, lineHeight: 1.4, letterSpacing: -0.6px}
  headline: {fontFamily: '"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif', fontSize: 20px, fontWeight: 600, lineHeight: 1.85}
  title: {fontFamily: '"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif', fontSize: 17px, fontWeight: 650, lineHeight: 1.55}
  body: {fontFamily: '"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif', fontSize: 15px, fontWeight: 400, lineHeight: 1.55}
  option: {fontFamily: '"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif', fontSize: 17px, fontWeight: 400, lineHeight: 1.45}
  label: {fontFamily: '"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif', fontSize: 14px, fontWeight: 600, lineHeight: 1.55}
  action: {fontFamily: '"Segoe UI","PingFang SC","Microsoft YaHei",system-ui,sans-serif', fontSize: 15px, fontWeight: 500, lineHeight: 1.45}
  code: {fontFamily: 'Consolas,"SFMono-Regular","Courier New",monospace', fontSize: 15px, fontWeight: 400, lineHeight: 1.75}
rounded:
  tag: 6px
  cell: 7px
  button: 8px
  field: 9px
  option: 11px
  compact: 13px
  sheet: 16px
spacing:
  icon: 8px
  grid: 10px
  row: 12px
  options: 14px
  rail: 18px
  column: 24px
components:
  button-primary: {backgroundColor: '{colors.blue}', textColor: '{colors.surface}', rounded: '{rounded.button}', padding: 9px 18px, height: 44px, typography: '{typography.action}'}
  button-primary-hover: {backgroundColor: '{colors.action-hover}'}
  button-primary-disabled: {backgroundColor: '{colors.action-disabled}'}
  button-line: {backgroundColor: '{colors.surface}', textColor: '{colors.ink}', rounded: '{rounded.button}', padding: 9px 18px, height: 44px, typography: '{typography.action}'}
  button-quiet: {textColor: '{colors.muted}', rounded: '{rounded.button}', padding: 6px 10px}
  button-icon: {textColor: '{colors.muted}', rounded: '{rounded.button}', size: 36px}
  navigation: {textColor: '{colors.muted}', height: 74px}
  navigation-selected: {textColor: '{colors.blue}'}
  mode-selected: {backgroundColor: '{colors.surface}', textColor: '{colors.blue}', rounded: '{rounded.cell}', padding: 0 15px, height: 35px}
  type: {backgroundColor: '{colors.wash}', textColor: '{colors.blue}', rounded: '{rounded.tag}', padding: 4px 11px, typography: '{typography.label}'}
  paper: {backgroundColor: '{colors.surface}', textColor: '{colors.ink}', rounded: '{rounded.sheet}', padding: 30px 35px 27px}
  option: {textColor: '{colors.ink}', rounded: '{rounded.option}', padding: 14px 19px, typography: '{typography.option}'}
  option-chosen: {backgroundColor: '{colors.wash}', textColor: '{colors.blue}'}
  option-right: {backgroundColor: '{colors.greenbg}', textColor: '{colors.green}'}
  option-wrong: {backgroundColor: '{colors.redbg}', textColor: '{colors.red}'}
  answer: {backgroundColor: '{colors.surface}', textColor: '{colors.ink}', rounded: '{rounded.field}', padding: 11px 14px}
  matrix: {backgroundColor: '{colors.surface}', textColor: '{colors.ink}', rounded: '{rounded.sheet}', padding: 20px 23px 22px}
  cell: {backgroundColor: '{colors.soft}', textColor: '{colors.muted}', rounded: '{rounded.cell}', height: 36px}
  cell-current: {backgroundColor: '{colors.wash}', textColor: '{colors.blue}'}
---

# Linux 题练

## Overview

**纸质答题卡**

题号与题干首行对齐，选项整行可点。答题卡沿用相同的编号，方便回看和查漏。

冷灰底衬出白色答题区。像素企鹅留在进度条上方，给题目和解析留足阅读空间。

- 通栏选项，圆形字母标记。
- 蓝色标出当前题，红绿配合图标显示判题结果。
- 手机用底栏打开答题卡。

## Colors

- 主色用钴蓝。当前栏目、题号与已选答案共用蓝色，浅蓝底标出选择范围。
- 松绿和朱红分别表示答对和答错。收藏后星标填黄，文字转为琥珀色。
- 墨蓝用于正文，灰蓝用于来源和提示。分隔线比输入框边线更浅。
- 上方色值取自浅色主题。深色主题沿用同名变量，主按钮和终端标志始终用钴蓝底白字。

## Typography

中文优先使用苹方或微软雅黑，英文优先使用 Segoe UI。题干比选项更粗，续行与题干文字左对齐。数字使用等宽数字样式。命令、代码块和填空输入用等宽字体，保留空格和换行。

## Layout

- 内容居中，宽度取视口的 92%，上限 1144px。练习页右栏宽 320px，知识速查左栏宽 270px。两栏间距共用 column。
- 视口宽度不超过 1050px 时，练习右栏收至 290px，间距收至 18px。到 930px 时隐藏主导航图标。
- 到 820px 时切换单列。导航另起一行，答题卡从底栏弹出，底栏留出系统安全区。
- 到 580px 时两侧各留 14px，题干用 18px，选项文字用 15px。到 370px 时隐藏等级标签和部分操作图标。

## Elevation & Depth

纸面只投浅影，深色模式去掉纸面阴影。练习模式的选中项略微浮起。弹窗使用深色遮罩和宽阴影，题目解析直接在选项下展开。系统要求减少动态效果时关闭动画和过渡。

## Shapes

面板和弹窗的圆角最大，选项次之。题型标签、题号格和按钮使用较小圆角。选项字母保持正圆，长文字换行时不挤压字母。

## Components

- 主导航用底线标出当前栏目，练习模式用分段按钮。键盘焦点用外移 3px 的蓝色描边。
- 选择答案后显示勾号。提交前以“提交答案”为主操作，提交后将重点移至“下一题”，保留“重做本题”。
- 填空框聚焦时显示蓝边和浅蓝外圈。提交后转为只读，按空展示判定与参考答案。
- 答题卡每页最多 25 题，分五列排列。当前题加蓝色内描边，保留原有的判题底色。

## Do's and Don'ts

- 保持题号、选项字母和操作栏位置稳定。
- 为答题结果同时提供文字和图标。
- 模考交卷前不要显示正误或解析。
- 不要截断题干中的长路径和命令。
