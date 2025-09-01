# NPM 发布 vs Git 部署详解

## 核心概念：两个独立的系统

### 📦 NPM Registry (包注册表)
- **用途**: 存储和分发 JavaScript 包
- **访问**: `npm install package-name`
- **存储内容**: 编译后的代码、元数据、依赖信息
- **版本管理**: 语义化版本号 (semver)

### 🔧 Git Repository (代码仓库)  
- **用途**: 版本控制和协作开发
- **访问**: `git clone`, `git pull`
- **存储内容**: 源代码、历史记录、分支
- **版本管理**: commit hash、分支、tags

## 关系矩阵

| 操作 | NPM 包状态 | Git 状态 | 说明 |
|------|------------|----------|------|
| 本地发包 | ✅ 已发布 | ❌ 未推送 | 包可用，代码未同步 |
| 只推送代码 | ❌ 未发布 | ✅ 已推送 | 代码已同步，包不可用 |
| 完整流程 | ✅ 已发布 | ✅ 已推送 | 理想状态 |
| 都未操作 | ❌ 未发布 | ❌ 未推送 | 初始状态 |

## 实际场景分析

### 场景 1: 本地发包，不推送 Git
```bash
# 开发完成
pnpm changeset:version
pnpm changeset:publish  # ✅ 包已发布到 NPM

# 但没有推送代码
# git push origin main    # ❌ 没有执行

# 结果:
# - 其他开发者可以 npm install your-package@1.1.0
# - 但在 GitHub 上看不到最新代码和版本标签
# - 团队协作会出现不一致
```

### 场景 2: 推送代码，不发包
```bash
# 开发完成，推送代码
git add .
git commit -m "feat: add new feature"
git push origin main     # ✅ 代码已推送

# 但没有发包
# pnpm changeset:publish  # ❌ 没有执行

# 结果:
# - GitHub 上有最新代码
# - npm install your-package 仍然是旧版本
# - 用户无法使用新功能
```

### 场景 3: 理想的完整流程
```bash
# 1. 开发阶段
git add .
git commit -m "feat: add new feature"

# 2. 版本管理
pnpm changeset           # 记录变更
pnpm changeset:version   # 更新版本号

# 3. 发布包
pnpm changeset:publish   # 发布到 NPM + 创建 git tags

# 4. 同步代码 (重要！)
git push origin main     # 推送代码变更
git push origin --tags   # 推送版本标签

# 结果: 代码和包完全同步 ✅
```

## 自动化发布策略

### 方式 1: 手动发布 (当前使用)
```bash
# 优点: 完全控制，适合学习和小团队
# 缺点: 容易遗忘步骤，人为错误

pnpm changeset:publish
git push origin main --follow-tags
```

### 方式 2: CI/CD 自动发布
```yaml
# .github/workflows/release.yml
name: Release
on:
  push:
    branches: [main]

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        with:
          fetch-depth: 0
      
      - uses: pnpm/action-setup@v2
        with:
          version: 8
      
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          registry-url: 'https://registry.npmjs.org'
      
      - run: pnpm install
      - run: pnpm build
      - run: pnpm test
      
      - name: Create Release Pull Request or Publish
        uses: changesets/action@v1
        with:
          publish: pnpm changeset:publish
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
```

### 方式 3: 基于 Git Tags 的发布
```yaml
# 当推送新 tag 时自动发布
name: Publish
on:
  push:
    tags:
      - 'v*'

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: pnpm install
      - run: pnpm build
      - run: pnpm publish --no-git-checks
```

### 方式 4: PR 合并触发发布
```yaml
# Pull Request 合并到 main 时触发
name: Release
on:
  pull_request:
    types: [closed]
    branches: [main]

jobs:
  release:
    if: github.event.pull_request.merged == true
    runs-on: ubuntu-latest
    # ... 发布步骤
```

## 最佳实践策略

### 🎯 小团队/个人项目 (推荐)
```bash
# 开发流程
1. 开发功能
2. 创建 changeset: pnpm changeset
3. 提交代码: git commit
4. 发布: pnpm changeset:version && pnpm changeset:publish
5. 推送: git push origin main --follow-tags
```

### 🏢 企业团队
```bash
# PR 流程
1. 功能分支开发
2. 创建 changeset
3. 提交 PR
4. 合并后 CI/CD 自动发布
```

### 🔄 混合策略
```bash
# 开发环境: 手动发布测试版本
pnpm changeset:publish --tag beta

# 生产环境: CI/CD 自动发布稳定版本
# 当合并到 main 分支时触发
```

## 常见错误和解决方案

### ❌ 错误 1: 发包后忘记推送代码
```bash
# 问题: NPM 有新版本，但 GitHub 代码是旧的
# 解决: 立即推送
git push origin main --follow-tags
```

### ❌ 错误 2: 推送代码后忘记发包
```bash
# 问题: GitHub 有新代码，但 NPM 包是旧版本
# 解决: 补发包
pnpm changeset:publish
```

### ❌ 错误 3: 版本标签不一致
```bash
# 问题: NPM 版本和 Git tag 不匹配
# 解决: 重新同步
git tag -d v1.1.0  # 删除错误标签
git push origin :refs/tags/v1.1.0  # 删除远程标签
pnpm changeset:publish  # 重新发布
git push origin --tags  # 重新推送标签
```

## 工具和命令

### 检查同步状态
```bash
# 检查 NPM 版本
npm view @hilime/utils version

# 检查本地版本
cat packages/utils/package.json | grep version

# 检查 Git 标签
git tag --list | grep "@hilime/utils"

# 检查远程同步状态
git status
git log --oneline -5
```

### 同步脚本
```bash
#!/bin/bash
# scripts/sync-release.sh

echo "🔄 同步发布状态..."

# 1. 发布包
pnpm changeset:publish

# 2. 推送代码和标签
git push origin main
git push origin --tags

# 3. 验证同步
echo "✅ 发布完成，验证状态:"
npm view @hilime/utils version
git tag --list | tail -5
```

## 总结

1. **NPM 发布和 Git 推送是独立的** - 可以单独执行
2. **最佳实践是保持同步** - 避免团队协作混乱
3. **可以自动化** - 通过 CI/CD 确保一致性
4. **changeset 会创建 Git tags** - 但需要手动推送
5. **灵活选择策略** - 根据团队规模和需求选择合适的工作流

关键是要**建立一致的工作流程**，确保代码仓库和包注册表始终保持同步！
