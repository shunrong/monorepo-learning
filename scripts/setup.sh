#!/bin/bash

echo "🚀 Monorepo 学习项目初始化脚本"
echo "================================"

# 检查 Node.js 版本
echo "📋 检查环境..."
if ! command -v node &> /dev/null; then
    echo "❌ 请先安装 Node.js (>=18)"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 版本过低，请升级到 18 或更高版本"
    exit 1
fi

# 检查 pnpm
if ! command -v pnpm &> /dev/null; then
    echo "📦 安装 pnpm..."
    npm install -g pnpm
fi

echo "✅ 环境检查完成"

# 安装依赖
echo "📦 安装依赖..."
pnpm install

# 构建所有包
echo "🔨 构建所有包..."
pnpm build

echo "✅ 初始化完成！"
echo ""
echo "🎯 快速开始："
echo "  pnpm dev          # 启动开发环境"
echo "  pnpm build        # 构建所有包"
echo "  pnpm test         # 运行测试"
echo ""
echo "📖 详细文档请查看 README.md"
