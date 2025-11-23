# Docker 一键部署

## 快速启动

```bash
docker-compose up -d
```

## 访问应用

- 前端: http://localhost:3000
- 后端API: http://localhost:3001

## 停止服务

```bash
docker-compose down
```

## 查看日志

```bash
docker-compose logs -f
```

## 数据持久化

版本文件自动保存在 `saved_versions` 目录
