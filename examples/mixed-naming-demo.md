# 混合包命名示例

## 假设你要扩展当前的 monorepo，可以这样组织：

```
monorepo-learning/
├── packages/
│   ├── utils/              → @hilime/utils ✅
│   ├── ui/                 → @hilime/ui ✅  
│   ├── shared/             → @hilime/shared ✅
│   ├── icons/              → @hilime/icons (新增)
│   └── themes/             → @hilime/themes (新增)
├── tools/
│   ├── eslint-config/      → @hilime/eslint-config
│   ├── webpack-config/     → hilime-webpack-config (无 scope)
│   └── build-scripts/      → @build-tools/hilime (其他 scope)
├── apps/
│   ├── web-app/            → web-app (私有，不发布)
│   ├── admin-dashboard/    → admin-dashboard (私有)
│   └── mobile-app/         → mobile-app (私有)
└── integrations/
    ├── stripe-helpers/     → @hilime/stripe
    ├── aws-sdk-wrapper/    → awesome-aws-hilime (无 scope)
    └── analytics/          → @third-party/hilime-analytics
```

## pnpm-workspace.yaml 配置：

```yaml
packages:
  - 'packages/*'        # @hilime scope 包
  - 'tools/*'           # 混合 scope 工具包  
  - 'apps/*'            # 私有应用
  - 'integrations/*'    # 第三方集成包
```

## package.json 依赖示例：

```json
{
  "dependencies": {
    "@hilime/utils": "workspace:*",
    "@hilime/ui": "workspace:*", 
    "hilime-webpack-config": "workspace:*",
    "@build-tools/hilime": "workspace:*",
    "@third-party/hilime-analytics": "workspace:*"
  }
}
```

## 发布配置（.changeset/config.json）：

```json
{
  "ignore": [
    "web-app",
    "admin-dashboard", 
    "mobile-app"
  ]
}
```

这样所有的包都可以独立发布，只有应用被忽略。
