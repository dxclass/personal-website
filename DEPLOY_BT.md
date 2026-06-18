# 宝塔面板部署指南

## 服务器: 39.105.93.166

---

## 一、宝塔面板初始化

### 1. 登录宝塔面板
```
地址: http://39.105.93.166:8888
账号: 安装时设置的管理员账号
```

### 2. 安装必要软件
在 "软件商店" 中安装：
- **nginx** (Web服务器)
- **MySQL 5.7+** (数据库)
- **Node.js** (运行后端)

---

## 二、创建站点

### 1. 添加前端网站
- 域名: `39.105.93.166` (直接用IP)
- PHP版本: 静态
- 根目录: `/www/wwwroot/portfolio`

### 2. 添加管理后台(可选)
- 域名: `39.105.93.166:3001`
- PHP版本: 静态  
- 根目录: `/www/wwwroot/admin`

---

## 三、上传代码

### 1. 上传后端
将 `portfolio-backend/` 整个文件夹上传到服务器:
```
/www/wwwroot/portfolio-backend/
```

### 2. 上传前端个人主页
```
/www/wwwroot/portfolio/    (将 frontend/dist 内容放这里)
```

### 3. 上传管理后台
```
/www/wwwroot/admin/        (将 admin/dist 内容放这里)
```

---

## 四、配置步骤

### 1. 初始化数据库
1. 打开宝塔面板 → 数据库
2. 添加数据库: `portfolio_db`，用户名 `portfolio`，密码 `Portfolio@2024`
3. 导入 `portfolio-backend/database.sql`

### 2. 安装后端依赖
```bash
# 在服务器终端执行
cd /www/wwwroot/portfolio-backend
npm install --production
```

### 3. 使用宝塔PM2管理器
1. 在宝塔面板 → PHP项目/pm2管理器
2. 添加Node项目
3. 运行文件: `/www/wwwroot/portfolio-backend/server.js`
4. 启动项目

### 4. 配置网站(前端)
1. 网站 → 设置 → 配置文件
2. 修改nginx配置，实现/api代理

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:8080/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
}
```

### 5. 配置管理后台(可选)
同前端配置，端口改为3001

---

## 五、目录结构(宝塔)

```
/www/wwwroot/
├── portfolio/              # 前端网站
│   ├── index.html
│   ├── assets/
│   └── ...
├── portfolio-backend/      # 后端API
│   ├── server.js
│   ├── package.json
│   └── ...
├── admin/                  # 管理后台
│   ├── index.html
│   └── ...
└── uploads/               # 上传文件目录
```

---

## 六、访问地址

| 服务 | 地址 |
|------|------|
| 个人主页 | http://39.105.93.166/ |
| 管理后台 | http://39.105.93.166:3001/ |
| API接口 | http://39.105.93.166/api/ |

---

## 七、管理后台登录

- **账号**: admin
- **密码**: admin123

> ⚠️ 首次登录后请修改密码！

---

## 八、常见问题

### PM2启动失败
1. 检查Node版本是否安装: `node -v`
2. 检查依赖是否安装: `npm install`

### 数据库连接失败
1. 检查数据库是否存在
2. 检查 .env 配置的数据库账号密码

### 页面404
1. 检查网站根目录是否正确
2. 检查伪静态配置

---

## 宝塔快速部署命令(可选)

如果想用命令行快速部署:

```bash
# SSH连接服务器后执行

# 1. 安装Node.js
curl -sL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs

# 2. 创建目录
mkdir -p /www/wwwroot/portfolio

# 3. 上传文件后安装依赖
cd /www/wwwroot/portfolio-backend
npm install

# 4. 启动后端(使用pm2)
npm install -g pm2
pm2 start server.js
```

有问题随时问我！