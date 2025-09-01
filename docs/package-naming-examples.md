# Monorepo 包命名策略示例

## 1. 统一 Scope 策略（推荐给个人/小团队）

```
packages/
├── utils/              → @hilime/utils
├── ui/                 → @hilime/ui  
├── shared/             → @hilime/shared
├── icons/              → @hilime/icons
├── themes/             → @hilime/themes
└── cli/                → @hilime/cli
```

**优点：**
- 品牌一致性强
- 易于管理和发现
- 发布权限统一

## 2. 功能域分组策略（适合大型项目）

```
packages/
├── frontend/
│   ├── react-ui/       → @hilime/react-ui
│   ├── vue-ui/         → @hilime/vue-ui
│   └── design-tokens/  → @hilime/design-tokens
├── backend/
│   ├── api-utils/      → @hilime/api-utils
│   ├── db-tools/       → @hilime/db-tools
│   └── auth/           → @hilime/auth
├── shared/
│   ├── types/          → @hilime/types
│   ├── utils/          → @hilime/utils
│   └── config/         → @hilime/config
└── tools/
    ├── build-tools/    → @hilime/build-tools
    ├── eslint-config/  → @hilime/eslint-config
    └── cli/            → @hilime/cli
```

## 3. 混合命名策略（最灵活）

```
packages/
├── core/
│   ├── utils/          → @hilime/utils
│   ├── types/          → @hilime/types
│   └── config/         → @hilime/config
├── ui/
│   ├── react/          → @hilime/react-components
│   ├── vue/            → @other-scope/vue-kit
│   └── angular/        → awesome-angular-ui (无 scope)
├── tools/
│   ├── webpack/        → @build-tools/webpack-config
│   ├── rollup/         → rollup-config-hilime
│   └── vite/           → @hilime/vite-config
└── apps/
    ├── admin/          → admin-dashboard (私有，不发布)
    ├── mobile/         → mobile-app (私有，不发布)
    └── website/        → hilime-website (私有，不发布)
```

## 4. 企业级复杂示例

```
packages/
├── @hilime/
│   ├── core-utils/     → @hilime/core-utils
│   ├── ui-library/     → @hilime/ui-library  
│   ├── theme-system/   → @hilime/theme-system
│   └── icons/          → @hilime/icons
├── @hilime-internal/   (内部包，不对外发布)
│   ├── shared-config/  → @hilime-internal/shared-config
│   ├── test-utils/     → @hilime-internal/test-utils
│   └── dev-tools/      → @hilime-internal/dev-tools
├── @third-party/       (第三方集成)
│   ├── stripe-helpers/ → @hilime/stripe-helpers
│   ├── aws-utils/      → @hilime/aws-utils
│   └── analytics/      → @hilime/analytics
└── legacy/             (遗留包，逐步迁移)
    ├── old-utils/      → hilime-old-utils
    ├── legacy-ui/      → legacy-ui-components
    └── deprecated/     → @deprecated/old-package
```

## 5. 命名最佳实践

### ✅ 推荐做法：

1. **使用有意义的名称**
   ```json
   "/@hilime/react-components"  // ✅ 清晰明确
   "/@hilime/date-utils"        // ✅ 功能明确
   "/@hilime/api-client"        // ✅ 用途明确
   ```

2. **保持一致的命名约定**
   ```json
   "/@hilime/ui-components"     // ✅ kebab-case
   "/@hilime/auth-helpers"      // ✅ 一致的后缀
   "/@hilime/data-utils"        // ✅ 一致的命名风格
   ```

3. **区分公共和私有包**
   ```json
   "/@hilime/public-ui"         // 公共发布
   "/@hilime-internal/config"   // 内部使用
   "private-app"                // 应用包，不发布
   ```

### ❌ 避免的做法：

1. **名称过于简单或模糊**
   ```json
   "/@hilime/utils"             // ❌ 太宽泛
   "/@hilime/helpers"           // ❌ 不具体
   "/@hilime/stuff"             // ❌ 毫无意义
   ```

2. **命名不一致**
   ```json
   "/@hilime/UIComponents"      // ❌ PascalCase
   "/@hilime/auth_helpers"      // ❌ snake_case
   "/@hilime/dataUtils"         // ❌ camelCase
   ```

## 6. 发布策略配置

### changeset 配置支持不同 scope：

```json
// .changeset/config.json
{
  "changelog": "@changesets/cli/changelog",
  "commit": false,
  "fixed": [],
  "linked": [],
  "access": "public",
  "baseBranch": "main",
  "updateInternalDependencies": "patch",
  "ignore": [
    "admin-dashboard",
    "mobile-app", 
    "@hilime-internal/*"
  ]
}
```

### 发布命令示例：

```bash
# 发布所有 @hilime scope 的包
pnpm changeset publish --tag latest

# 发布特定包
pnpm publish --filter @hilime/ui

# 发布除内部包外的所有包  
pnpm publish --filter "!@hilime-internal/*"
```

## 总结

在 monorepo 中，包名完全可以混合使用不同的 scope 和命名方式。选择策略时考虑：

1. **团队规模** - 小团队用统一 scope，大团队可以分组
2. **发布策略** - 公共包用统一 scope，内部包可以不同
3. **维护便利性** - 一致的命名便于管理
4. **业务需求** - 不同产品线可能需要不同的品牌标识

你的 `@hilime` scope 策略是很好的选择，既有统一性又有专业性！
