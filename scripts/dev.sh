#!/bin/bash

# 开发脚本 - 启动开发环境

echo "🚀 启动开发环境..."

# 并行启动包的开发模式
echo "📦 启动包的 watch 模式..."
pnpm --filter @monorepo/utils dev &
pnpm --filter @monorepo/ui dev &
pnpm --filter @monorepo/shared dev &

# 等待一会让包先编译
sleep 3

# 启动应用
echo "🌐 启动 Web 应用..."
pnpm --filter web-app dev

echo "✅ 开发环境已启动！"
