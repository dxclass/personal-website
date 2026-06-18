# MyGameHub 后端

个人游戏网站后端服务

## 运行步骤

1. 安装依赖
```bash
npm install
```

2. 初始化数据库
```bash
npx prisma db push
npx prisma generate
node prisma/seed.js
```

3. 启动服务
```bash
npm run dev
```

## 管理员账号
- 用户名: admin
- 密码: admin123

## API 端点
- POST /api/auth/register - 注册
- POST /api/auth/login - 登录
- GET /api/games - 游戏列表
- GET /api/games/:id - 游戏详情
- POST /api/games/upload - 上传游戏(管理员)
