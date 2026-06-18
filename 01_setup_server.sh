#!/bin/bash

# ============================================
# 个人网站一键部署脚本
# 适用于 Ubuntu 20.04+ / CentOS 7+
# 服务器IP: 39.105.93.166
# ============================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  个人网站环境部署脚本${NC}"
echo -e "${GREEN}  服务器: 39.105.93.166${NC}"
echo -e "${GREEN}========================================${NC}"

# 检测操作系统
detect_os() {
    if [ -f /etc/os-release ]; then
        . /etc/os-release
        OS=$ID
        VER=$VERSION_ID
    elif [ -f /etc/redhat-release ]; then
        OS="centos"
    elif [ -f /etc/debian_version ]; then
        OS="debian"
    else
        echo -e "${RED}不支持的操作系统${NC}"
        exit 1
    fi
    
    echo -e "${YELLOW}检测到操作系统: $OS $VER${NC}"
}

# 安装基础依赖
install_dependencies() {
    echo -e "${YELLOW}[1/6] 安装基础依赖...${NC}"
    
    if [[ "$OS" == "ubuntu" ]] || [[ "$OS" == "debian" ]]; then
        apt update
        apt install -y curl wget git unzip build-essential nginx mysql-server
    elif [[ "$OS" == "centos" ]] || [[ "$OS" == "rhel" ]]; then
        yum install -y epel-release
        yum update
        yum install -y curl wget git unzip gcc gcc-c++ nginx mysql-server
    fi
    
    echo -e "${GREEN}✓ 基础依赖安装完成${NC}"
}

# 安装 Node.js 18.x
install_nodejs() {
    echo -e "${YELLOW}[2/6] 安装 Node.js 18.x...${NC}"
    
    # 检查是否已安装
    if command -v node &> /dev/null; then
        NODE_VER=$(node -v)
        echo -e "${YELLOW}Node.js 已安装: $NODE_VER${NC}"
    else
        if [[ "$OS" == "ubuntu" ]] || [[ "$OS" == "debian" ]]; then
            curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
            apt install -y nodejs
        elif [[ "$OS" == "centos" ]] || [[ "$OS" == "rhel" ]]; then
            curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -
            yum install -y nodejs
        fi
    fi
    
    echo -e "${GREEN}✓ Node.js 安装完成: $(node -v)${NC}"
    echo -e "${GREEN}✓ npm 版本: $(npm -v)${NC}"
}

# 配置 MySQL
setup_mysql() {
    echo -e "${YELLOW}[3/6] 配置 MySQL 数据库...${NC}"
    
    # 启动 MySQL
    if [[ "$OS" == "ubuntu" ]] || [[ "$OS" == "debian" ]]; then
        systemctl start mysql
        systemctl enable mysql
    elif [[ "$OS" == "centos" ]] || [[ "$OS" == "rhel" ]]; then
        systemctl start mysqld
        systemctl enable mysqld
    fi
    
    # 创建数据库和用户
    sleep 2
    
    DB_NAME="portfolio_db"
    DB_USER="portfolio"
    DB_PASS="Portfolio@2024"
    
    mysql -e "CREATE DATABASE IF NOT EXISTS ${DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>/dev/null || true
    mysql -e "CREATE USER IF NOT EXISTS '${DB_USER}'@'localhost' IDENTIFIED BY '${DB_PASS}';" 2>/dev/null || true
    mysql -e "GRANT ALL PRIVILEGES ON ${DB_NAME}.* TO '${DB_USER}'@'localhost';" 2>/dev/null || true
    mysql -e "FLUSH PRIVILEGES;" 2>/dev/null || true
    
    echo -e "${GREEN}✓ MySQL 配置完成${NC}"
    echo -e "${YELLOW}  数据库: $DB_NAME${NC}"
    echo -e "${YELLOW}  用户名: $DB_USER${NC}"
    echo -e "${YELLOW}  密码: $DB_PASS${NC}"
}

# 创建项目目录
create_directories() {
    echo -e "${YELLOW}[4/6] 创建项目目录...${NC}"
    
    APP_DIR="/var/www/portfolio"
    
    mkdir -p ${APP_DIR}
    mkdir -p ${APP_DIR}/backend
    mkdir -p ${APP_DIR}/frontend
    mkdir -p ${APP_DIR}/admin
    mkdir -p ${APP_DIR}/uploads
    mkdir -p ${APP_DIR}/logs
    
    # 设置权限
    chmod -R 755 ${APP_DIR}
    chmod -R 777 ${APP_DIR}/uploads
    chmod -R 777 ${APP_DIR}/logs
    
    echo -e "${GREEN}✓ 项目目录创建完成: ${APP_DIR}${NC}"
}

# 配置 Nginx
setup_nginx() {
    echo -e "${YELLOW}[5/6] 配置 Nginx...${NC}"
    
    # 前端主页 - 端口 3000
    cat > /etc/nginx/sites-available/portfolio-frontend << 'EOF'
server {
    listen 80;
    server_name 39.105.93.166;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }

    # 上传文件访问
    location /uploads {
        alias /var/www/portfolio/uploads;
        expires 7d;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        proxy_pass http://127.0.0.1:3000;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    access_log /var/www/portfolio/logs/frontend-access.log;
    error_log /var/www/portfolio/logs/frontend-error.log;
}
EOF

    # 管理后台 - 端口 3001
    cat > /etc/nginx/sites-available/portfolio-admin << 'EOF'
server {
    listen 80;
    server_name 39.105.93.166/admin;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }

    access_log /var/www/portfolio/logs/admin-access.log;
    error_log /var/www/portfolio/logs/admin-error.log;
}
EOF

    # API 后端 - 端口 8080
    cat > /etc/nginx/sites-available/portfolio-api << 'EOF'
server {
    listen 80;
    server_name 39.105.93.166/api;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    access_log /var/www/portfolio/logs/api-access.log;
    error_log /var/www/portfolio/logs/api-error.log;
}
EOF

    # 启用站点
    ln -sf /etc/nginx/sites-available/portfolio-frontend /etc/nginx/sites-enabled/
    ln -sf /etc/nginx/sites-available/portfolio-admin /etc/nginx/sites-enabled/
    ln -sf /etc/nginx/sites-available/portfolio-api /etc/nginx/sites-enabled/
    
    # 测试 Nginx 配置
    nginx -t
    
    # 重启 Nginx
    systemctl restart nginx
    
    echo -e "${GREEN}✓ Nginx 配置完成${NC}"
}

# 配置防火墙
setup_firewall() {
    echo -e "${YELLOW}[6/6] 配置防火墙...${NC}"
    
    if [[ "$OS" == "ubuntu" ]]; then
        # Ubuntu 使用 ufw
        ufw allow 22/tcp    # SSH
        ufw allow 80/tcp    # HTTP
        ufw allow 443/tcp   # HTTPS
        ufw --force enable
    elif [[ "$OS" == "centos" ]]; then
        # CentOS 使用 firewalld
        firewall-cmd --permanent --add-port=22/tcp
        firewall-cmd --permanent --add-port=80/tcp
        firewall-cmd --permanent --add-port=443/tcp
        firewall-cmd --reload
    fi
    
    echo -e "${GREEN}✓ 防火墙配置完成${NC}"
}

# 部署说明
show_summary() {
    echo ""
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}  环境部署完成！${NC}"
    echo -e "${GREEN}========================================${NC}"
    echo ""
    echo -e "${YELLOW}访问地址:${NC}"
    echo -e "  个人主页: http://39.105.93.166"
    echo -e "  管理后台: http://39.105.93.166/admin"
    echo ""
    echo -e "${YELLOW}下一步操作:${NC}"
    echo -e "  1. 上传后端代码到 /var/www/portfolio/backend"
    echo -e "  2. 上传前端代码到 /var/www/portfolio/frontend"
    echo -e "  3. 上传管理后台代码到 /var/www/portfolio/admin"
    echo -e "  4. 启动服务: pm2 start ecosystem.config.js"
    echo ""
    echo -e "${YELLOW}数据库信息:${NC}"
    echo -e "  数据库: portfolio_db"
    echo -e "  用户名: portfolio"
    echo -e "  密码: Portfolio@2024"
    echo ""
}

# 主程序
main() {
    detect_os
    install_dependencies
    install_nodejs
    setup_mysql
    create_directories
    setup_nginx
    setup_firewall
    show_summary
}

main "$@"