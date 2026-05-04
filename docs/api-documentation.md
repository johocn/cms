# 商业社群综合平台 API 文档

## 概述

本文档描述了商业社群综合平台的RESTful API接口，包含用户管理、内容管理、题库管理、积分系统、分销系统等模块。

---

## 基础信息

- **基础URL**: `http://localhost:1337/api`
- **认证方式**: JWT Token（Bearer Authentication）
- **数据格式**: JSON
- **字符编码**: UTF-8

---

## 目录

1. [用户模块](#1-用户模块)
2. [内容模块](#2-内容模块)
3. [题库模块](#3-题库模块)
4. [答题模块](#4-答题模块)
5. [积分模块](#5-积分模块)
6. [商品模块](#6-商品模块)
7. [订单模块](#7-订单模块)
8. [渠道模块](#8-渠道模块)
9. [邀请码模块](#9-邀请码模块)

---

## 1. 用户模块

### 1.1 用户注册（带邀请码）

**POST** `/api/auth/local/register`

请求体：
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "invitationCode": "string (可选)"
}
```

成功响应（200）：
```json
{
  "jwt": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "user123",
    "email": "user@example.com",
    "pointBalance": 0,
    "userLevel": 1,
    "memberStatus": "non-member",
    "referrer": null
  }
}
```

### 1.2 用户登录

**POST** `/api/auth/local`

请求体：
```json
{
  "identifier": "string (email或username)",
  "password": "string"
}
```

成功响应（200）：
```json
{
  "jwt": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "user123",
    "email": "user@example.com",
    "pointBalance": 100,
    "userLevel": 2,
    "memberStatus": "member"
  }
}
```

### 1.3 获取当前用户信息

**GET** `/api/users/me`

请求头：`Authorization: Bearer <token>`

成功响应（200）：
```json
{
  "id": 1,
  "username": "user123",
  "email": "user@example.com",
  "pointBalance": 100,
  "userLevel": 2,
  "memberStatus": "member",
  "distributionLevel": 1,
  "invitationCode": "ABC123"
}
```

---

## 2. 内容模块

### 2.1 获取内容列表

**GET** `/api/contents`

查询参数：
| 参数 | 类型 | 说明 |
|------|------|------|
| categoryId | number | 分类ID |
| contentType | string | video/audio |
| page | number | 页码（默认1） |
| pageSize | number | 每页数量（默认20） |

成功响应（200）：
```json
{
  "data": [
    {
      "id": 1,
      "title": "视频标题",
      "contentType": "video",
      "description": "视频描述",
      "previewDuration": 60,
      "accessType": "free",
      "requiredPoints": 0,
      "playCount": 100,
      "categories": [...],
      "tags": [...]
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "pageCount": 5,
      "total": 100
    }
  }
}
```

### 2.2 获取单个内容

**GET** `/api/contents/:id`

请求头：`Authorization: Bearer <token> (可选)`

成功响应（200）：
```json
{
  "id": 1,
  "title": "视频标题",
  "contentType": "video",
  "description": "视频描述",
  "file": {
    "url": "/uploads/video.mp4"
  },
  "thumbnail": {
    "url": "/uploads/thumbnail.jpg"
  },
  "duration": 3600,
  "previewDuration": 60,
  "accessType": "points",
  "requiredPoints": 50,
  "requiredLevel": 1,
  "requiredMemberStatus": "none",
  "playCount": 100,
  "completeRate": 85.5,
  "avgWatchTime": 1800,
  "questions": [...]
}
```

### 2.3 创建内容

**POST** `/api/contents`

请求头：`Authorization: Bearer <token>`

请求体：
```json
{
  "title": "string",
  "description": "string",
  "contentType": "video|audio",
  "file": "number (媒体ID)",
  "thumbnail": "number (媒体ID,可选)",
  "duration": "number",
  "previewDuration": "number (默认60)",
  "accessType": "free|points|paid|member",
  "requiredPoints": "number (默认0)",
  "requiredLevel": "number (默认1)",
  "requiredMemberStatus": "none|member|vip|vip-plus"
}
```

### 2.4 检查内容访问权限

**GET** `/api/contents/:id/access`

请求头：`Authorization: Bearer <token> (可选)`

成功响应（200）：
```json
{
  "hasAccess": true,
  "canPreview": true,
  "previewDuration": 60,
  "requiredPoints": 50,
  "userPoints": 100
}
```

---

## 3. 题库模块

### 3.1 获取题目列表

**GET** `/api/questions`

查询参数：
| 参数 | 类型 | 说明 |
|------|------|------|
| contentId | number | 关联内容ID |
| categoryId | number | 分类ID |
| type | string | single/multiple/judge |

成功响应（200）：
```json
{
  "data": [
    {
      "id": 1,
      "title": "题目内容",
      "type": "single",
      "options": [
        {"label": "A", "content": "选项A"},
        {"label": "B", "content": "选项B"},
        {"label": "C", "content": "选项C"},
        {"label": "D", "content": "选项D"}
      ],
      "answer": "B",
      "analysis": "答案解析",
      "score": 10,
      "difficulty": "medium",
      "status": "active"
    }
  ]
}
```

### 3.2 创建题目

**POST** `/api/questions`

请求头：`Authorization: Bearer <token>`

请求体：
```json
{
  "title": "string",
  "type": "single|multiple|judge",
  "options": [
    {"label": "A", "content": "选项A"},
    {"label": "B", "content": "选项B"}
  ],
  "answer": "string|array",
  "analysis": "string (可选)",
  "score": "number (默认10)",
  "contentId": "number (可选)",
  "categoryId": "number (可选)",
  "difficulty": "easy|medium|hard (默认medium)"
}
```

### 3.3 批量导入题目

**POST** `/api/questions/batch-import`

请求头：`Authorization: Bearer <token>`

请求体：
```json
{
  "questions": [
    {
      "title": "题目1",
      "type": "single",
      "options": [...],
      "answer": "A",
      "score": 10
    },
    {
      "title": "题目2",
      "type": "multiple",
      "options": [...],
      "answer": ["A", "B"],
      "score": 20
    }
  ]
}
```

成功响应（200）：
```json
{
  "results": [
    {"success": true, "id": 1},
    {"success": true, "id": 2}
  ]
}
```

---

## 4. 答题模块

### 4.1 提交答案

**POST** `/api/quiz/submit`

请求头：`Authorization: Bearer <token>`

请求体：
```json
{
  "questionId": "number",
  "answer": "string|array"
}
```

成功响应（200）：
```json
{
  "success": true,
  "data": {
    "quizRecord": {...},
    "isCorrect": true,
    "score": 10,
    "analysis": "答案解析",
    "pointRecord": {...}
  }
}
```

失败响应（400）：
```json
{
  "error": "今日已答过此题"
}
```

### 4.2 获取答题统计

**GET** `/api/quiz/stats`

请求头：`Authorization: Bearer <token>`

成功响应（200）：
```json
{
  "success": true,
  "data": {
    "todayCount": 5,
    "todayCorrect": 4,
    "todayAccuracy": "80.0",
    "totalCount": 100,
    "totalCorrect": 85,
    "totalAccuracy": "85.0"
  }
}
```

### 4.3 获取答题历史

**GET** `/api/quiz/history?page=1&pageSize=20`

请求头：`Authorization: Bearer <token>`

成功响应（200）：
```json
{
  "success": true,
  "data": {
    "results": [
      {
        "id": 1,
        "question": {...},
        "userAnswer": "B",
        "isCorrect": true,
        "score": 10,
        "createdAt": "2024-01-01T12:00:00Z"
      }
    ]
  }
}
```

---

## 5. 积分模块

### 5.1 获取积分余额

**GET** `/api/point-records/balance`

请求头：`Authorization: Bearer <token>`

成功响应（200）：
```json
{
  "success": true,
  "data": {
    "balance": 500
  }
}
```

### 5.2 获取积分记录

**GET** `/api/point-records/my-records?type=earn`

请求头：`Authorization: Bearer <token>`

查询参数：
| 参数 | 类型 | 说明 |
|------|------|------|
| type | string | earn/spend/expire (可选) |

成功响应（200）：
```json
{
  "success": true,
  "data": {
    "results": [
      {
        "id": 1,
        "amount": 10,
        "type": "earn",
        "source": "quiz",
        "description": "答题获得",
        "createdAt": "2024-01-01T12:00:00Z"
      }
    ]
  }
}
```

### 5.3 管理员添加积分

**POST** `/api/point-records/add`

请求头：`Authorization: Bearer <token>`

请求体：
```json
{
  "userId": "number",
  "amount": "number",
  "source": "string",
  "description": "string (可选)",
  "expiresAt": "datetime (可选，默认1年后)"
}
```

### 5.4 管理员扣除积分

**POST** `/api/point-records/deduct`

请求头：`Authorization: Bearer <token>`

请求体：
```json
{
  "userId": "number",
  "amount": "number",
  "source": "string",
  "description": "string (可选)",
  "orderId": "string (可选)"
}
```

---

## 6. 商品模块

### 6.1 获取商品列表

**GET** `/api/products`

查询参数：
| 参数 | 类型 | 说明 |
|------|------|------|
| categoryId | number | 分类ID |
| type | string | physical/digital/coupon |

成功响应（200）：
```json
{
  "data": [
    {
      "id": 1,
      "name": "商品名称",
      "description": "商品描述",
      "price": 100.00,
      "points": 500,
      "stock": 100,
      "sales": 50,
      "type": "physical",
      "image": {...},
      "validityStart": "2024-01-01",
      "validityEnd": "2024-12-31"
    }
  ]
}
```

### 6.2 积分兑换商品

**POST** `/api/products/:id/exchange`

请求头：`Authorization: Bearer <token>`

成功响应（200）：
```json
{
  "success": true,
  "data": {
    "order": {...},
    "pointRecord": {...}
  }
}
```

失败响应（400）：
```json
{
  "error": "积分不足"
}
```

---

## 7. 订单模块

### 7.1 获取订单列表

**GET** `/api/orders`

请求头：`Authorization: Bearer <token>`

成功响应（200）：
```json
{
  "data": [
    {
      "id": 1,
      "product": {...},
      "points": 500,
      "status": "completed",
      "consumeCode": "ABC12345",
      "consumedAt": null,
      "createdAt": "2024-01-01T12:00:00Z"
    }
  ]
}
```

### 7.2 线下核销

**POST** `/api/orders/consume`

请求头：`Authorization: Bearer <token>`

请求体：
```json
{
  "consumeCode": "string"
}
```

成功响应（200）：
```json
{
  "success": true,
  "data": {
    "order": {
      "id": 1,
      "status": "completed",
      "consumedAt": "2024-01-01T12:00:00Z",
      "consumer": {...}
    }
  }
}
```

---

## 8. 渠道模块

### 8.1 创建渠道

**POST** `/api/channels`

请求头：`Authorization: Bearer <token>`

请求体：
```json
{
  "name": "string",
  "code": "string (唯一)",
  "prefix": "string (可选)",
  "regionId": "number (可选)"
}
```

### 8.2 获取渠道列表

**GET** `/api/channels`

成功响应（200）：
```json
{
  "data": [
    {
      "id": 1,
      "name": "渠道名称",
      "code": "CHANNEL001",
      "prefix": "CH",
      "registeredUsers": 100,
      "totalPoints": 5000,
      "isActive": true
    }
  ]
}
```

---

## 9. 邀请码模块

### 9.1 生成邀请码

**POST** `/api/invitation-codes`

请求头：`Authorization: Bearer <token>`

请求体：
```json
{
  "maxUses": "number (默认10)",
  "expiredAt": "date (可选)",
  "channelId": "number (可选)"
}
```

成功响应（200）：
```json
{
  "data": {
    "id": 1,
    "code": "INV123456",
    "user": {...},
    "usedCount": 0,
    "maxUses": 10,
    "isActive": true
  }
}
```

---

## 错误响应格式

```json
{
  "error": {
    "status": 400,
    "message": "错误描述"
  }
}
```

## 状态码说明

| 状态码 | 说明 |
|--------|------|
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权（需要登录） |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 更新日志

| 日期 | 版本 | 更新内容 |
|------|------|----------|
| 2024-01-01 | v1.0 | 初始版本 |