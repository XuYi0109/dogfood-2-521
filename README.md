# Vue 3 + TypeScript 脚手架

这是一个使用 Vue 3 和 TypeScript 构建的现代化前端应用脚手架。

## 特性

- ✅ Vue 3.4+ 组合式 API
- ✅ TypeScript 支持
- ✅ Vite 5.0+ 构建工具
- ✅ 现代化的开发体验
- ✅ 热重载开发服务器
- ✅ 生产环境优化构建

## 项目结构

```
├── src/
│   ├── App.vue          # 主应用组件
│   └── main.ts          # 应用入口点
├── components/          # 可复用组件目录
├── public/              # 静态资源目录
├── index.html           # HTML 模板
├── package.json         # 项目配置和依赖
├── tsconfig.json        # TypeScript 配置
├── tsconfig.node.json   # Node.js TypeScript 配置
├── vite.config.ts       # Vite 配置
└── README.md            # 项目说明
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:3000 查看应用。

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

### 类型检查

```bash
npm run type-check
```

## 脚本说明

- `npm run dev` - 启动开发服务器
- `npm run build` - 构建生产版本
- `npm run preview` - 预览生产构建
- `npm run type-check` - 运行 TypeScript 类型检查

## 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **TypeScript** - JavaScript 的超集，提供类型安全
- **Vite** - 下一代前端构建工具
- **Vue 单文件组件** - 模板、脚本和样式的封装

## 开发指南

### 添加新组件

在 `components/` 目录下创建新的 `.vue` 文件：

```vue
<template>
  <div>
    <!-- 组件模板 -->
  </div>
</template>

<script setup lang="ts">
// 组件逻辑
</script>

<style scoped>
/* 组件样式 */
</style>
```

### 类型定义

项目已配置 TypeScript 严格模式，建议为所有变量和函数定义类型：

```typescript
const count = ref<number>(0)
const message = ref<string>('')

const increment = (): void => {
  count.value++
}
```

## 配置说明

### TypeScript 配置

- `tsconfig.json` - 主 TypeScript 配置
- `tsconfig.node.json` - Node.js 环境配置

### Vite 配置

- 开发服务器端口：3000
- 路径别名：`@` 指向 `src` 目录
- 自动打开浏览器

## 浏览器支持

支持现代浏览器，包括：
- Chrome >= 61
- Firefox >= 60
- Safari >= 12
- Edge >= 79

## 许可证

MIT