# 包发布策略详解

## 当前 Monorepo 中的包分类

### 📦 公共发布包（发布到 NPM）
这些包会发布到 npm，供外部使用：

```
packages/
├── utils/          → @hilime/utils          ✅ 发布
├── ui/             → @hilime/ui             ✅ 发布  
└── shared/         → @hilime/shared         ✅ 发布

tools/
├── eslint-config/  → @hilime/eslint-config  ✅ 发布
└── tsconfig/       → @hilime/tsconfig       ✅ 发布
```

### 🔒 内部私有包（不发布）
这些包仅供内部使用，不会发布到 npm：

```
tools/
└── build-utils/    → @hilime-internal/build-utils  ❌ 不发布

apps/
├── web-app/        → web-app                        ❌ 不发布
├── admin/          → admin-dashboard                ❌ 不发布
└── mobile/         → mobile-app                     ❌ 不发布
```

## 包发布配置方法

### 方法一：package.json 中设置 private

```json
// 不发布的包
{
  "name": "@hilime-internal/build-utils",
  "private": true,  // ← 设置为 true 阻止发布
  "version": "1.0.0"
}

// 发布的包
{
  "name": "@hilime/utils", 
  "private": false, // 或者省略这个字段
  "publishConfig": {
    "access": "public"  // scoped 包需要明确设置 public
  }
}
```

### 方法二：.changeset/config.json 中配置 ignore

```json
{
  "$schema": "https://unpkg.com/@changesets/config@3.0.0/schema.json",
  "changelog": "@changesets/cli/changelog",
  "commit": false,
  "fixed": [],
  "linked": [],
  "access": "public",
  "baseBranch": "main",
  "updateInternalDependencies": "patch",
  "ignore": [
    // 应用包 - 不发布
    "web-app",
    "admin-dashboard", 
    "mobile-app",
    
    // 内部工具包 - 不发布
    "@hilime-internal/*",
    
    // 任何以 internal 开头的包
    "*internal*",
    
    // 测试和示例包
    "*example*",
    "*demo*"
  ]
}
```

### 方法三：pnpm 发布时使用 filter

```bash
# 只发布特定的包
pnpm publish --filter @hilime/utils
pnpm publish --filter @hilime/ui
pnpm publish --filter @hilime/shared

# 使用通配符发布所有 @hilime 包
pnpm publish --filter "@hilime/*"

# 排除特定包
pnpm publish --filter "!@hilime-internal/*"
pnpm publish --filter "!web-app"

# 组合使用
pnpm publish --filter "@hilime/*" --filter "!*internal*"
```

## 发布脚本配置

### 根 package.json 中的发布脚本

```json
{
  "scripts": {
    "publish:all": "changeset publish",
    "publish:public": "pnpm publish -r --filter \"@hilime/*\"",
    "publish:utils": "pnpm publish --filter @hilime/utils",
    "publish:ui": "pnpm publish --filter @hilime/ui",
    "publish:tools": "pnpm publish --filter @hilime/eslint-config --filter @hilime/tsconfig",
    "version": "changeset version",
    "changeset": "changeset"
  }
}
```

### 自定义发布脚本

创建 `scripts/publish.sh`：

```bash
#!/bin/bash

echo "🚀 开始发布流程..."

# 1. 构建所有包
echo "📦 构建所有包..."
pnpm build

# 2. 运行测试
echo "🧪 运行测试..."
pnpm test

# 3. 只发布公共包
echo "📡 发布公共包到 NPM..."
pnpm publish -r --filter "@hilime/*" --filter "!@hilime-internal/*"

echo "✅ 发布完成！"
```

## 版本控制策略

### 语义化版本

- **MAJOR** (1.0.0): 破坏性变更
- **MINOR** (0.1.0): 新功能，向后兼容
- **PATCH** (0.0.1): Bug 修复，向后兼容

### Changeset 工作流

1. **开发阶段**: 正常开发代码
2. **变更记录**: `pnpm changeset` 创建变更记录
3. **版本更新**: `pnpm changeset version` 更新版本号
4. **发布**: `pnpm changeset publish` 发布到 NPM

## 实际配置示例

### 包的 publishConfig

```json
// @hilime/utils - 公共包
{
  "name": "@hilime/utils",
  "publishConfig": {
    "access": "public",
    "registry": "https://registry.npmjs.org/"
  }
}

// @hilime-internal/build-utils - 内部包
{
  "name": "@hilime-internal/build-utils", 
  "private": true
}

// web-app - 应用包
{
  "name": "web-app",
  "private": true
}
```

### 发布权限检查

```bash
# 检查哪些包会被发布
pnpm ls --json -r | jq '.[] | select(.private != true) | .name'

# 检查 changeset 将发布哪些包
pnpm changeset status
```

## 发布流程最佳实践

### 1. 本地发布前检查

```bash
# 检查包是否可以发布
pnpm pack --dry-run --filter @hilime/utils

# 检查包的内容
npm pack && tar -tzf *.tgz
```

### 2. 自动化发布 (CI/CD)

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
      - uses: pnpm/action-setup@v2
      - run: pnpm install
      - run: pnpm build
      - run: pnpm test
      
      # 只发布公共包
      - name: Publish to NPM
        run: |
          pnpm changeset publish --filter "@hilime/*" --filter "!@hilime-internal/*"
        env:
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
```

### 3. 版本同步策略

```json
// .changeset/config.json
{
  "linked": [
    // 这些包版本保持同步
    ["@hilime/utils", "@hilime/ui", "@hilime/shared"]
  ],
  "fixed": [
    // 这些包版本完全一致
    ["@hilime/eslint-config", "@hilime/tsconfig"]
  ]
}
```

## 总结

通过以上配置，你可以精确控制哪些包发布到 NPM：

1. **私有包**: 设置 `"private": true`
2. **忽略包**: 在 changeset 中配置 `ignore`
3. **过滤发布**: 使用 pnpm filter 命令
4. **自动化**: 通过 CI/CD 确保发布流程一致

这样既保证了公共包的正常发布，又保护了内部包的私有性。
