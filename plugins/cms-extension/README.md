# CMS Extension Plugin

## 功能说明
- 二开功能开发在此插件中进行
- 与主项目保持隔离
- 便于复用和维护

## 目录结构
```
plugins/cms-extension/
├── controllers/    # 控制器
├── services/       # 服务
├── models/         # 数据模型
├── config/         # 配置
├── routes/         # 路由
└── index.js        # 入口文件
```

## 开发规范
1. 所有二开功能在此插件中实现
2. 保持插件功能独立，不修改主项目核心代码
3. 使用Git分支管理功能开发