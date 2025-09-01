# Monorepo 学习指南

这是一个基于 pnpm 的 monorepo 示例项目，用于学习和掌握多包管理方案。本项目演示了如何在单个仓库中管理多个相关包，以及它们之间的依赖关系和发布流程。

## 📚 目录

- [项目结构](#项目结构)
- [核心概念](#核心概念)
- [配置文件详解](#配置文件详解)
- [包管理策略](#包管理策略)
- [依赖关系](#依赖关系)
- [开发工作流](#开发工作流)
- [构建和发布](#构建和发布)
- [最佳实践](#最佳实践)
- [常见问题](#常见问题)

## 🏗️ 项目结构

```
monorepo-learning/
├── packages/                  # 公共包目录
│   ├── utils/                # 工具函数库
│   │   ├── src/
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── ui/                   # UI 组件库
│   │   ├── src/
│   │   │   ├── components/
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── shared/               # 共享类型和常量
│       ├── src/
│       │   ├── types.ts
│       │   ├── constants.ts
│       │   └── index.ts
│       ├── package.json
│       └── tsconfig.json
├── apps/                     # 应用程序目录
│   └── web-app/             # Web 应用
│       ├── src/
│       │   ├── App.tsx
│       │   ├── main.tsx
│       │   └── index.css
│       ├── index.html
│       ├── package.json
│       ├── vite.config.ts
│       └── tsconfig.json
├── tools/                    # 工具和配置包
├── scripts/                  # 构建和开发脚本
│   ├── build.sh
│   └── dev.sh
├── .changeset/              # 版本管理配置
│   ├── config.json
│   └── README.md
├── pnpm-workspace.yaml      # pnpm 工作空间配置
├── package.json             # 根包配置
├── tsconfig.json           # TypeScript 根配置
├── .npmrc                  # npm 配置
├── .gitignore             # Git 忽略文件
└── README.md              # 本文档
```

## 🧠 核心概念

### 什么是 Monorepo？

Monorepo（单一仓库）是一种代码组织策略，将多个相关项目存储在单个 Git 仓库中。与传统的多仓库（Multi-repo）方式相比，Monorepo 具有以下优势：

**优势：**
- 🔄 **统一的版本控制**：所有包共享同一个 Git 历史
- 🚀 **简化的依赖管理**：内部包之间的依赖更容易管理
- 🔧 **统一的工具链**：共享构建、测试、代码检查工具
- 📦 **原子性的跨包更改**：一次提交可以修改多个包
- 🔍 **更好的代码重用**：容易发现和重用代码

**挑战：**
- 📈 **仓库大小增长**：随着项目增多，仓库会变得很大
- 🔒 **权限管理复杂**：不同团队可能需要不同的访问权限
- 🏗️ **构建复杂性**：需要智能的构建系统避免重复构建

### 为什么选择 pnpm？

pnpm（Performance NPM）是一个快速、节省磁盘空间的包管理器，特别适合 monorepo：

**特点：**
- 🔗 **硬链接机制**：通过硬链接共享依赖，节省磁盘空间
- 📦 **严格的依赖管理**：只有直接依赖才能被访问，避免幽灵依赖
- 🏃‍♂️ **更快的安装速度**：并行安装和缓存机制
- 🎯 **内置 monorepo 支持**：原生支持工作空间（workspace）

## ⚙️ 配置文件详解

### 1. pnpm-workspace.yaml

```yaml
packages:
  # 所有在 packages 目录下的包
  - 'packages/*'
  # 应用程序目录
  - 'apps/*'
  # 工具和配置包
  - 'tools/*'
```

这个文件定义了 monorepo 的工作空间范围。pnpm 会在这些目录中查找包。

### 2. 根 package.json

```json
{
  "name": "monorepo-learning",
  "private": true,
  "scripts": {
    "build": "pnpm -r build",
    "dev": "pnpm -r dev",
    "test": "pnpm -r test"
  }
}
```

**关键点：**
- `"private": true`：防止根包被意外发布
- `pnpm -r`：递归执行命令到所有工作空间包
- `packageManager`：指定 pnpm 版本，确保团队使用相同版本

### 3. .npmrc 配置

```ini
# 严格的 peer dependencies 检查
strict-peer-dependencies=true

# 自动安装 peer dependencies
auto-install-peers=true

# 使用硬链接节省磁盘空间
link-workspace-packages=true
```

这些配置确保依赖管理的一致性和安全性。

### 4. TypeScript 配置

根 `tsconfig.json` 设置了路径映射：

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@monorepo/utils": ["./packages/utils/src"],
      "@monorepo/ui": ["./packages/ui/src"],
      "@monorepo/shared": ["./packages/shared/src"]
    }
  }
}
```

这样在开发时可以直接导入包，无需等待构建。

## 📦 包管理策略

### 包命名约定

我们使用 scoped packages 来避免命名冲突：

- `@hilime/utils` - 工具函数库
- `@hilime/ui` - UI 组件库
- `@hilime/shared` - 共享类型和常量

### 版本管理

每个包都有独立的版本号，使用 `@changesets/cli` 来管理版本更新：

```bash
# 创建一个 changeset
pnpm changeset

# 应用版本更新
pnpm changeset version

# 发布包
pnpm changeset publish
```

### Package.json 字段解释

每个包的 `package.json` 都包含重要字段：

```json
{
  "name": "@monorepo/utils",
  "main": "dist/index.js",        // CommonJS 入口
  "module": "dist/index.esm.js",  // ES Module 入口
  "types": "dist/index.d.ts",     // TypeScript 类型定义
  "exports": {                    // 现代模块导出配置
    ".": {
      "import": "./dist/index.esm.js",
      "require": "./dist/index.js",
      "types": "./dist/index.d.ts"
    }
  },
  "files": ["dist"],              // 发布时包含的文件
  "publishConfig": {              // 发布配置
    "access": "public"
  }
}
```

## 🔗 依赖关系

### 内部依赖

在 monorepo 中，包之间通过 `workspace:*` 协议引用：

```json
{
  "dependencies": {
    "@monorepo/utils": "workspace:*"
  }
}
```

这告诉 pnpm 使用工作空间中的本地版本。

### 依赖图

```
@monorepo/shared  ← 基础包（类型定义、常量）
       ↑
@monorepo/utils   ← 工具函数（无其他内部依赖）
       ↑
@monorepo/ui      ← UI 组件（依赖 utils）
       ↑
web-app           ← 应用（依赖所有包）
```

### Peer Dependencies

UI 组件库使用 `peerDependencies` 来声明 React 依赖：

```json
{
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-dom": ">=18.0.0"
  }
}
```

这避免了多个 React 实例的问题。

## 🛠️ 开发工作流

### 1. 开发环境设置

```bash
# 克隆仓库
git clone <repo-url>
cd monorepo-learning

# 安装依赖
pnpm install

# 启动开发环境
./scripts/dev.sh
# 或者
pnpm dev
```

### 2. 添加新包

```bash
# 创建新包目录
mkdir packages/new-package

# 创建 package.json
cat > packages/new-package/package.json << EOF
{
  "name": "@monorepo/new-package",
  "version": "1.0.0",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsup src/index.ts --format cjs,esm --dts"
  }
}
EOF

# 安装依赖
pnpm install
```

### 3. 添加依赖

```bash
# 给特定包添加依赖
pnpm --filter @monorepo/ui add lodash

# 给根包添加开发依赖
pnpm add -D -w eslint

# 添加内部包依赖
pnpm --filter web-app add @monorepo/new-package
```

### 4. 运行命令

```bash
# 在所有包中运行构建
pnpm -r build

# 在特定包中运行命令
pnpm --filter @monorepo/ui build

# 并行运行（更快）
pnpm -r --parallel dev
```

## 🏗️ 构建和发布

### 构建策略

我们的构建策略遵循依赖顺序：

1. **基础包**：`@monorepo/shared`, `@monorepo/utils`
2. **依赖包**：`@monorepo/ui`（依赖 utils）
3. **应用**：`web-app`（依赖所有包）

```bash
# 按依赖顺序构建
./scripts/build.sh
```

### 发布流程

#### 1. 创建 Changeset

```bash
# 交互式创建变更记录
pnpm changeset
```

这会询问：
- 哪些包发生了变化？
- 变更的类型（patch/minor/major）？
- 变更的描述

#### 2. 版本更新

```bash
# 应用变更，更新版本号
pnpm changeset version
```

这会：
- 更新相关包的版本号
- 更新 CHANGELOG.md
- 更新内部依赖的版本引用

#### 3. 发布到 NPM

```bash
# 构建并发布
pnpm release
```

或者手动：

```bash
pnpm build
pnpm changeset publish
```

### CI/CD 配置示例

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
          cache: 'pnpm'
      
      - run: pnpm install
      - run: pnpm build
      - run: pnpm test
      
      - name: Create Release Pull Request or Publish
        uses: changesets/action@v1
        with:
          publish: pnpm changeset publish
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
          NPM_TOKEN: \${{ secrets.NPM_TOKEN }}
```

## 🎯 最佳实践

### 1. 包设计原则

- **单一职责**：每个包应该有明确的职责边界
- **最小依赖**：尽量减少外部依赖，避免依赖地狱
- **稳定 API**：提供稳定的公共 API，谨慎处理破坏性变更

### 2. 依赖管理

- **使用 workspace 协议**：内部依赖始终使用 `workspace:*`
- **严格的 peer deps**：UI 组件库应该使用 peerDependencies
- **锁定版本**：生产环境使用精确版本号

### 3. 开发体验

- **路径映射**：在 TypeScript 中设置路径映射，开发时直接引用源码
- **热重载**：使用 watch 模式，包变更时自动重新构建
- **并行构建**：利用 pnpm 的并行能力提高构建速度

### 4. 版本管理

- **语义化版本**：严格遵循 SemVer 规范
- **变更记录**：使用 changesets 记录每次变更
- **批量发布**：相关包一起发布，保持版本一致性

### 5. 文档和测试

- **包级文档**：每个包都应该有自己的 README
- **示例代码**：提供使用示例和最佳实践
- **单元测试**：每个包都应该有完整的测试覆盖

## ❓ 常见问题

### Q1: 包之间的循环依赖怎么处理？

**A:** 避免循环依赖的几种方法：
- 重新设计包的职责边界
- 提取共同依赖到新的基础包
- 使用依赖注入或事件系统解耦

### Q2: 如何处理包的版本不兼容？

**A:** 
- 使用 peerDependencies 声明兼容的版本范围
- 利用 changesets 的版本管理功能
- 编写迁移指南帮助用户升级

### Q3: Monorepo 变得太大怎么办？

**A:** 考虑以下策略：
- 拆分为多个相关的 monorepo
- 使用 Git 的 sparse-checkout 功能
- 实现增量构建和测试

### Q4: 如何管理不同包的发布权限？

**A:** 
- 使用 NPM 组织（Organizations）管理包权限
- 配置 CI/CD 时使用不同的 NPM token
- 使用 .changeset/config.json 的 ignore 字段控制发布

### Q5: 开发时如何调试包之间的问题？

**A:** 
- 使用 TypeScript 的源映射（source maps）
- 配置 IDE 的调试断点
- 利用 pnpm link 进行本地调试

## 🚀 快速开始

1. **克隆项目**：
   ```bash
   git clone <this-repo>
   cd monorepo-learning
   ```

2. **安装依赖**：
   ```bash
   pnpm install
   ```

3. **启动开发**：
   ```bash
   ./scripts/dev.sh
   ```

4. **打开浏览器**：访问 http://localhost:3000

5. **修改代码**：尝试修改 `packages/utils/src/index.ts` 中的函数，观察热重载效果

6. **构建项目**：
   ```bash
   pnpm build
   ```

## 📖 进一步学习

- [pnpm 官方文档](https://pnpm.io/)
- [Changesets 文档](https://github.com/changesets/changesets)
- [Monorepo 最佳实践](https://monorepo.tools/)
- [Rush.js - 另一个 monorepo 工具](https://rushjs.io/)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进这个学习项目！

---

通过这个项目，你应该能够深入理解 monorepo 的核心概念、配置方法、依赖管理和发布流程。这些知识将帮助你在实际项目中更好地组织和管理代码。
