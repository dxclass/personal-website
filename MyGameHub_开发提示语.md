# 个人游戏网站 - AI开发提示语

你需要开发一个完整的个人游戏网站，用于展示和游玩自己制作的网页小游戏。网站需提供游戏上传、管理、评论、收藏、排行榜等常用功能。请遵循以下技术规范实现**后端服务**和**前端网站**的全部代码。

## 一、项目概述

- **项目名称**：MyGameHub
- **目标用户**：网站管理员（自己）和普通访客
- **核心功能**：
  - 浏览游戏列表，点击进入游戏详情页（嵌入iframe游玩）
  - 用户注册/登录，支持点赞、评论、收藏游戏
  - 游戏内分数提交，每个游戏有独立排行榜
  - 管理员后台（上传/编辑/删除游戏，管理评论）

## 二、技术栈要求

### 后端

- 运行环境：Node.js (v18+)
- 框架：Express
- 数据库：SQLite（配合Prisma ORM）
- 认证：JWT（Access Token）
- 密码加密：bcrypt
- 文件上传：multer，支持.zip解压（使用adm-zip）
- 跨域：cors

### 前端

- 框架：Vue 3 (Composition API)
- 构建工具：Vite
- UI库：Element Plus
- 状态管理：Pinia
- HTTP请求：Axios
- 路由：Vue Router
- 样式：CSS + 响应式布局

### 目录结构建议

```
mygamehub/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── utils/
│   │   └── index.js
│   ├── uploads/ (游戏压缩包临时存放)
│   ├── public/games/ (存放解压后的游戏文件)
│   └── .env
└── frontend/
    ├── src/
    │   ├── views/
    │   ├── components/
    │   ├── stores/
    │   ├── router/
    │   ├── api/
    │   └── App.vue
    └── vite.config.js
```

## 三、数据库设计（Prisma Schema）

```prisma
model User {
  id        Int       @id @default(autoincrement())
  username  String    @unique
  email     String    @unique
  password  String
  role      String    @default("user") // "user" 或 "admin"
  avatar    String?   // 头像URL，可选
  createdAt DateTime  @default(now())
  comments  Comment[]
  favorites Favorite[]
  scores    Score[]
}

model Game {
  id          Int       @id @default(autoincrement())
  title       String
  description String
  category    String    // 分类：休闲/动作/益智等
  coverUrl    String    // 封面图URL
  gameUrl     String    // 游戏访问路径，如 /games/1/index.html
  playCount   Int       @default(0)
  likeCount   Int       @default(0)
  uploaderId  Int       // 上传者用户ID
  status      String    @default("published") // published/removed
  createdAt   DateTime  @default(now())
  comments    Comment[]
  favorites   Favorite[]
  scores      Score[]
}

model Comment {
  id        Int      @id @default(autoincrement())
  content   String
  gameId    Int
  userId    Int
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id])
  game      Game     @relation(fields: [gameId], references: [id])
}

model Favorite {
  id        Int      @id @default(autoincrement())
  userId    Int
  gameId    Int
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id])
  game      Game     @relation(fields: [gameId], references: [id])
  @@unique([userId, gameId])
}

model Score {
  id        Int      @id @default(autoincrement())
  score     Int
  gameId    Int
  userId    Int
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id])
  game      Game     @relation(fields: [gameId], references: [id])
}
```

## 四、功能需求与API设计

### 1. 用户认证

| 方法 | 端点 | 说明 | 权限 |
|------|------|------|------|
| POST | /api/auth/register | 注册（username, email, password） | 公开 |
| POST | /api/auth/login | 登录（返回JWT和用户信息） | 公开 |
| GET | /api/auth/profile | 获取当前用户信息 | 需Token |

### 2. 游戏管理

| 方法 | 端点 | 说明 | 权限 |
|------|------|------|------|
| GET | /api/games | 分页获取游戏列表（支持查询：category, search, sort=playCount/likeCount） | 公开 |
| GET | /api/games/:id | 获取单个游戏详情（同时增加playCount计数） | 公开 |
| POST | /api/games | 创建游戏（基本信息，不包括上传文件） | 仅管理员 |
| PUT | /api/games/:id | 更新游戏信息 | 仅管理员 |
| DELETE | /api/games/:id | 删除游戏（同时删除public/games下对应文件夹） | 仅管理员 |
| POST | /api/games/upload | 上传游戏ZIP包和封面图（multipart/form-data：zipFile, coverImage）<br>后端解压至public/games/{gameId}/，设置gameUrl为/games/{gameId}/index.html | 仅管理员 |
| POST | /api/games/:id/like | 点赞/取消点赞（切换） | 需Token |
| GET | /api/games/:id/like-status | 获取当前用户点赞状态 | 需Token |

### 3. 评论功能

| 方法 | 端点 | 说明 | 权限 |
|------|------|------|------|
| GET | /api/games/:id/comments | 获取游戏评论列表（最新在前） | 公开 |
| POST | /api/comments | 添加评论（body: gameId, content） | 需Token |
| DELETE | /api/comments/:id | 删除评论（仅本人或管理员） | 需Token |

### 4. 收藏功能

| 方法 | 端点 | 说明 | 权限 |
|------|------|------|------|
| GET | /api/favorites | 获取当前用户收藏的游戏列表 | 需Token |
| POST | /api/favorites | 收藏游戏（body: gameId） | 需Token |
| DELETE | /api/favorites/:gameId | 取消收藏 | 需Token |

### 5. 分数与排行榜

| 方法 | 端点 | 说明 | 权限 |
|------|------|------|------|
| POST | /api/games/:id/scores | 提交分数（body: { score }） | 需Token |
| GET | /api/games/:id/scores/top | 获取分数排行榜（limit=10，降序） | 公开 |

## 五、前端页面与组件

### 页面清单

1. **首页（/）**：游戏网格卡片展示，带分类筛选、搜索框，无限滚动分页。

2. **游戏详情页（/game/:id）**：
   - 游戏标题、封面、描述、点赞数、播放数
   - 内嵌iframe（宽100%，高500px，src指向gameUrl）
   - 评论列表（显示用户名、内容、时间），可添加/删除评论
   - 收藏按钮，点赞按钮
   - 排行榜（展示前10名分数与用户名）
   - 分数提交集成：监听来自iframe的message事件，协议为：
   ```json
   { "type": "SUBMIT_SCORE", "payload": { "score": 123 } }
   ```
   收到后调用后端API提交分数，并提示结果。

3. **登录/注册页（/login, /register）**：表单验证，成功后跳转回原页面。

4. **个人中心（/profile）**：
   - 显示用户信息，可修改头像（仅展示URL上传）
   - 我的收藏列表
   - 我的评论列表

5. **管理后台（/admin）**：仅管理员可见
   - 游戏列表管理（编辑、删除）
   - 上传新游戏（标题、描述、分类、上传ZIP包、上传封面）
   - 评论管理（查看所有评论，可删除）

6. **排行榜独立页（/leaderboard）**：选择游戏，展示该游戏排行榜（可选）

### 关键组件

- **GameCard.vue**：游戏封面、标题、点赞数、播放数
- **CommentSection.vue**：评论输入与列表
- **GameIframe.vue**：嵌入游戏，处理postMessage通信

### 状态管理（Pinia Store）

- **userStore**：用户信息、登录状态、token管理
- **gameStore**：游戏列表、当前游戏详情
- **favoriteStore**：收藏列表与操作

## 六、实现要点与注意事项

### 1. 文件上传与安全

- 限制ZIP包大小不超过50MB，只允许包含.html,.js,.css,.png,.jpg,.json等静态资源文件。
- 解压前检查ZIP内文件路径，防止目录遍历攻击。
- 生成唯一游戏ID作为文件夹名，覆盖前先删除旧文件夹。
- 封面图片保存到public/covers/{gameId}.jpg，并记录URL。

### 2. 权限中间件

```javascript
// authMiddleware.js
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ msg: '未授权' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'token无效' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ msg: '需要管理员权限' });
  next();
};
```

### 3. 前端API封装（axios拦截器自动添加token）

### 4. 游戏与网站通信安全

- 在游戏详情页中，验证message来源（origin限制为当前网站域名）。
- 提交分数前检查用户是否登录，未登录提示登录。

游戏内发送消息示例：

```javascript
// 游戏内部（只需包含在您的html游戏中）
window.parent.postMessage({ type: 'SUBMIT_SCORE', payload: { score: 100 } }, '*');
```

### 5. 初始化数据

- 启动时使用Prisma migrate，创建数据库。
- 自动创建第一个管理员用户（用户名: admin, 密码: admin123，可在.env中配置）。

## 七、部署与环境变量

创建.env文件：

```
PORT=3000
JWT_SECRET=your_jwt_secret_here
DATABASE_URL="file:./dev.db"
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
```

启动命令：

- 后端：npm run dev（nodemon）
- 前端：npm run dev（Vite代理API请求到后端3000端口）

## 八、交付物清单

请生成以下完整代码，并附带清晰的README.md说明运行步骤：

1. 后端完整代码（所有路由、控制器、中间件，Prisma配置）
2. 前端完整代码（所有页面、组件、路由、Store，API服务）
3. 数据库迁移脚本（Prisma schema）
4. package.json文件（包含所有依赖）
5. 一个示例小游戏（简单的点击得分游戏，用于演示分数提交功能，放在/games/demo/index.html）

## 九、扩展要求（加分项）

- 响应式设计，移动端适配良好
- 深色/浅色模式切换
- 游戏播放次数统计实时更新
- 前端路由懒加载

请严格按照以上需求开发，确保代码可以直接运行并提供可访问的网站。在开发过程中，注意错误处理，并返回有意义的HTTP状态码。