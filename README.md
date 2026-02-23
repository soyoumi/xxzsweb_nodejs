# 🌳 信心之树

记录信心的成长，见证生命的改变。

## ✨ 主要功能

### 核心功能
| 功能 | 说明 |
|------|------|
| **查看树形界面** | 显示一棵卡通风格的树，树上有彩色果实 |
| **点击果实** | 点击树上的果实，弹出详情窗口显示日期、内容、颜色阶段 |
| **5种颜色阶段** | 青果绿→青黄→橙黄→橙红→成熟红，代表信心成长的5个阶段 |



### 管理员功能（密码：`233888`）
| 功能 | 说明 |
|------|------|
| **添加果实** | 输入日期、内容、选择颜色阶段，添加新的信心果实 |
| **编辑果实** | 点击列表中的果实可编辑修改 |
| **删除果实** | 删除不需要的果实记录 |
| **导出JSON** | 将所有果实数据导出为JSON文件备份 |
| **导入JSON** | 从JSON文件导入果实数据（支持替换或追加模式） |

### 界面元素
| 元素 | 位置 |
|------|------|
| 🍎 **果实数量统计** | 左上角固定 |
| 🔐 **管理员按钮** | 右上角固定 |
| 🌳 **树形SVG** | 页面上方居中 |
| 📝 **标题区域** | 树下方 |
| 🎨 **颜色图例** | 页面底部左侧 |
| 💡 **提示信息** | 页面底部右侧 |

## 🎨 技术特性

- **响应式设计** - 适配手机和电脑屏幕
- **页面可滚动** - 内容可上下滑动浏览
- **落叶动画** - 背景有飘落的树叶动画效果
- **果实摇摆** - 树上果实有轻微摇摆动画
- **数据持久化** - 使用 Prisma + SQLite 数据库

## 🚀 快速开始

### 环境要求
- Node.js 20 或更高版本

### 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:3005

### 生产部署

#### 使用 PM2 部署（推荐）

```bash
# 1. 安装依赖
npm install

# 2. 构建应用
npm run build

# 3. 使用 PM2 启动
pm2 start "npm start" --name xxzsweb

# 查看状态
pm2 status

# 查看日志
pm2 logs xxzsweb
```

#### PM2 常用命令

```bash
# 停止应用
pm2 stop xxzsweb

# 重启应用
pm2 restart xxzsweb

# 删除应用
pm2 delete xxzsweb

# 查看日志
pm2 logs xxzsweb --lines 50
```

## 🌐 访问地址

可以直接访问网址使用

https://chat.z.ai/space/t1sn913yhn00-art

这个是数据存储在localStorage，只要不清空浏览器缓存就不会丢失数据，但建议导出json备份数据，避免丢失数据。

当前目录文件是nodejs sqlite3方案版本，在 webhtml 是单网页文件，就是一个单html直接可用，数据存储在localStorage，只要不清空浏览器缓存就不会丢失数据，但建议导出json备份数据，避免丢失数据。

其中jscss文件夹的文件是本地存js css文件。

可在html头部更改

  <script src="./3.4.17"></script>
  <script src="./lucide.min.js"></script>

恢复

  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://unpkg.com/lucide@latest"></script>

## 🔐 管理员登录

- 密码：`233888`

## 💾 数据备份

建议定期使用管理员功能中的「导出JSON」功能备份数据，避免数据丢失。

## 🛠️ 技术栈

- **框架**: Next.js 16 + TypeScript
- **UI**: shadcn/ui + Tailwind CSS
- **数据库**: Prisma ORM + SQLite
- **进程管理**: PM2
- **Web 服务器**: Caddy

## 📁 项目结构

```
src/
├── app/                 # Next.js App Router 页面
├── components/          # React 组件
│   └── ui/             # shadcn/ui 组件
├── hooks/              # 自定义 React Hooks
└── lib/                # 工具函数和配置
```

## 📝 开发说明

### 数据库操作

```bash
# 生成 Prisma Client
npm run db:generate

# 推送数据库 schema
npm run db:push

# 数据库迁移
npm run db:migrate
```

### 代码检查

```bash
npm run lint
```

---

愿你的信心如树生长，向下扎根，向上结果！🌱
