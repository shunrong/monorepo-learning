#!/bin/bash

# 构建脚本 - 按依赖顺序构建所有包

echo "🚀 开始构建 monorepo..."

# 首先构建基础包（无依赖）
echo "📦 构建基础包..."
pnpm --filter @monorepo/shared build
pnpm --filter @monorepo/utils build

# 然后构建依赖基础包的包
echo "📦 构建 UI 组件库..."
pnpm --filter @monorepo/ui build

# 最后构建应用
echo "📦 构建应用..."
pnpm --filter web-app build

echo "✅ 构建完成！"
