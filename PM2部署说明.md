# PM2 部署说明

## 前置要求

确保已安装 pm2：
```bash
npm install -g pm2
```

## 使用方式

### 方式一：直接使用 pm2 命令

```bash
# 启动应用
pm2 start server.js --name xxzsweb

# 查看状态
pm2 status

# 查看日志
pm2 logs xxzsweb

# 停止应用
pm2 stop xxzsweb

# 重启应用
pm2 restart xxzsweb

# 删除应用
pm2 delete xxzsweb
```

### 方式二：使用 npm 脚本

```bash
# 启动应用
npm run pm2:start

# 停止应用
npm run pm2:stop

# 重启应用
npm run pm2:restart

# 删除应用
npm run pm2:delete

# 查看日志
npm run pm2:logs

# 查看状态
npm run pm2:status
```

## 生产环境部署

1. 先构建应用：
```bash
npm run build
```

2. 设置环境变量为生产模式：
```bash
$env:NODE_ENV="production"
```

3. 启动应用：
```bash
pm2 start server.js --name xxzsweb
```

## Caddyfile 配置

当前 Caddyfile 已正确配置，使用域名 xxzs.233899.xyz 并反向代理到本地 3005 端口：

```caddy
xxzs.233899.xyz {
	@transform_port_query {
		query XTransformPort=*
	}

	handle @transform_port_query {
		reverse_proxy localhost:{query.XTransformPort} {
			header_up Host {host}
			header_up X-Forwarded-For {remote_host}
			header_up X-Forwarded-Proto {scheme}
			header_up X-Real-IP {remote_host}
		}
	}

	handle {
		reverse_proxy localhost:3005 {
			header_up Host {host}
			header_up X-Forwarded-For {remote_host}
			header_up X-Forwarded-Proto {scheme}
			header_up X-Real-IP {remote_host}
		}
	}
}
```

访问地址：https://xxzs.233899.xyz

## PM2 常用命令

```bash
# 查看所有应用状态
pm2 list

# 查看某个应用的详细信息
pm2 show xxzsweb

# 清空日志
pm2 flush

# 监控应用
pm2 monit

# 保存当前进程列表
pm2 save

# 设置开机自启
pm2 startup
```
