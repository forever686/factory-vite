# 前端构建
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 后端构建
FROM node:20-alpine AS backend-builder
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci
COPY server/ ./
RUN npm run build

# 生产环境
FROM node:20-alpine
WORKDIR /app

# 安装 serve
RUN npm install -g serve

# 复制构建产物
COPY --from=frontend-builder /app/dist /app/frontend
COPY --from=backend-builder /app/server/dist /app/backend
COPY --from=backend-builder /app/server/node_modules /app/backend/node_modules
COPY --from=backend-builder /app/server/package.json /app/backend/

# 创建数据目录
RUN mkdir -p /app/saved_versions

# 复制启动脚本
COPY docker-entrypoint.sh /app/
RUN chmod +x /app/docker-entrypoint.sh

EXPOSE 3000 3001

ENTRYPOINT ["/app/docker-entrypoint.sh"]
