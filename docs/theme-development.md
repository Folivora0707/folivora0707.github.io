# 添加主题

1. 把 templates/theme.js 复制到 src/themes 下并改名，在 src/themes/index.js 注册稳定的主题 ID。菜单从注册表读取 name、description 和 cost。
2. 为新 ID 设置 CSS 自定义属性 --panel、--fg、--line、--wash、--accent，增加 .swatch 缩略图。纯换色主题可直接复用 minimal，修改 labels 自定义显示名。
3. 自定义布局实现 render，接收 scene、entry、artwork、brand 及 entries()。返回 HTML，保留快捷访问和可读的文章。图片主题按需提供 background(scene, portrait)，只返回当前场景的 URL。illustrated 用于开启冒险手册、隐藏界面和插画版内容展示。
4. 需要交互时实现 mount，接收 world、scene、signal、read、save。绑定事件时传入 signal，场景移除时清理计时器与动画。高负载模块留到用户触发后加载。
5. 更新 tests/site.mjs 的资源清单与预算。检查长文、小屏、键盘、减少动态效果、图片失败及切换后保留原内容。当前只支持随仓库发布的可信主题。

手柄只引用 assets/pad.svg。背景图禁止绘入固定文案、手柄或摸摸。招牌字体使用 Google Fonts 的 ZCOOL KuaiLe 子集，授权见 assets/sign-OFL.txt。增加标题字时用 pyftsubset 补齐子集。
