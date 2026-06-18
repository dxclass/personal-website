# 个人网站部署指南

## 部署服务器: 39.105.93.166

---

## 一键部署脚本

```bash
# 1. 上传项目到服务器
# 将工作区的文件复制到服务器 /var/www/portfolio/

# 2. 执行环境部署（已完成）
# 使用 01_setup_server.sh 安装 Nginx, Node.js, MySQL
```

---

## 手动部署步骤

### 1. 环境要求

- Node.js 18.x
- MySQL 5.7+
- Nginx
- 系统: Ubuntu 20.04+

### 2. 上传项目文件

```bash
# 在服务器上创建目录
mkdir -p /var/www/portfolio/{frontend,admin,backend}

# 上传构建后的文件
# - 前端: /var/www/portfolio/frontend/ (Vue3 build输出)
# - 后端: /var/www/portfolio/backend/ (Node.js项目)
# - 管理后台: /var/www/portfolio/admin/ (Vue3 build输出)
```

### 3. 安装依赖

```bash
# 后端依赖
cd /var/www/portfolio/backend
npm install --production

# 前端构建（开发环境可跳过）
cd /var/www/portfolio/frontend
npm install
npm run build

# 管理后台构建
cd /var/www/portfolio/admin
npm install
npm run build
```

### 4. 初始化数据库

```bash
# 登录MySQL
mysql -u root -p

# 执行初始化脚本
source /var/www/portfolio/backend/database.sql
```

### 5. 配置 Nginx

```bash
# 复制配置文件
cp 03_nginx.conf /etc/nginx/sites-available/portfolio
ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/

# 测试配置
nginx -t

# 重载Nginx
systemctl reload nginx
```

### 6. 启动后端服务

```bash
# 使用pm2管理Node进程
cd /var/www/portfolio/backend
pm2 start server.js --name portfolio-api

# 设置开机自启
pm2 save
pm2 startup
```

---

## 访问地址

| 服务 | 地址 |
|------|------|
| 个人主页 | http://39.105.93.166/ |
| 管理后台 | http://39.105.93.166/admin/ 或 http://39.105.93.166:3001/ |
| API接口 | http://39.105.93.166/api/ |

---

## 管理后台登录

- **默认管理员账号**: admin
- **默认密码**: admin123

> ⚠️ 首次登录后请修改密码！

---

## 服务管理命令

```bash
# 后端服务
pm2 restart portfolio-api    # 重启
pm2 logs portfolio-api       # 查看日志
pm2 stop portfolio-api       # 停止

# Nginx
nginx -t                     # 测试配置
systemctl reload nginx       # 重载配置
systemctl restart nginx      # 重启
```

---

## 文件结构

```
/var/www/portfolio/
├── 01_setup_server.sh       # 服务器环境脚本
├── 03_nginx.conf            # Nginx配置
├── backend/                 # 后端API
│   ├── server.js
│   ├── database.sql
│   ├── package.json
│   ├── config/
│   ├── routes/
│   ├── controllers/
│   └── middleware/
├── frontend/                # 个人主页前端
│   ├── dist/               # 构建输出
│   └── src/
├── admin/                   # 管理后台前端
│   ├── dist/               # 构建输出
│   └── src/
└── uploads/                # 上传文件目录
```

---

## 常见问题

### 1. 端口被占用
```bash
# 查看端口占用
lsof -i:8080

# 杀掉进程
kill <PID>
```

### 2. 数据库连接失败
- 检查 MySQL 服务状态: `systemctl status mysql`
- 验证数据库配置: 查看 backend/.env

### 3. 前端页面空白
- 确保已执行 `npm run build`
- 检查 Nginx 配置是否正确

### 4. 修改默认端口
- 前端: 修改 vite.config.js 中的 port
- 后端: 修改 .env 中的 PORT
- 管理后台: 修改 vite.config.js 中的 port

---

## 下一步建议

1. 配置域名（备案后可使用）
2. 启用 HTTPS（Let's Encrypt 免费证书）
3. 配置防火墙规则
4. 定期备份数据库