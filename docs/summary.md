# Monorepo 包管理和发布策略总结

## 🏗️ tools 目录的设计思路

### 最初设计目的
`tools` 目录用于存放**开发工具类的包**，这些包服务于整个 monorepo 的开发和构建流程。

### 实际创建的工具包

1. **@hilime/eslint-config** - 共享的 ESLint 配置
   - 📦 **发布到 NPM**: ✅ 可供其他项目使用
   - 🎯 **用途**: 统一代码规范，可被外部项目引用

2. **@hilime/tsconfig** - 共享的 TypeScript 配置
   - 📦 **发布到 NPM**: ✅ 可供其他项目使用
   - 🎯 **用途**: 标准化 TS 配置，方便项目复用

3. **@hilime-internal/build-utils** - 内部构建工具
   - 📦 **不发布到 NPM**: ❌ 仅内部使用 (`private: true`)
   - 🎯 **用途**: 提供构建辅助函数，如清理目录、复制文件等

## 📋 包分类和发布策略

### 公共发布包（会发布到 NPM）
```
✅ @hilime/utils          - 通用工具函数
✅ @hilime/ui             - UI 组件库  
✅ @hilime/shared         - 共享类型和常量
✅ @hilime/eslint-config  - ESLint 配置
✅ @hilime/tsconfig       - TypeScript 配置
```

### 私有包（不会发布到 NPM）
```
❌ @hilime-internal/build-utils  - 内部构建工具 (private: true)
❌ web-app                       - Web 应用 (private: true)
```

## 🔧 发布策略配置方法

### 方法 1: package.json 中设置 private
```json
{
  "name": "@hilime-internal/build-utils",
  "private": true,  // 阻止发布
  "version": "1.0.0"
}
```

### 方法 2: changeset 配置中忽略
```json
// .changeset/config.json
{
  "ignore": [
    "web-app",
    "@hilime-internal/build-utils"
  ]
}
```

### 方法 3: 发布命令过滤
```bash
# 只发布 @hilime scope 的包
pnpm publish -r --filter "@hilime/*" --filter "!@hilime-internal/*"

# 发布特定包
pnpm publish --filter @hilime/utils
```

## 📊 版本控制工作流

### 1. 开发阶段
```bash
# 正常开发代码
git add .
git commit -m "feat: 添加新功能"
```

### 2. 记录变更
```bash
# 创建 changeset（交互式）
pnpm changeset

# 或手动创建 changeset 文件
cat > .changeset/my-change.md << EOF
---
"@hilime/utils": minor
"@hilime/ui": patch
---

Add new utility function and fix UI bug
EOF
```

### 3. 版本更新
```bash
# 应用所有 changeset，更新版本号
pnpm changeset:version
```

这会：
- 更新包的版本号
- 生成 CHANGELOG.md
- 删除已应用的 changeset 文件
- 更新依赖包的版本引用

### 4. 发布
```bash
# 发布所有有变更的包
pnpm changeset:publish

# 或分步发布
pnpm release:utils    # 只发布 utils
pnpm release:ui       # 只发布 UI
pnpm release:public   # 发布所有公共包
```

## 🎯 实用命令速查

### 检查命令
```bash
pnpm changeset status              # 查看变更状态
pnpm ls --depth=0                  # 查看当前版本
pnpm check:publishable             # 查看可发布的包
```

### 版本管理
```bash
pnpm changeset                     # 创建变更记录
pnpm changeset:version             # 更新版本号
pnpm changeset:publish             # 发布到 NPM
```

### 构建和测试
```bash
pnpm build                         # 构建所有包
pnpm test                          # 测试所有包
pnpm clean                         # 清理构建文件
```

### 分别发布
```bash
pnpm release:utils                 # 发布工具包
pnpm release:ui                    # 发布 UI 包
pnpm release:tools                 # 发布配置工具
pnpm release:public                # 发布所有公共包
```

## ⚙️ 版本策略配置

### 语义化版本
- **MAJOR** (1.0.0): 破坏性变更，不兼容的 API 更改
- **MINOR** (0.1.0): 新功能，向后兼容的功能增加
- **PATCH** (0.0.1): Bug 修复，向后兼容的问题修复

### 依赖更新策略
```json
// .changeset/config.json
{
  "updateInternalDependencies": "patch"  // 内部依赖更新时使用 patch
}
```

### 版本同步策略
```json
{
  "linked": [
    // 这些包的版本会相关联
    ["@hilime/utils", "@hilime/ui"]
  ],
  "fixed": [
    // 这些包的版本会保持完全一致
    ["@hilime/eslint-config", "@hilime/tsconfig"]
  ]
}
```

## 🚀 最佳实践建议

### 1. 包命名策略
- **公共包**: 使用统一的 `@hilime/*` scope
- **内部包**: 使用 `@hilime-internal/*` 或设置 `private: true`
- **工具包**: 可以混合使用不同的命名策略

### 2. 发布节奏
- **功能开发**: 持续创建 changeset 记录变更
- **定期发布**: 如每周或每两周批量发布
- **热修复**: 紧急修复可以单独发布

### 3. 权限管理
- 确保你有 `@hilime` scope 的 NPM 发布权限
- 使用 `npm login` 登录 NPM 账户
- 配置 CI/CD 时使用 NPM_TOKEN

### 4. 安全考虑
- 私有包绝不会被意外发布（多重保护）
- 公共包发布前进行构建和测试验证
- 使用 changeset 确保版本管理的一致性

## 📈 下一步建议

1. **设置 NPM 权限**: 确保能发布 `@hilime/*` 包
2. **配置 CI/CD**: 自动化发布流程
3. **编写测试**: 确保包的质量
4. **文档完善**: 为每个包写详细的 README
5. **示例项目**: 创建使用这些包的示例项目

现在你的 monorepo 已经完全具备了**生产级别的包管理和发布能力**！🎉
