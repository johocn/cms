# Git工作流程指南

## 分支策略

```
main          # 主分支（稳定版本）
└── develop   # 开发分支（集成测试）
    └── feature/*  # 功能分支
    └── bugfix/*   # 修复分支
    └── hotfix/*   # 热修复分支
```

## 开发流程

### 1. 创建功能开发新功能
```bash
# 创建功能分支
git checkout develop
git checkout -b feature/your-feature-name
```

### 2. 开发完成后提交
```bash
git add .
git commit -m "feat: 描述你的功能"
```

### 3. 合并到develop分支
```bash
git checkout develop
git merge feature/your-feature-name
git branch -d feature/your-feature-name
```

### 4. 发布时合并到main并创建标签
```bash
git checkout main
git merge develop
git tag -a v1.1.0 -m "稳定版本1.1.0"
```

## 回滚到稳定版本

### 查看所有版本标签
```bash
git tag
```

### 回滚到指定版本
```bash
git checkout v1.0.0
```

### 强制回滚（谨慎使用）
```bash
git reset --hard v1.0.0
git push -f origin main
```

## 提交信息规范

- `feat:` 新功能
- `fix:` 修复bug
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 重构
- `test:` 测试相关
- `chore:` 构建过程或辅助工具的变动