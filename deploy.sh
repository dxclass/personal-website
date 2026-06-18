#!/bin/bash
# MyGameHub 宝塔面板部署脚本
# 服务器: 39.105.93.166

set -e

SERVER_IP="39.105.93.166"
REMOTE_DIR="/www/wwwroot/mygamehub"
BACKEND_DIR="$REMOTE_DIR/backend"
FRONTEND_DIR="$REMOTE_DIR/frontend"

echo "===== MyGameHub 部署脚本 ====="
echo "目标服务器: $SERVER_IP"

# 1. 创建远程目录结构
echo "[1/6] 创建远程目录..."
ssh root@$SERVER_IP "mkdir -p $BACKEND_DIR $FRONTEND_DIR"

# 2. 复制后端代码
echo "[2/6] 复制后端代码..."
rsync -avz --exclude=node_modules --exclude=.env \
  mygamehub-backend/ root@$SERVER_IP:$BACKEND_DIR/

# 3. 复制前端构建产物
echo "[3/6] 复制前端构建产物..."
rsync -avz mygamehub-frontend/dist/ root@$SERVER_IP:$FRONTEND_DIR/

# 4. 在服务器上安装依赖并初始化
echo "[4/6] 服务器端安装依赖..."
ssh root@$SERVER_IP "cd $BACKEND_DIR && npm install --production && npx prisma db push && npx prisma generate && node prisma/seed.js"

# 5. 复制Nginx配置
echo "[5/6] 配置Nginx..."
scp nginx-mygamehub.conf root@$SERVER_IP:/www/server/panel/vhost/nginx/mygamehub.conf
ssh root@$SERVER_IP "nginx -t && nginx -s reload"

# 6. 使用PM2启动后端
echo "[6/6] 启动后端服务..."
ssh root@$SERVER_IP "cd $BACKEND_DIR && pm2 delete mygamehub-backend 2>/dev/null || true && pm2 start src/index.js --name mygamehub-backend && pm2 save"

echo "===== 部署完成 ====="
echo "访问地址: http://$SERVER_IP/"
echo "API地址: http://$SERVER_IP:3001/"
