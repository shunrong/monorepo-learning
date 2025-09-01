#!/bin/bash

# 检查 NPM 包和 Git 仓库同步状态

echo "🔍 NPM 包和 Git 同步状态检查"
echo "============================="

# 检查本地包版本
echo ""
echo "📦 本地包版本:"
for pkg in packages/*/package.json tools/*/package.json; do
    if [[ -f "$pkg" ]]; then
        name=$(grep '"name"' "$pkg" | cut -d'"' -f4)
        version=$(grep '"version"' "$pkg" | cut -d'"' -f4)
        private=$(grep '"private"' "$pkg" | cut -d':' -f2 | tr -d ' ,"')
        
        if [[ "$private" == "true" ]]; then
            echo "  $name: $version (私有包)"
        else
            echo "  $name: $version"
        fi
    fi
done

# 检查 Git 标签
echo ""
echo "🏷️ Git 标签 (最近5个):"
git tag --list | grep '@hilime' | tail -5 | sed 's/^/  /'

# 检查 NPM 版本 (需要网络)
echo ""
echo "🌐 NPM 版本检查:"
for pkg in utils ui shared eslint-config tsconfig; do
    echo -n "  @hilime/$pkg: "
    npm view "@hilime/$pkg" version 2>/dev/null || echo "未发布或网络错误"
done

# 检查 Git 状态
echo ""
echo "📝 Git 状态:"
if [[ -n $(git status --porcelain) ]]; then
    echo "  ⚠️  有未提交的变更:"
    git status --short | sed 's/^/    /'
else
    echo "  ✅ 工作区干净"
fi

# 检查远程仓库
echo ""
echo "🔗 远程仓库:"
if git remote | grep -q origin; then
    remote_url=$(git remote get-url origin)
    echo "  ✅ 已配置: $remote_url"
    
    # 检查是否有未推送的提交
    if git log origin/main..HEAD --oneline 2>/dev/null | grep -q .; then
        echo "  ⚠️  有未推送的提交:"
        git log origin/main..HEAD --oneline | sed 's/^/    /'
    else
        echo "  ✅ 与远程同步"
    fi
else
    echo "  ❌ 未配置远程仓库"
fi

# 检查 changeset 状态
echo ""
echo "📋 Changeset 状态:"
if find .changeset -name "*.md" -not -name "README.md" | grep -q .; then
    echo "  ⚠️  有待处理的 changeset:"
    find .changeset -name "*.md" -not -name "README.md" | sed 's/^/    /'
else
    echo "  ✅ 没有待处理的 changeset"
fi

echo ""
echo "💡 建议操作:"
if [[ -n $(git status --porcelain) ]]; then
    echo "  1. 提交未完成的变更: git add . && git commit -m '...'"
fi

if find .changeset -name "*.md" -not -name "README.md" | grep -q .; then
    echo "  2. 发布新版本: pnpm changeset:version && pnpm changeset:publish"
fi

if git remote | grep -q origin; then
    if git log origin/main..HEAD --oneline 2>/dev/null | grep -q .; then
        echo "  3. 推送到远程: git push origin main --follow-tags"
    fi
else
    echo "  2. 配置远程仓库: git remote add origin <url>"
fi
