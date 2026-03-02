# 构建阶段 - 使用 Node.js Alpine 镜像，支持 ARM64 和 AMD64
FROM node:20-alpine AS builder

WORKDIR /app

# 复制 package 文件并安装所有依赖（包括 devDependencies 用于编译）
COPY package*.json ./
RUN npm install

# 复制源代码和构建脚本
COPY src ./src
COPY scripts ./scripts

# 执行编译构建
RUN npm run build

# 生产阶段 - 使用更精简的镜像
FROM node:20-alpine

WORKDIR /app

# 安装 wget 用于健康检查
RUN apk add --no-cache wget

# 复制 package 文件并仅安装生产依赖
COPY package*.json ./
RUN npm install --omit=dev

# 从构建阶段复制编译产物
COPY --from=builder /app/dist ./dist

# 创建数据目录和日志目录
RUN mkdir -p /app/data /app/logs

# 设置环境变量
ENV NODE_ENV=production
ENV PORT=3000
ENV LOG_LEVEL=info

EXPOSE 3000

CMD ["node", "dist/index.js"]
