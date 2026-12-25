// Local editorial content, shared by every theme. Keep IDs stable for published links.
export const profile = 'https://github.com/Folivora0707'
export const repository = profile + '/folivora0707.github.io'
export const sections = ['gallery', 'lab', 'archive']
export const labels = {
  town: '主城',
  gallery: '成果',
  lab: '探索',
  archive: '记录',
  hill: '启程之丘',
}
export const content = {
  gallery: [
    {
      id: 'foli',
      title: 'Foli',
      summary: '个人创作空间',
      cover: 'assets/cover.webp',
      paragraphs: [
        '你好，我是 Foli，一名用 Unity 和 C# 做游戏的开发者。这里收集我在工作之外做的小游戏、工具和技术实验。',
        '这座城是第一件作品。每座建筑都是一个入口，点击公会的委托板可以查看作品，到工坊试试新点子，去图书馆翻阅版本记录。',
        '同一份内容也能换一种方式浏览。打开手柄菜单，试试极夜或晨曦，再切回冒险世界。',
      ],
      links: [
        { text: '查看源码', href: repository },
        { text: '开发日志', href: '#/archive' },
      ],
    },
  ],
  lab: [],
  archive: [
    {
      id: '0.1.0',
      title: '初见',
      summary: 'v0.1.0',
      paragraphs: [
        '从山坡走进城镇，终于看清了城里的三座建筑。公会挂出了第一张委托，工坊的实验台还空着，图书馆先收下了这两篇日志。',
        '为了让手机也能看到街道两边，竖屏时可以左右滑动。赶时间的话，左上角的手柄可以直接带你去目的地。',
        '摸摸在城里找到了几处打盹的好地方。试着多点它几次，看看它有什么想说的。',
      ],
      links: [{ text: '回到主城', href: '#/town' }],
    },
    {
      id: '0.0.1',
      title: '启程',
      summary: 'v0.0.1',
      paragraphs: [
        '旧博客封存之后，Foli 从一幅山坡上的插画开始。那时站在树下，远处能看见城墙和红屋顶，只有一句「敬请期待」。',
        '第一版为横屏和竖屏分别做了构图。今天仍然可以从城门回到这片山坡。',
      ],
      links: [{ text: '去启程之丘', href: '#/hill' }],
    },
  ],
}

export function readRoute(hash) {
  const [key, id] = hash.replace(/^#\/?/, '').split('/')
  const scene = Object.hasOwn(labels, key) ? key : 'town'
  const entry = sections.includes(scene) ? content[scene].find((item) => item.id === id) : undefined
  return { scene, entry }
}
