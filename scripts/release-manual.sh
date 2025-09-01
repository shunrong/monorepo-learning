#!/bin/bash

# 手动发布脚本 - 完整同步流程

echo "🚀 手动发布流程"
echo "================"

# 1. 检查工作区状态
if [[ -n $(git status --porcelain) ]]; then
    echo "❌ 工作区有未提交的变更，请先提交"
    git status --short
    exit 1
fi

# 2. 检查是否有 changeset
if ! find .changeset -name "*.md" -not -name "README.md" | grep -q .; then
    echo "⚠️  没有找到 changeset 文件"
    echo "如果有变更需要发布，请先运行: pnpm changeset"
    read -p "是否继续发布现有版本? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# 3. 构建
echo "🔨 构建所有包..."
pnpm build

# 4. 应用 changeset
echo "📝 应用 changeset..."
pnpm changeset:version

# 5. 重新构建 (版本号已更新)
echo "🔨 重新构建..."
pnpm build

# 6. 发布到 NPM
echo "📦 发布到 NPM..."
pnpm changeset:publish

# 7. 提交版本更新
echo "💾 提交版本更新..."
git add .
git commit -m "chore: release packages

$(git tag --list | grep '@hilime' | tail -5 | sed 's/^/- /')"

# 8. 推送到 Git (如果有远程仓库)
if git remote | grep -q origin; then
    echo "🔄 推送到 GitHub..."
    git push origin main --follow-tags
    echo "✅ 代码和标签已推送到 GitHub"
else
    echo "⚠️  没有配置远程仓库，跳过推送"
    echo "💡 如果有 GitHub 仓库，请运行:"
    echo "   git remote add origin <your-repo-url>"
    echo "   git push origin main --follow-tags"
fi

echo ""
echo "🎉 发布完成！"
echo "📦 已发布的包:"
git tag --list | grep '@hilime' | tail -5
