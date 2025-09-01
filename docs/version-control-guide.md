# Changeset 版本控制详解

## Changeset 工作原理

Changeset 是一个专门为 monorepo 设计的版本管理工具，它通过记录变更来自动管理包的版本号。

### 核心概念

1. **Changeset 文件**: 记录变更的 markdown 文件
2. **版本计算**: 根据 changeset 自动计算新版本号
3. **依赖更新**: 自动更新内部包的依赖版本
4. **发布流程**: 统一的版本更新和发布流程

## 完整的版本管理工作流

### 1. 开发阶段 - 正常开发代码

```bash
# 正常开发，修改代码
git add .
git commit -m "feat: 添加新功能"
```

### 2. 创建 Changeset - 记录变更

当你完成一个功能或修复时，创建 changeset：

```bash
pnpm changeset
```

会出现交互式界面：

```
🦋  Which packages would you like to include?
# 选择发生变化的包

🦋  Which packages should have a major bump?
# 选择需要主版本更新的包（破坏性变更）

🦋  Which packages should have a minor bump? 
# 选择需要次版本更新的包（新功能）

🦋  Which packages should have a patch bump?
# 选择需要补丁版本更新的包（Bug修复）

🦋  Please enter a summary for this change
# 输入变更描述
```

### 3. 实际示例演示

让我们通过实际例子来演示：

#### 示例 1: 给 @hilime/utils 添加新功能

```bash
# 1. 修改代码
echo "export function newUtilFunction() { return 'new feature'; }" >> packages/utils/src/index.ts

# 2. 创建 changeset
pnpm changeset
```

选择：
- 包: `@hilime/utils`
- 类型: `minor` (新功能)
- 描述: "Add newUtilFunction"

会生成文件 `.changeset/some-random-name.md`:

```markdown
---
"@hilime/utils": minor
---

Add newUtilFunction
```

#### 示例 2: 修复 @hilime/ui 的 Bug

```bash
# 1. 修复代码
# 修改 packages/ui/src/components/Button.tsx

# 2. 创建 changeset
pnpm changeset
```

选择：
- 包: `@hilime/ui`
- 类型: `patch` (Bug修复)
- 描述: "Fix button click handler"

### 4. 版本更新阶段

当准备发布时，应用所有 changeset：

```bash
pnpm changeset:version
# 或者
pnpm changeset version
```

这会：
1. 更新包的版本号
2. 更新 CHANGELOG.md
3. 删除已应用的 changeset 文件
4. 更新依赖这些包的其他包的 package.json

### 5. 发布阶段

```bash
pnpm changeset:publish
# 或者
pnpm changeset publish
```

这会：
1. 发布所有有版本变更的包到 NPM
2. 创建 git tags
3. 推送到远程仓库

## 版本策略配置

### 1. 依赖更新策略

在 `.changeset/config.json` 中配置：

```json
{
  "updateInternalDependencies": "patch"
}
```

选项：
- `"patch"`: 内部依赖更新时使用 patch 版本
- `"minor"`: 内部依赖更新时使用 minor 版本  
- `"major"`: 内部依赖更新时使用 major 版本

### 2. 版本同步策略

#### Fixed 模式 - 所有包保持相同版本

```json
{
  "fixed": [
    ["@hilime/utils", "@hilime/ui", "@hilime/shared"]
  ]
}
```

所有包版本号完全一致：1.0.0 → 1.1.0

#### Linked 模式 - 包版本相关联

```json
{
  "linked": [
    ["@hilime/utils", "@hilime/ui"]
  ]
}
```

当其中一个包更新时，相关包也会更新版本。

### 3. 版本范围策略

#### 严格版本

```json
// 内部依赖使用精确版本
{
  "dependencies": {
    "@hilime/utils": "1.2.3"  // 精确版本
  }
}
```

#### 灵活版本

```json
// 允许兼容版本
{
  "dependencies": {
    "@hilime/utils": "^1.2.3"  // 兼容版本
  }
}
```

## 实用命令和技巧

### 检查当前状态

```bash
# 查看哪些包有变更
pnpm changeset status

# 查看当前版本
pnpm ls --depth=0

# 检查哪些包会被发布
pnpm changeset status --verbose
```

### 版本预览

```bash
# 预览版本更新（不实际更新）
pnpm changeset version --dry-run
```

### 手动创建 Changeset

如果不想用交互式界面，可以手动创建：

```bash
# 创建 changeset 文件
cat > .changeset/my-change.md << EOF
---
"@hilime/utils": minor
"@hilime/ui": patch
---

Add new utility function and fix UI bug
EOF
```

### 批量操作

```bash
# 为所有包创建 patch 更新
pnpm changeset add --all patch "Dependency updates"

# 为特定包创建更新
pnpm changeset add @hilime/utils minor "Add new feature"
```

## 版本管理最佳实践

### 1. 语义化版本规范

- **MAJOR** (1.0.0): 
  - 删除了 API
  - 改变了 API 行为
  - 不兼容的更改

- **MINOR** (0.1.0):
  - 添加新 API
  - 新功能
  - 向后兼容

- **PATCH** (0.0.1):
  - Bug 修复
  - 文档更新
  - 内部重构

### 2. Changeset 提交策略

```bash
# 方式1: 开发过程中持续创建
git add .
git commit -m "feat: add new feature"
pnpm changeset  # 立即记录变更

# 方式2: 批量创建（推荐）
# 开发多个功能后，一次性创建多个 changeset
pnpm changeset  # 功能A
pnpm changeset  # 功能B
pnpm changeset  # 修复C
```

### 3. 发布节奏

```bash
# 开发分支
feature/new-utils → main (创建 changeset)

# 发布分支 (定期，如每周)
pnpm changeset version  # 更新版本
pnpm build && pnpm test  # 验证
pnpm changeset publish  # 发布
```

### 4. 自动化工作流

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
      
      - name: Install dependencies
        run: pnpm install
      
      - name: Build packages
        run: pnpm build
      
      - name: Run tests
        run: pnpm test
      
      - name: Create Release Pull Request or Publish
        uses: changesets/action@v1
        with:
          publish: pnpm changeset:publish
          version: pnpm changeset:version
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
```

## 常见问题解决

### 1. 如何跳过某个包的版本更新？

```bash
# 在 changeset 中不选择该包，或者设置为 ignore
```

### 2. 如何回滚版本？

```bash
# 手动编辑 package.json 版本号
# 或者使用 git revert 回滚 changeset version 的提交
git revert HEAD  # 如果最后一次提交是 changeset version
```

### 3. 如何处理冲突的版本？

```bash
# 1. 解决 package.json 冲突
# 2. 删除冲突的 changeset 文件
# 3. 重新运行 changeset version
```

### 4. 如何发布预发布版本？

```bash
# 创建预发布 changeset
pnpm changeset --pre alpha

# 应用预发布版本
pnpm changeset version --pre

# 发布预发布版本
pnpm changeset publish --tag alpha
```

## 总结

通过 Changeset 的版本管理流程：

1. **开发** → **记录变更** → **更新版本** → **发布**
2. 自动化的版本计算和依赖更新
3. 清晰的变更历史和 CHANGELOG
4. 灵活的发布策略配置

这样既保证了版本管理的准确性，又提供了发布流程的可控性。
