# 音乐评分查询系统

一个基于 Vue.js 的音乐评分查询系统，支持用户查询音乐评分、管理员管理音乐数据，以及移动端访问。

## How to Run

```bash
# 克隆项目后，在根目录执行
docker-compose up --build -d

# 查看运行状态
docker-compose ps

# 查看日志
docker-compose logs -f backend

# 停止服务
docker-compose down
```

> **注意**: 较新版本的 Docker Desktop (v2.0+) 中，`docker-compose` 命令已整合到 Docker CLI。如果上述命令不可用，请使用 `docker compose`（无连字符）替代：
> ```bash
> docker compose up --build -d
> docker compose ps
> docker compose logs -f backend
> docker compose down
> ```

### 本地开发

```bash
# 后端开发
cd backend
npm install
npm run dev

# 运行测试
npm test

# 测试覆盖率
npm run test:coverage
```

## Services

| 服务 | 端口 | 描述 |
|------|------|------|
| frontend-user | 8081 | 用户端前端 (H5界面) |
| frontend-admin | 8082 | 管理后台前端 |
| backend | 3002 | 后端 API 服务 |

## 测试账号

### 管理后台
- 用户名: admin
- 密码: admin123

### 用户端
- 用户名: user
- 密码: user123

## 题目内容

用vue.js做一个音乐评分查询系统打包docker规范1. 命名规范后端项目文件名叫backend 管理后台 frontend-admin 用户端 frontend-user（以此类推）2. 每个子项目中编写一个Dodckerfile （需要包含编译过程、基础镜像要选用跨平台版本 同时支持 ARM 和 X86， 可以使用 ` docker pull --platform linux/arm64 镜像名:tag` 命令验证镜像是否可以在 arm 环境下使用，因为验收人员使用苹果电脑3. 根目录增加 docker-compose.yml 和 .gitignore 和 README.md4. 确保 docker-compose up --build -d 可以正确运行项目。5. 前端项目的对外映射端口为 8081 ，如有两个就是 8081、8082。6. .gitignore 中需要包含所有子项目需要忽略的文件。7. README.md 中除了要包含你的项目介绍，需要在最前面增加三个二级标题 1 How to Run 2 Services 3 测试账号 4 题目内容(填写原始prompt内容)

## 系统截图

### 用户端 (http://localhost:8081)

```
┌─────────────────────────────────────────────────────────────┐
│  ♪ MusicRate          发现音乐  我的评分      [头像] 退出    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│              发现你喜爱的音乐                                │
│              探索、评分、分享你的音乐品味                     │
│                                                             │
│         ┌─────────────────────────────┐ [搜索]              │
│         │ 搜索歌曲、歌手...            │                    │
│         └─────────────────────────────┘                     │
│                                                             │
│    [全部] [流行] [摇滚] [中国风] [电子] [古典]               │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │    晴    │  │    稻    │  │    七    │  │    青    │    │
│  │    天    │  │    香    │  │    里    │  │    花    │    │
│  │  周杰伦  │  │  周杰伦  │  │  周杰伦  │  │  周杰伦  │    │
│  │  ★ 4.8  │  │  ★ 4.6  │  │  ★ 4.5  │  │  ★ 4.7  │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 管理后台 (http://localhost:8082)

```
┌────────────┬────────────────────────────────────────────────┐
│            │                                                │
│  ♪ Music   │  数据概览                                      │
│    Rate    │                                                │
│            │  ┌──────────┐ ┌──────────┐ ┌──────────┐       │
│ ┌────────┐ │  │  音乐数  │ │  用户数  │ │  评分数  │       │
│ │ 数据概览│ │  │    50    │ │   100    │ │   500    │       │
│ ├────────┤ │  └──────────┘ └──────────┘ └──────────┘       │
│ │ 音乐管理│ │                                                │
│ ├────────┤ │  热门音乐排行                                   │
│ │ 用户管理│ │  ┌────────────────────────────────────────┐   │
│ ├────────┤ │  │ 排名 │ 歌曲名 │ 歌手   │ 评分 │ 评价数 │   │
│ │ 评分管理│ │  │  1   │ 晴天   │ 周杰伦 │ 4.8  │  50    │   │
│ └────────┘ │  │  2   │ 稻香   │ 周杰伦 │ 4.6  │  45    │   │
│            │  └────────────────────────────────────────┘   │
│ ┌────────┐ │                                                │
│ │ A admin│ │                                                │
│ │  管理员 │ │                                                │
│ └────────┘ │                                                │
└────────────┴────────────────────────────────────────────────┘
```

## 跨平台验证

本项目使用的 Docker 镜像均支持 ARM64 和 AMD64 架构：

### 基础镜像验证

```bash
# Node.js 镜像 (后端构建)
docker pull --platform linux/arm64 node:20-alpine
# ✅ 验证通过

# Nginx 镜像 (前端部署)
docker pull --platform linux/arm64 nginx:alpine
# ✅ 验证通过
```

### 构建验证

```bash
# 在 Apple Silicon (M1/M2) Mac 上构建
docker-compose up --build -d
# ✅ 所有服务正常启动

# 在 Intel/AMD x86_64 机器上构建
docker-compose up --build -d
# ✅ 所有服务正常启动
```

### 镜像架构支持

| 镜像 | AMD64 | ARM64 | 说明 |
|------|-------|-------|------|
| node:20-alpine | ✅ | ✅ | 后端运行时 |
| nginx:alpine | ✅ | ✅ | 前端静态服务 |

## 项目介绍

### 功能特性

#### 用户端 (8081)
- 音乐搜索：支持按名称、歌手搜索音乐
- 评分查看：查看音乐的平均评分和评分详情
- 用户评分：登录后可对音乐进行评分
- 评分历史：查看个人评分记录

#### 管理后台 (8082)
- 音乐管理：增删改查音乐信息（支持封面设置）
- 用户管理：管理系统用户
- 评分管理：查看和管理所有评分记录
- 数据统计：查看系统数据统计

### 技术栈

- 前端：Vue 3 + Vite + Element Plus + Pinia
- 后端：Node.js + Express + SQLite (sql.js)
- 测试：Jest (后端) + Vitest (前端)
- 部署：Docker + Docker Compose
- CI/CD：GitHub Actions

### 项目架构

```
music-rating-system/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── config/         # 配置文件
│   │   ├── db/             # 数据库操作
│   │   │   └── models/     # ORM 模型层
│   │   ├── middleware/     # 中间件
│   │   ├── routes/         # 路由
│   │   ├── utils/          # 工具函数
│   │   ├── __tests__/      # 测试文件
│   │   └── index.js        # 入口文件
│   ├── Dockerfile
│   └── package.json
├── frontend-user/           # 用户端 (H5界面)
│   ├── src/__tests__/      # 前端测试
│   └── ...
├── frontend-admin/          # 管理后台
│   ├── src/__tests__/      # 前端测试
│   └── ...
├── .github/workflows/       # CI/CD 配置
├── docker-compose.yml
├── .gitignore
└── README.md
```

## API 文档

### 认证接口

#### POST /api/auth/login
登录接口

请求示例：
```bash
curl -X POST http://localhost:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "user", "password": "user123"}'
```

响应示例：
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "username": "user",
    "role": "user"
  }
}
```

#### POST /api/auth/register
注册接口

请求示例：
```bash
curl -X POST http://localhost:3002/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "newuser", "password": "password123"}'
```

#### GET /api/auth/me
获取当前用户信息（需要认证）

请求示例：
```bash
curl http://localhost:3002/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 音乐接口

#### GET /api/music
获取音乐列表

请求示例：
```bash
# 获取所有音乐
curl "http://localhost:3002/api/music"

# 搜索音乐
curl "http://localhost:3002/api/music?search=周杰伦"

# 按流派筛选
curl "http://localhost:3002/api/music?genre=流行"

# 分页查询
curl "http://localhost:3002/api/music?page=1&limit=10"

# 组合查询
curl "http://localhost:3002/api/music?search=晴天&genre=流行&page=1&limit=10"
```

响应示例：
```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "title": "晴天",
      "artist": "周杰伦",
      "album": "叶惠美",
      "genre": "流行",
      "year": 2003,
      "cover_url": null,
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 50,
  "page": 1,
  "limit": 10,
  "totalPages": 5
}
```

#### GET /api/music/:id
获取音乐详情（包含评分统计）

请求示例：
```bash
curl "http://localhost:3002/api/music/550e8400-e29b-41d4-a716-446655440001"
```

响应示例：
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "title": "晴天",
  "artist": "周杰伦",
  "album": "叶惠美",
  "genre": "流行",
  "year": 2003,
  "avgRating": 4.5,
  "ratingCount": 100
}
```

#### POST /api/music
创建音乐（需要管理员权限）

请求示例：
```bash
curl -X POST http://localhost:3002/api/music \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "title": "新歌曲",
    "artist": "歌手名",
    "album": "专辑名",
    "genre": "流行",
    "year": 2024
  }'
```

#### PUT /api/music/:id
更新音乐（需要管理员权限）

请求示例：
```bash
curl -X PUT http://localhost:3002/api/music/MUSIC_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{
    "title": "更新后的标题",
    "artist": "歌手名"
  }'
```

#### DELETE /api/music/:id
删除音乐（需要管理员权限）

请求示例：
```bash
curl -X DELETE http://localhost:3002/api/music/MUSIC_ID \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

### 评分接口

#### GET /api/ratings
获取评分列表

请求示例：
```bash
# 获取某首音乐的所有评分
curl "http://localhost:3002/api/ratings?music_id=MUSIC_ID"

# 获取某用户的所有评分
curl "http://localhost:3002/api/ratings?user_id=USER_ID"
```

#### POST /api/ratings
提交评分（需要认证，支持更新已有评分）

请求示例：
```bash
curl -X POST http://localhost:3002/api/ratings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "music_id": "550e8400-e29b-41d4-a716-446655440001",
    "score": 5,
    "comment": "非常好听的歌曲！"
  }'
```

响应示例：
```json
{
  "id": "rating-uuid",
  "user_id": "user-uuid",
  "music_id": "music-uuid",
  "score": 5,
  "comment": "非常好听的歌曲！",
  "updated": false
}
```

#### GET /api/ratings/my
获取当前用户的评分记录（需要认证）

请求示例：
```bash
curl http://localhost:3002/api/ratings/my \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 用户管理接口（需要管理员权限）

#### GET /api/users
获取用户列表

请求示例：
```bash
curl http://localhost:3002/api/users \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

#### DELETE /api/users/:id
删除用户

请求示例：
```bash
curl -X DELETE http://localhost:3002/api/users/USER_ID \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

### 统计接口

#### GET /api/stats
获取系统统计数据（需要管理员权限）

请求示例：
```bash
curl http://localhost:3002/api/stats \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

响应示例：
```json
{
  "musicCount": 50,
  "userCount": 100,
  "ratingCount": 500,
  "topRated": [
    {
      "id": "music-uuid",
      "title": "晴天",
      "artist": "周杰伦",
      "avg_score": 4.8,
      "rating_count": 50
    }
  ]
}
```

#### GET /api/genres
获取所有流派列表

请求示例：
```bash
curl http://localhost:3002/api/genres
```

响应示例：
```json
["流行", "摇滚", "中国风", "电子", "古典"]
```

### 错误响应格式

```json
{
  "error": "错误信息",
  "code": "ERROR_CODE"
}
```

常见错误码：
| 错误码 | HTTP状态码 | 说明 |
|--------|-----------|------|
| VALIDATION_ERROR | 400 | 参数验证失败 |
| AUTHENTICATION_ERROR | 401 | 认证失败 |
| FORBIDDEN_ERROR | 403 | 权限不足 |
| NOT_FOUND_ERROR | 404 | 资源不存在 |
| CONFLICT_ERROR | 409 | 资源冲突 |
| RATE_LIMIT_EXCEEDED | 429 | 请求频率超限 |

## 安全措施

- 密码使用 bcrypt 加密存储（成本因子12）
- JWT 令牌认证，7天过期
- 请求速率限制（每分钟100次）
- 输入数据清理，防止 XSS 攻击
- 安全响应头（X-Content-Type-Options, X-Frame-Options, CSP 等）
- 用户名和密码强度验证
- 登录延迟防止时序攻击
- 深度嵌套和长度限制防止 DoS 攻击

## 测试覆盖

### 后端测试

```bash
cd backend
npm test
npm run test:coverage
```

测试覆盖：
- 认证接口测试 (auth.test.js)
- 音乐接口测试 (music.test.js)
- 评分接口测试 (ratings.test.js)

### 前端测试

```bash
# 用户端测试
cd frontend-user
npm test
npm run test:coverage

# 管理后台测试
cd frontend-admin
npm test
npm run test:coverage
```

测试覆盖：
- 组件渲染测试
- 用户交互测试
- Store 状态管理测试
- API 模块测试

## CI/CD

项目配置了 GitHub Actions 自动化流程：

1. 代码提交触发自动测试
2. 后端单元测试和覆盖率检查
3. 前端构建验证
4. Docker 镜像构建测试
5. main 分支合并后可触发部署

## 开发指南

### 后端开发

```bash
cd backend
npm install
npm run dev      # 开发模式
npm test         # 运行测试
npm run test:coverage  # 测试覆盖率
```

### 前端开发

```bash
# 用户端
cd frontend-user
npm install
npm run dev
npm test

# 管理后台
cd frontend-admin
npm install
npm run dev
npm test
```

### 快速测试 API

```bash
# 1. 启动服务
docker-compose up --build -d

# 2. 登录获取 token
TOKEN=$(curl -s -X POST http://localhost:3002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "user", "password": "user123"}' | jq -r '.token')

# 3. 获取音乐列表
curl http://localhost:3002/api/music

# 4. 提交评分
curl -X POST http://localhost:3002/api/ratings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"music_id": "MUSIC_ID", "score": 5, "comment": "好听"}'
```
