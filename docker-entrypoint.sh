#!/bin/sh

# 启动后端服务
echo "🚀 启动后端服务..."
cd /app/backend
node index.js &

# 等待后端启动
sleep 2

# 启动前端服务
echo "🌐 启动前端服务..."
cd /app/frontend
serve -s . -l 3000 &

# 保持容器运行
wait
