# MyGameHub 项目技术文档

> **揽星 AI 游戏中枢** — 基于 Web 的在线游戏托管与社区平台

---

## 目录

1. [项目概述](#1-项目概述)
2. [技术栈总览](#2-技术栈总览)
3. [系统架构](#3-系统架构)
4. [项目目录结构](#4-项目目录结构)
5. [数据库设计](#5-数据库设计)
6. [后端 API 文档](#6-后端-api-文档)
7. [前端功能模块](#7-前端功能模块)
8. [核心业务逻辑](#8-核心业务逻辑)
9. [开发环境搭建](#9-开发环境搭建)
10. [部署方案](#10-部署方案)

---

## 1. 项目概述

### 1.1 项目简介

MyGameHub（揽星 AI 游戏中枢）是一个全栈 Web 应用，提供在线游戏的托管、游玩、社区互动功能。平台支持管理员通过上传 ZIP 游戏包来发布游戏，用户通过浏览器即可在线游玩，同时具备评论、点赞、收藏、积分排行榜、社区论坛和创意工坊等社交功能。

### 1.2 核心功能

| 功能模块 | 说明 |
|---------|------|
| 游戏托管 | 管理员上传 ZIP 游戏包，自动解压并生成访问入口 |
| 在线游玩 | 通过 iframe 嵌入方式直接在浏览器中游玩 |
| 用户系统 | 注册/登录，JWT 认证，角色权限（普通用户/管理员） |
| 社交互动 | 点赞、收藏、评论、评分排行榜 |
| 社区论坛 | 用户发帖、讨论交流 |
| 创意工坊 | 用户提交创意想法，管理员审核 |
| 管理后台 | 游戏/评论/社区/工坊的统一管理 |
| 热度排行 | 基于多维数据的游戏热度算法 |

### 1.3 项目组成

项目采用前后端分离架构，包含两个独立子项目：

- **mygamehub-backend** — Node.js + Express 后端 API 服务
- **mygamehub-frontend** — Vue 3 前端应用（含用户端和管理后台）

---

## 2. 技术栈总览

### 2.1 前端技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Vue 3 | ^3.4.0 | 前端框架（Composition API） |
| Vite | ^5.0.0 | 构建工具与开发服务器 |
| Vue Router | ^4.2.5 | 路由管理 |
| Pinia | ^2.1.7 | 状态管理 |
| Element Plus | ^2.4.4 | UI 组件库 |
| Axios | ^1.6.2 | HTTP 请求库 |

### 2.2 后端技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Node.js | 18+ | 运行环境 |
| Express | ^4.18.2 | Web 框架 |
| Prisma | ^5.22.0 | ORM（数据库操作） |
| @prisma/client | ^5.10.0 | Prisma 客户端 |
| jsonwebtoken | ^9.0.2 | JWT 认证 |
| bcryptjs | ^2.4.3 | 密码加密 |
| multer | ^1.4.5-lts.1 | 文件上传 |
| adm-zip | ^0.5.10 | ZIP 解压 |
| canvas | ^3.2.3 | 封面图生成（辅助脚本） |
| dotenv | ^16.4.1 | 环境变量管理 |
| cors | ^2.8.5 | 跨域支持 |

### 2.3 数据库与部署

| 项目 | 说明 |
|------|------|
| 数据库 | SQLite（文件型，通过 Prisma 管理） |
| Web 服务器 | Nginx（反向代理 + 静态资源） |
| 进程管理 | PM2（Node 服务守护） |
| 操作系统 | Ubuntu 20.04+ / macOS |

---

## 3. 系统架构

### 3.1 架构图

```mermaid
graph TB
    subgraph 客户端
        Browser[浏览器]
    end

    subgraph 前端服务
        Vite[Vite Dev Server :3000]
        VueApp[Vue 3 应用]
    end

    subgraph 后端服务
        Express[Express API :3001]
        Router[路由层 routes/]
        Controllers[控制器层 controllers/]
        Middleware[中间件 middleware/]
    end

    subgraph 数据层
        Prisma[Prisma Client]
        SQLite[(SQLite dev.db)]
    end

    subgraph 静态资源
        GamesDir[public/games/]
        CoversDir[public/covers/]
    end

    Browser -->|HTTP 请求| Vite
    Vite -->|代理 /api /games /covers| Express
    VueApp --> Router
    Router --> Controllers
    Controllers --> Prisma
    Prisma --> SQLite
    Express -->|静态文件服务| GamesDir
    Express -->|静态文件服务| CoversDir
    Middleware -->|JWT 验证| Controllers
```

### 3.2 请求流转说明

- **开发环境**：浏览器访问 `http://localhost:3000`，Vite 开发服务器处理页面请求，`/api`、`/games`、`/covers` 路径通过代理转发到后端 `http://localhost:3001`
- **生产环境**：Nginx 作为反向代理，前端静态文件和后端 API 统一通过 80/443 端口访问

### 3.3 端口配置

| 服务 | 开发端口 | 说明 |
|------|---------|------|
| 前端（Vite） | 3000 | 开发服务器，绑定 `0.0.0.0` |
| 后端（Express） | 3001 | API 服务，绑定 `0.0.0.0` |

### 3.4 Vite 开发代理配置

配置文件：`mygamehub-frontend/vite.config.js`

```javascript
server: {
  port: 3000,
  host: '0.0.0.0',
  proxy: {
    '/api': 'http://localhost:3001',
    '/games': 'http://localhost:3001',
    '/covers': 'http://localhost:3001'
  }
}
```

---

## 4. 项目目录结构

### 4.1 根目录结构

```
个人网站/
├── mygamehub-backend/          # 后端项目
├── mygamehub-frontend/         # 前端项目
├── package/                    # 部署打包目录
│   ├── deploy-package/         # 部署包（backend + frontend）
│   └── game*.zip               # 游戏打包文件
├── 01_setup_server.sh          # 服务器环境初始化脚本
├── 03_nginx.conf               # Nginx 配置模板
├── deploy.sh                   # 部署脚本
├── auto-package.sh             # 自动打包脚本
├── DEPLOY.md                   # 部署指南
├── 宝塔部署指南.md              # 宝塔面板部署指南
├── 本地启动指南.md              # 本地开发启动指南
└── .gitignore
```

### 4.2 后端目录结构

```
mygamehub-backend/
├── src/
│   ├── index.js                # 应用入口，Express 配置
│   ├── routes/
│   │   └── index.js           # 路由注册（全部 API 路由）
│   ├── controllers/           # 业务控制器
│   │   ├── authController.js      # 认证（注册/登录/资料）
│   │   ├── gameController.js      # 游戏（增删改查/上传/点赞/排行）
│   │   ├── commentController.js   # 评论
│   │   ├── favoriteController.js  # 收藏
│   │   ├── scoreController.js     # 评分排行榜
│   │   ├── communityController.js # 社区论坛
│   │   └── workshopController.js  # 创意工坊
│   └── middleware/
│       └── auth.js            # JWT 认证中间件（auth + adminOnly）
├── prisma/
│   ├── schema.prisma          # 数据库模型定义
│   ├── seed.js                # 种子数据（创建管理员）
│   ├── dev.db                 # SQLite 数据库文件
│   └── *.js                   # 辅助脚本（封面生成、批量导入等）
├── public/
│   ├── games/                 # 游戏文件（按 ID 分目录）
│   └── covers/                # 游戏封面图
├── uploads/                   # 临时上传目录
├── .env                       # 环境变量
└── package.json
```

### 4.3 前端目录结构

```
mygamehub-frontend/
├── src/
│   ├── main.js               # 应用入口
│   ├── App.vue               # 根组件（布局：导航栏 + 内容 + 页脚）
│   ├── router/
│   │   └── index.js          # 路由配置与守卫
│   ├── api/
│   │   └── index.js          # Axios 封装 + API 模块
│   ├── stores/               # Pinia 状态管理
│   │   ├── user.js           # 用户状态（登录/登出/资料）
│   │   ├── game.js           # 游戏状态
│   │   └── favorite.js       # 收藏状态
│   ├── views/                # 页面组件
│   │   ├── Home.vue          # 首页（游戏列表）
│   │   ├── GameDetail.vue    # 游戏详情页
│   │   ├── Login.vue         # 登录页
│   │   ├── Register.vue      # 注册页
│   │   ├── Profile.vue       # 个人中心
│   │   ├── Leaderboard.vue   # 排行榜
│   │   ├── Community.vue     # 社区论坛
│   │   ├── Workshop.vue      # 创意工坊
│   │   └── admin/            # 管理后台
│   │       ├── AdminLayout.vue      # 后台布局
│   │       ├── AdminDashboard.vue   # 控制台
│   │       ├── AdminGames.vue       # 游戏管理
│   │       ├── AdminComments.vue    # 评论管理
│   │       ├── AdminCommunity.vue   # 社区管理
│   │       └── AdminWorkshop.vue    # 工坊管理
│   ├── components/            # 公共组件
│   │   ├── GameCard.vue      # 游戏卡片
│   │   ├── GameIframe.vue    # 游戏 iframe 容器
│   │   ├── CommentSection.vue # 评论区组件
│   │   └── UserAvatar.vue    # 用户头像
│   └── assets/
│       └── main.css          # 全局样式
├── vite.config.js            # Vite 配置
└── package.json
```

---

## 5. 数据库设计

### 5.1 数据模型概览

数据库使用 SQLite，通过 Prisma ORM 管理。共定义 7 个模型：

```mermaid
erDiagram
    User ||--o{ Comment : writes
    User ||--o{ Favorite : likes
    User ||--o{ Score : submits
    User ||--o{ CommunityPost : creates
    User ||--o{ WorkshopIdea : proposes
    Game ||--o{ Comment : has
    Game ||--o{ Favorite : has
    Game ||--o{ Score : has

    User {
        int id PK
        string username UK
        string email UK
        string password
        string role
        string avatar
        datetime createdAt
    }

    Game {
        int id PK
        string title
        string description
        string category
        string coverUrl
        string gameUrl
        int playCount
        int likeCount
        int uploaderId
        string status
        datetime createdAt
    }

    Comment {
        int id PK
        string content
        int gameId FK
        int userId FK
        datetime createdAt
    }

    Favorite {
        int id PK
        int userId FK
        int gameId FK
        datetime createdAt
    }

    Score {
        int id PK
        int score
        int gameId FK
        int userId FK
        datetime createdAt
    }

    CommunityPost {
        int id PK
        string title
        string content
        string category
        int userId FK
        datetime createdAt
        datetime updatedAt
    }

    WorkshopIdea {
        int id PK
        string title
        string description
        string category
        string status
        int userId FK
        datetime createdAt
        datetime updatedAt
    }
```

### 5.2 模型字段详解

#### User（用户）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK, 自增) | 用户 ID |
| username | String (唯一) | 用户名 |
| email | String (唯一) | 邮箱 |
| password | String | 密码（bcrypt 加密） |
| role | String | 角色：`user` / `admin` |
| avatar | String? | 头像 URL |
| createdAt | DateTime | 创建时间 |

#### Game（游戏）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK, 自增) | 游戏 ID |
| title | String | 游戏标题 |
| description | String | 游戏描述 |
| category | String | 游戏分类 |
| coverUrl | String? | 封面图路径 |
| gameUrl | String? | 游戏入口 URL |
| playCount | Int | 游玩次数（默认 0） |
| likeCount | Int | 点赞数（默认 0） |
| uploaderId | Int | 上传者用户 ID |
| status | String | 状态：`published` / 其他 |
| createdAt | DateTime | 创建时间 |

#### Comment（评论）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 评论 ID |
| content | String | 评论内容 |
| gameId | Int (FK) | 关联游戏 |
| userId | Int (FK) | 关联用户 |
| createdAt | DateTime | 创建时间 |

#### Favorite（收藏/点赞）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 收藏 ID |
| userId | Int (FK) | 关联用户 |
| gameId | Int (FK) | 关联游戏 |
| createdAt | DateTime | 创建时间 |

> 注：`userId` + `gameId` 组成唯一约束，一个用户对一个游戏只能收藏一次。

#### Score（评分）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 评分记录 ID |
| score | Int | 分数 |
| gameId | Int (FK) | 关联游戏 |
| userId | Int (FK) | 关联用户 |
| createdAt | DateTime | 创建时间 |

#### CommunityPost（社区帖子）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 帖子 ID |
| title | String | 标题 |
| content | String | 内容 |
| category | String | 分类（默认 `讨论`） |
| userId | Int (FK) | 关联用户 |
| createdAt | DateTime | 创建时间 |
| updatedAt | DateTime | 更新时间 |

#### WorkshopIdea（创意工坊）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 创意 ID |
| title | String | 创意标题 |
| description | String | 创意描述 |
| category | String | 分类（默认 `创意`） |
| status | String | 状态：`pending` / 审核状态 |
| userId | Int (FK) | 关联用户 |
| createdAt | DateTime | 创建时间 |
| updatedAt | DateTime | 更新时间 |

---

## 6. 后端 API 文档

所有 API 以 `/api` 为前缀，基础 URL：`http://localhost:3001/api`

### 6.1 认证模块

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| POST | `/api/auth/register` | 无 | 用户注册（返回 JWT） |
| POST | `/api/auth/login` | 无 | 用户登录（返回 JWT） |
| GET | `/api/auth/profile` | 需登录 | 获取当前用户资料 |
| PUT | `/api/auth/profile` | 需登录 | 更新用户资料（头像） |

**注册请求示例：**
```json
{
  "username": "newuser",
  "email": "user@example.com",
  "password": "password123"
}
```

**登录响应示例：**
```json
{
  "msg": "登录成功",
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com",
    "role": "admin",
    "avatar": null
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### 6.2 游戏模块

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| GET | `/api/games` | 无 | 获取游戏列表（支持分页/筛选/排序） |
| GET | `/api/games/all` | 管理员 | 获取全部游戏（含未发布） |
| GET | `/api/games/ranking` | 无 | 获取游戏热度排行榜 |
| GET | `/api/games/:id` | 无 | 获取游戏详情（自动增加游玩次数） |
| POST | `/api/games` | 管理员 | 创建游戏记录 |
| PUT | `/api/games/:id` | 管理员 | 更新游戏信息 |
| DELETE | `/api/games/:id` | 管理员 | 删除游戏（含文件清理） |
| POST | `/api/games/upload` | 管理员 | 上传游戏（ZIP + 封面图） |
| POST | `/api/games/:id/like` | 需登录 | 切换点赞状态 |
| GET | `/api/games/:id/like-status` | 需登录 | 查询点赞状态 |
| POST | `/api/games/:id/scores` | 需登录 | 提交游戏分数 |
| GET | `/api/games/:id/scores/top` | 无 | 获取分数排行榜 |

**游戏列表查询参数：**

| 参数 | 类型 | 说明 |
|------|------|------|
| category | String | 分类筛选（`all` 为全部） |
| search | String | 搜索关键词（标题+描述） |
| sort | String | 排序：`playCount` / `likeCount` / 默认最新 |
| page | Int | 页码（默认 1） |
| limit | Int | 每页数量（默认 12） |

**游戏上传（multipart/form-data）：**

| 字段 | 类型 | 说明 |
|------|------|------|
| title | String | 游戏标题 |
| description | String | 游戏描述 |
| category | String | 游戏分类 |
| zipFile | File | 游戏压缩包（最大 50MB） |
| coverImage | File | 封面图片 |

### 6.3 评论模块

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| GET | `/api/games/:id/comments` | 无 | 获取游戏评论列表 |
| POST | `/api/comments` | 需登录 | 添加评论 |
| DELETE | `/api/comments/:id` | 需登录 | 删除评论 |
| GET | `/api/comments/user` | 需登录 | 获取当前用户评论 |
| GET | `/api/comments/all` | 管理员 | 获取全部评论 |

### 6.4 收藏模块

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| GET | `/api/favorites` | 需登录 | 获取用户收藏列表 |
| POST | `/api/favorites` | 需登录 | 添加收藏 |
| DELETE | `/api/favorites/:gameId` | 需登录 | 取消收藏 |

### 6.5 社区模块

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| GET | `/api/community` | 无 | 获取帖子列表 |
| GET | `/api/community/all` | 管理员 | 获取全部帖子 |
| GET | `/api/community/:id` | 无 | 获取帖子详情 |
| POST | `/api/community` | 需登录 | 创建帖子 |
| PUT | `/api/community/:id` | 需登录 | 更新帖子 |
| DELETE | `/api/community/:id` | 需登录 | 删除帖子 |

### 6.6 创意工坊模块

| 方法 | 路径 | 认证 | 说明 |
|------|------|------|------|
| GET | `/api/workshop` | 无 | 获取创意列表 |
| GET | `/api/workshop/all` | 管理员 | 获取全部创意 |
| GET | `/api/workshop/:id` | 无 | 获取创意详情 |
| POST | `/api/workshop` | 需登录 | 提交创意 |
| PUT | `/api/workshop/:id` | 需登录 | 更新创意 |
| DELETE | `/api/workshop/:id` | 需登录 | 删除创意 |
| PUT | `/api/workshop/:id/status` | 管理员 | 审核创意状态 |

### 6.7 认证机制

所有需要认证的接口通过 JWT Bearer Token 验证：

```
Authorization: Bearer <token>
```

认证中间件 (`src/middleware/auth.js`) 提供两个守卫：

- `auth` — 验证 JWT 有效性，将用户信息注入 `req.user`
- `adminOnly` — 检查 `req.user.role === 'admin'`，否则返回 403

---

## 7. 前端功能模块

### 7.1 页面路由

配置文件：`src/router/index.js`

| 路径 | 组件 | 认证 | 说明 |
|------|------|------|------|
| `/` | Home.vue | 无 | 首页（游戏列表展示） |
| `/game/:id` | GameDetail.vue | 无 | 游戏详情与游玩 |
| `/login` | Login.vue | 无 | 登录页 |
| `/register` | Register.vue | 无 | 注册页 |
| `/profile` | Profile.vue | 需登录 | 个人中心 |
| `/leaderboard` | Leaderboard.vue | 无 | 排行榜 |
| `/community` | Community.vue | 无 | 社区论坛 |
| `/workshop` | Workshop.vue | 无 | 创意工坊 |
| `/admin` | AdminLayout.vue | 需管理员 | 后台管理（独立布局） |
| `/admin/games` | AdminGames.vue | 需管理员 | 游戏管理 |
| `/admin/comments` | AdminComments.vue | 需管理员 | 评论管理 |
| `/admin/community` | AdminCommunity.vue | 需管理员 | 社区管理 |
| `/admin/workshop` | AdminWorkshop.vue | 需管理员 | 工坊管理 |

### 7.2 路由守卫

```javascript
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else if (to.meta.requiresAdmin && !userStore.isAdmin) {
    next({ name: 'Home' })
  } else {
    next()
  }
})
```

- `requiresAuth` — 未登录用户重定向到登录页
- `requiresAdmin` — 非管理员用户重定向到首页
- `isAdminLayout` — 管理后台使用独立布局（无导航栏/页脚）

### 7.3 Pinia 状态管理

| Store | 文件 | 职责 |
|-------|------|------|
| userStore | `stores/user.js` | 用户登录状态、JWT Token、用户信息、角色判断 |
| gameStore | `stores/game.js` | 游戏列表数据、分类筛选状态 |
| favoriteStore | `stores/favorite.js` | 用户收藏列表管理 |

### 7.4 API 封装层

配置文件：`src/api/index.js`

- 基于 Axios 创建实例，`baseURL: '/api'`，超时 10 秒
- **请求拦截器**：自动从 `localStorage` 读取 Token 并添加到请求头
- **响应拦截器**：直接返回 `res.data`，401 状态自动清除登录态并跳转登录页

```javascript
// 请求拦截器 - 自动添加 token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  res => res.data,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    ElMessage.error(err.response?.data?.msg || '请求失败')
    return Promise.reject(err)
  }
)
```

API 按模块封装为：`authApi`、`gamesApi`、`commentsApi`、`favoritesApi`、`communityApi`、`workshopApi`

### 7.5 公共组件

| 组件 | 文件 | 说明 |
|------|------|------|
| GameCard | `components/GameCard.vue` | 游戏卡片展示（封面+标题+统计） |
| GameIframe | `components/GameIframe.vue` | 游戏 iframe 容器（全屏支持） |
| CommentSection | `components/CommentSection.vue` | 评论区组件（列表+发布） |
| UserAvatar | `components/UserAvatar.vue` | 用户头像组件（首字母生成） |

---

## 8. 核心业务逻辑

### 8.1 游戏上传流程

游戏上传是系统核心功能，处理流程如下：

```
1. 管理员提交表单（title + description + category + zipFile + coverImage）
       ↓
2. 创建 Game 数据库记录，获取 gameId
       ↓
3. 创建目录 public/games/{gameId}/
       ↓
4. 使用 AdmZip 解压游戏包到该目录
       ↓
5. 安全检查：拦截包含 ".." 或以 "/" 开头的路径遍历攻击
       ↓
6. 自动检测入口文件：
   - 优先查找 index.html
   - 其次查找任意 .html 文件
   - 默认使用 /games/{gameId}/index.html
       ↓
7. 保存封面图到 public/covers/{gameId}.{ext}
       ↓
8. 更新 Game 记录的 gameUrl 和 coverUrl 字段
       ↓
9. 清理临时文件，返回游戏数据
```

> 限制：游戏包最大 50MB

### 8.2 游戏热度排行算法

排行榜基于多维数据计算热度值，公式如下：

```
热度值 = 点赞数 × 5 + 游玩次数 × 2 + 评论数 × 10 + 分数提交数 × 3
```

| 维度 | 权重 | 说明 |
|------|------|------|
| 点赞数 | ×5 | 用户主动认可 |
| 游玩次数 | ×2 | 基础人气指标 |
| 评论数 | ×10 | 深度互动（权重最高） |
| 分数提交数 | ×3 | 游戏参与度 |

实现位于 `gameController.js` 的 `getGameRanking` 函数，支持 `limit` 参数控制返回数量（默认 20）。

### 8.3 JWT 认证流程

```
注册/登录
    ↓
bcrypt 加密密码存储 / 验证密码
    ↓
jwt.sign() 签发 Token（有效期 7 天）
    ↓
前端存储 Token 到 localStorage
    ↓
后续请求通过 Axios 拦截器自动携带 Authorization: Bearer <token>
    ↓
后端 auth 中间件验证 Token → 注入 req.user
    ↓
adminOnly 中间件检查角色权限
```

### 8.4 游戏游玩机制

游戏通过 iframe 嵌入方式运行：

- 前端 `GameIframe.vue` 组件加载 `gameUrl` 指向的 HTML
- 游戏文件存储在后端 `public/games/{id}/` 目录
- 后端通过 `express.static` 提供静态文件服务
- 访问游戏详情页时自动增加 `playCount` 游玩次数

### 8.5 点赞/收藏机制

点赞和收藏共用 `Favorite` 模型：

- **点赞**：通过 `POST /api/games/:id/like` 切换状态，同时更新 `Game.likeCount`
- **收藏**：通过收藏 API 管理 `Favorite` 记录
- 唯一约束：`@@unique([userId, gameId])` 确保一个用户对一个游戏只能有一条记录

---

## 9. 开发环境搭建

### 9.1 环境要求

| 项目 | 要求 |
|------|------|
| Node.js | 18+ |
| npm | 8+ |
| 操作系统 | macOS / Linux / Windows |

### 9.2 后端启动

```bash
cd mygamehub-backend

# 1. 安装依赖
npm install

# 2. 初始化数据库
npx prisma db push
npx prisma generate

# 3. 创建管理员账号
node prisma/seed.js

# 4. 启动开发服务
npm run dev
```

后端启动后访问：`http://localhost:3001`

### 9.3 前端启动

```bash
cd mygamehub-frontend

# 1. 安装依赖
npm install

# 2. 启动开发服务
npm run dev
```

前端启动后访问：`http://localhost:3000`

### 9.4 环境变量说明

配置文件：`mygamehub-backend/.env`

| 变量 | 默认值 | 说明 |
|------|--------|------|
| PORT | 3001 | 后端服务端口 |
| JWT_SECRET | mygamehub_jwt_secret_key_2024 | JWT 签名密钥 |
| DATABASE_URL | file:./prisma/dev.db | SQLite 数据库路径 |
| ADMIN_EMAIL | admin@example.com | 管理员邮箱 |
| ADMIN_USERNAME | admin | 管理员用户名 |
| ADMIN_PASSWORD | admin123 | 管理员密码 |

### 9.5 默认管理员账号

| 项目 | 值 |
|------|-----|
| 用户名 | admin |
| 密码 | admin123 |

> 安全提示：生产环境请务必修改默认密码和 JWT_SECRET

### 9.6 常用开发命令

```bash
# 后端
npm run dev          # 开发模式（nodemon 热重载）
npm start            # 生产模式
npm run db:push      # 同步数据库结构
npm run db:seed      # 执行种子数据

# 前端
npm run dev          # 开发服务器
npm run build        # 生产构建（输出到 dist/）
npm run preview      # 预览生产构建
```

---

## 10. 部署方案

### 10.1 服务器环境要求

| 项目 | 要求 |
|------|------|
| 操作系统 | Ubuntu 20.04+ |
| Node.js | 18+ |
| Nginx | 最新稳定版 |
| PM2 | 进程管理 |

### 10.2 生产环境构建

```bash
# 前端构建
cd mygamehub-frontend
npm install
npm run build
# 输出目录：dist/

# 后端依赖安装
cd mygamehub-backend
npm install --production
```

### 10.3 Nginx 反向代理配置要点

```nginx
# 前端静态文件
location / {
    root /path/to/mygamehub-frontend/dist;
    try_files $uri $uri/ /index.html;
}

# API 代理
location /api/ {
    proxy_pass http://127.0.0.1:3001;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}

# 游戏静态资源
location /games/ {
    proxy_pass http://127.0.0.1:3001;
}

location /covers/ {
    proxy_pass http://127.0.0.1:3001;
}
```

### 10.4 PM2 进程管理

```bash
# 启动后端服务
cd /path/to/mygamehub-backend
pm2 start src/index.js --name mygamehub-api

# 设置开机自启
pm2 save
pm2 startup

# 常用命令
pm2 restart mygamehub-api    # 重启
pm2 logs mygamehub-api       # 查看日志
pm2 stop mygamehub-api       # 停止
pm2 status                    # 查看状态
```

### 10.5 静态资源目录说明

| 目录 | 说明 |
|------|------|
| `mygamehub-backend/public/games/` | 游戏文件（按游戏 ID 分目录存储） |
| `mygamehub-backend/public/covers/` | 游戏封面图片 |
| `mygamehub-frontend/dist/` | 前端生产构建输出 |

### 10.6 部署相关文档

项目已包含以下部署指南，可参考使用：

| 文档 | 说明 |
|------|------|
| `DEPLOY.md` | 通用部署指南（服务器环境配置） |
| `宝塔部署指南.md` | 宝塔面板部署指南 |
| `本地启动指南.md` | 本地开发环境启动指南 |
| `01_setup_server.sh` | 服务器环境初始化脚本 |
| `03_nginx.conf` | Nginx 配置模板 |
| `deploy.sh` | 自动化部署脚本 |
| `auto-package.sh` | 自动打包脚本 |

---

## 附录

### A. 数据库操作命令

```bash
# 修改 schema.prisma 后同步数据库
npx prisma db push

# 重新生成 Prisma Client
npx prisma generate

# 执行种子数据
node prisma/seed.js

# 查看 Prisma Studio（可视化数据库管理）
npx prisma studio
```

### B. 项目脚本工具

后端 `prisma/` 目录包含以下辅助脚本：

| 脚本 | 说明 |
|------|------|
| `seed.js` | 创建管理员账号 |
| `seed-games.js` | 批量导入游戏数据 |
| `seed-dino.js` | 导入特定游戏 |
| `bulk-games.js` | 批量游戏操作 |
| `generate-covers.js` | 生成游戏封面 |
| `generate-styled-covers.js` | 生成样式化封面 |
| `convert-covers.js` | 封面格式转换 |

### C. 安全注意事项

1. 生产环境务必修改 `.env` 中的 `JWT_SECRET`
2. 修改默认管理员密码 `admin123`
3. 游戏上传已做路径遍历防护（拦截 `..` 和 `/` 开头路径）
4. 建议配置 HTTPS（Let's Encrypt 免费证书）
5. 定期备份 SQLite 数据库文件 `dev.db`
