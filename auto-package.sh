#!/bin/bash
# MyGameHub 自动打包脚本
# 功能：从前端/后端源项目构建产物，组装为 deploy-package/ 目录结构，
#       生成 game年月日时分秒.zip（解压后为 deploy-package/backend + frontend）

set -e

# ==================== 配置 ====================
PROJECT_ROOT="$(cd "$(dirname "$0")" && pwd)"
FRONTEND_SRC="$PROJECT_ROOT/mygamehub-frontend"  # 前端源项目
BACKEND_SRC="$PROJECT_ROOT/mygamehub-backend"    # 后端源项目
STAGE_DIR="$PROJECT_ROOT/deploy-package"         # 组装临时目录
PACKAGE_DIR="$PROJECT_ROOT/package"              # 打包输出目录
ZIP_PREFIX="game"                                # 压缩包文件名前缀

# 后端需要打包的目录/文件（相对 mygamehub-backend/）
BACKEND_INCLUDES=(
    "package.json"
    "package-lock.json"
    ".env.production"
    "src/"
    "prisma/schema.prisma"
    "prisma/seed.js"
    "prisma/seed-dino.js"
    "prisma/seed-games.js"
    "public/"
)

# ==================== 日期时间 ====================
DATE_TIME=$(date +"%Y%m%d%H%M%S")

# ==================== 主流程 ====================
echo "=========================================="
echo "  MyGameHub 自动打包脚本"
echo "=========================================="

# ---------- 第1步：检查源项目 ----------
echo ""
echo "[1/5] 检查源项目目录..."

if [ ! -d "$FRONTEND_SRC" ]; then
    echo "错误：前端源项目不存在: $FRONTEND_SRC"
    exit 1
fi

if [ ! -d "$BACKEND_SRC" ]; then
    echo "错误：后端源项目不存在: $BACKEND_SRC"
    exit 1
fi

echo "  前端源: $FRONTEND_SRC"
echo "  后端源: $BACKEND_SRC"

# ---------- 第2步：前端构建 ----------
echo ""
echo "[2/5] 构建前端项目..."

if [ ! -d "$FRONTEND_SRC/dist" ]; then
    echo "  未发现 dist 目录，执行 npm run build..."
    cd "$FRONTEND_SRC"
    npm run build
    if [ ! -d "$FRONTEND_SRC/dist" ]; then
        echo "错误：前端构建失败，dist 目录未生成"
        exit 1
    fi
    echo "  前端构建完成"
else
    echo "  已存在 dist 目录，跳过构建（如需重新构建请先删除 dist/）"
fi

# ---------- 第3步：组装 deploy-package ----------
echo ""
echo "[3/5] 组装 deploy-package 目录..."

# 清理旧的组装目录（仅清理 backend/frontend 子目录，保留目录本身）
if [ -d "$STAGE_DIR" ]; then
    echo "  清理旧组装目录: $STAGE_DIR"
    rm -rf "$STAGE_DIR"
fi
mkdir -p "$STAGE_DIR/backend" "$STAGE_DIR/frontend"

# 拷贝前端构建产物
echo "  拷贝前端构建产物 -> deploy-package/frontend/"
cp -r "$FRONTEND_SRC/dist/"* "$STAGE_DIR/frontend/"

# 拷贝后端文件（仅打包指定目录，排除 node_modules、.env 等）
echo "  拷贝后端项目文件 -> deploy-package/backend/"
for item in "${BACKEND_INCLUDES[@]}"; do
    src_path="$BACKEND_SRC/$item"
    if [ -e "$src_path" ]; then
        # .env.production 复制为 .env
        if [ "$item" = ".env.production" ]; then
            cp "$src_path" "$STAGE_DIR/backend/.env"
            echo "    .env.production -> backend/.env"
        else
            # 确保目标父目录存在
            dest_parent=$(dirname "$STAGE_DIR/backend/$item")
            mkdir -p "$dest_parent"
            cp -r "$src_path" "$STAGE_DIR/backend/$item"
            echo "    $item"
        fi
    else
        echo "    跳过（不存在）: $item"
    fi
done

# 在后端创建 uploads 目录（运行时上传目录）
mkdir -p "$STAGE_DIR/backend/uploads"
echo "  创建 backend/uploads/"

echo "  组装完成"

# ---------- 第4步：检查/创建打包输出目录 ----------
echo ""
echo "[4/5] 检查打包输出目录..."

if [ ! -d "$PACKAGE_DIR" ]; then
    echo "  打包目录不存在，创建: $PACKAGE_DIR"
    mkdir -p "$PACKAGE_DIR"
else
    echo "  打包目录已存在: $PACKAGE_DIR"
fi

# ---------- 第5步：生成压缩包 ----------
echo ""
echo "[5/5] 生成压缩包..."

ZIP_NAME="${ZIP_PREFIX}${DATE_TIME}.zip"
ZIP_PATH="${PACKAGE_DIR}/${ZIP_NAME}"

# 同名文件已存在则删除
if [ -f "$ZIP_PATH" ]; then
    echo "  删除同名旧包: $ZIP_NAME"
    rm -f "$ZIP_PATH"
fi

# 将 deploy-package 目录打包，解压后顶层目录为 deploy-package/
cd "$PROJECT_ROOT"
zip -r "$ZIP_PATH" deploy-package/ \
    -x "*.tmp" \
    -x "*.log" \
    -x "*.DS_Store" \
    -x "*__MACOSX/*" \
    -x "deploy-package/backend/node_modules/*" \
    -x "deploy-package/backend/prisma/prisma/dev.db" \
    -x "deploy-package/backend/.env"

# 检查打包结果
if [ $? -eq 0 ] && [ -f "$ZIP_PATH" ]; then
    FILE_SIZE=$(du -h "$ZIP_PATH" | cut -f1)

    # 清理组装临时目录
    echo ""
    echo "  清理临时目录: $STAGE_DIR"
    rm -rf "$STAGE_DIR"

    echo ""
    echo "=========================================="
    echo "  打包成功！"
    echo "=========================================="
    echo "  文件名:    $ZIP_NAME"
    echo "  文件大小:  $FILE_SIZE"
    echo "  保存路径:  $ZIP_PATH"
    echo "  解压结构:  deploy-package/"
    echo "              ├── backend/"
    echo "              └── frontend/"
    echo "=========================================="
else
    echo "错误：打包失败"
    exit 1
fi
