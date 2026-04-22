# 🚀 Mem Note - AI智能工作助手

<div align="center">

![Mem Note Logo](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Platform](https://img.shields.io/badge/platform-Windows-lightgrey.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)

**一个功能强大的Windows桌面应用程序，专门用于对接大模型，自动创建文件、记录日报、生成周报，并集成GitHub仓库管理。**

[功能特性](#-功能特性) • [快速开始](#-快速开始) • [使用指南](#-使用指南) • [开发文档](#-开发文档) • [贡献指南](#-贡献指南)

</div>

---

## 📋 目录

- [功能特性](#-功能特性)
- [技术栈](#-技术栈)
- [快速开始](#-快速开始)
- [使用指南](#-使用指南)
- [配置说明](#-配置说明)
- [项目结构](#-项目结构)
- [开发文档](#-开发文档)
- [常见问题](#-常见问题)
- [贡献指南](#-贡献指南)
- [许可证](#-许可证)

---

## ✨ 功能特性

### 🤖 AI智能助手
- **多模型支持**：OpenAI GPT系列、Claude系列、自定义API
- **智能对话**：支持上下文记忆的自然语言交互
- **内容生成**：自动生成日报、周报、文档内容
- **模板系统**：预设常用提示词模板

### 📝 日报管理系统
- **每日记录**：结构化的工作内容记录
- **AI辅助**：智能生成日报内容和建议
- **任务管理**：完成的任务、成就、挑战分类
- **历史查询**：按日期检索历史日报

### 📊 周报自动生成
- **智能汇总**：基于日报自动生成周报
- **时间范围**：支持自定义时间段选择
- **格式导出**：Markdown格式，便于编辑和分享
- **内容优化**：AI提炼重点和亮点

### 📁 文件管理
- **自动创建**：根据内容自动生成文件
- **分类存储**：日报、周报、项目、笔记分类
- **快速预览**：内置文件预览功能
- **本地管理**：完全本地化，隐私安全

### 🔗 GitHub集成
- **仓库管理**：创建、查看、管理GitHub仓库
- **自动提交**：一键提交文件到GitHub
- **Issue跟踪**：创建和管理GitHub Issues
- **多账号支持**：支持多个GitHub账号配置

### ⚙️ 设置管理
- **个性化配置**：AI模型、GitHub账号等配置
- **主题切换**：浅色、深色、跟随系统
- **数据持久化**：配置自动保存
- **高级选项**：调试模式、日志级别等

---

## 🛠️ 技术栈

### 前端技术
- **Electron** - 跨平台桌面应用框架
- **React 18** - 现代化UI框架
- **TypeScript** - 类型安全的JavaScript
- **Vite** - 快速的构建工具
- **Ant Design** - 企业级UI组件库

### 后端技术
- **Node.js** - 服务端运行环境
- **SQLite** - 轻量级本地数据库
- **Electron IPC** - 进程间通信

### 工具库
- **Axios** - HTTP客户端
- **date-fns** - 日期处理
- **electron-store** - 配置管理

---

## 🚀 快速开始

### 环境要求

- **Node.js** >= 18.0.0
- **npm** >= 8.0.0
- **操作系统**：Windows 10/11
- **内存**：建议 >= 4GB
- **磁盘空间**：建议 >= 500MB

### 安装步骤

#### 1. 克隆仓库

```bash
git clone https://github.com/279458179/Mem_note.git
cd Mem_note
```

#### 2. 安装依赖

```bash
npm install
```

> **注意**：首次安装可能需要5-10分钟，取决于网络速度。

#### 3. 启动应用

**方式一：使用快速启动脚本（推荐）**

```bash
# Windows用户双击运行
quick-start.bat
```

**方式二：手动启动**

```bash
# 终端1：启动Vite开发服务器
npm run dev

# 终端2：启动Electron应用
npm run electron:dev
```

#### 4. 构建生产版本

```bash
# 构建项目
npm run build

# 打包Windows应用
npm run electron:build
```

构建完成后，安装包位于 `dist/` 目录。

---

## 📖 使用指南

### 1. 配置AI模型

首次使用需要配置AI模型：

1. 打开应用，进入"设置"页面
2. 选择AI提供商（OpenAI/Claude/自定义）
3. 输入API密钥
4. 选择模型名称
5. 点击"测试连接"验证配置

**支持的模型：**
- OpenAI: `gpt-4`, `gpt-3.5-turbo`, `gpt-4-turbo`
- Claude: `claude-3-opus-20240229`, `claude-3-sonnet-20240229`
- 自定义: 兼容OpenAI API格式的服务

### 2. 创建日报

1. 进入"日报管理"页面
2. 选择日期（默认为今天）
3. 输入工作内容或使用AI生成
4. 点击"保存日报"

**AI生成日报：**
- 点击"AI生成"按钮
- 输入简单的工作描述
- AI会自动生成结构化的日报内容

### 3. 生成周报

1. 进入"周报生成"页面
2. 选择时间范围（默认为本周）
3. 查看本周日报概览
4. 点击"AI生成周报"
5. 下载或查看生成的周报

### 4. 文件管理

1. 进入"文件管理"页面
2. 选择文件类型进行筛选
3. 创建新文件或预览现有文件
4. 支持删除和编辑操作

### 5. GitHub集成

**配置GitHub：**
1. 进入"GitHub集成"页面
2. 输入GitHub用户名
3. 输入Personal Access Token
4. 测试连接

**创建仓库：**
1. 点击"新建仓库"按钮
2. 输入仓库名称和描述
3. 选择是否为私有仓库
4. 创建成功后可立即访问

---

## ⚙️ 配置说明

### AI配置

| 配置项 | 说明 | 默认值 |
|---------|------|----------|
| provider | AI提供商 | openai |
| apiKey | API密钥 | - |
| model | 模型名称 | gpt-4 |
| baseUrl | 自定义API地址 | - |
| temperature | 温度参数 | 0.7 |

### GitHub配置

| 配置项 | 说明 | 必需 |
|---------|------|-------|
| username | GitHub用户名 | 是 |
| token | Personal Access Token | 是 |
| defaultRepo | 默认仓库名称 | 否 |

### 通用配置

| 配置项 | 说明 | 默认值 |
|---------|------|----------|
| autoSave | 自动保存 | true |
| autoSaveInterval | 自动保存间隔(秒) | 30 |
| theme | 主题 | light |
| language | 语言 | zh-CN |

---

## 📁 项目结构

```
Mem_note/
├── electron/                  # Electron主进程
│   ├── main.ts              # 主进程入口
│   ├── preload.ts           # 预加载脚本
│   ├── database/            # 数据库管理
│   │   └── DatabaseManager.ts
│   ├── ai/                 # AI模型集成
│   │   └── AIModelManager.ts
│   ├── files/              # 文件管理
│   │   └── FileManager.ts
│   ├── reports/            # 报告管理
│   │   └── ReportManager.ts
│   └── github/             # GitHub集成
│       └── GitHubManager.ts
├── src/                      # React前端
│   ├── components/         # React组件
│   │   ├── DailyReport.tsx
│   │   ├── WeeklyReport.tsx
│   │   ├── AIAssistant.tsx
│   │   ├── FileManager.tsx
│   │   ├── GitHubIntegration.tsx
│   │   └── Settings.tsx
│   ├── types/             # TypeScript类型
│   │   └── global.d.ts
│   ├── App.tsx            # 主应用组件
│   ├── main.tsx           # React入口
│   └── index.css          # 全局样式
├── package.json              # 项目配置
├── tsconfig.json            # TypeScript配置
├── vite.config.ts           # Vite配置
├── quick-start.bat          # 快速启动脚本
├── TESTING.md              # 测试指南
└── README.md               # 项目文档
```

---

## 🔧 开发文档

### 可用脚本

```bash
# 开发
npm run dev              # 启动Vite开发服务器
npm run electron:dev      # 启动Electron开发模式

# 构建
npm run build            # 构建React应用
npm run electron:build   # 打包Electron应用

# 代码质量
npm run lint             # 运行ESLint检查
npm run typecheck        # TypeScript类型检查

# 预览
npm run preview          # 预览构建结果
```

### 开发环境设置

1. **安装VS Code扩展**
   - ESLint
   - Prettier
   - TypeScript Importer

2. **配置Git**
   ```bash
   git config --global user.name "Your Name"
   git config --global user.email "your.email@example.com"
   ```

3. **开发流程**
   ```bash
   # 创建功能分支
   git checkout -b feature/new-feature
   
   # 提交更改
   git add .
   git commit -m "Add new feature"
   
   # 推送到远程
   git push origin feature/new-feature
   
   # 创建Pull Request
   ```

### 调试技巧

**Electron主进程调试：**
- 打开Chrome DevTools
- 在`main.ts`中设置断点
- 使用`console.log`输出调试信息

**React渲染进程调试：**
- 使用React DevTools
- 在组件中设置断点
- 检查组件状态和props

**IPC通信调试：**
- 在`preload.ts`中添加日志
- 检查`contextBridge`暴露的API
- 验证数据传输格式

---

## ❓ 常见问题

### Q1: npm install卡住不动？

**A:** 尝试以下解决方案：

```bash
# 清除npm缓存
npm cache clean --force

# 删除node_modules
rm -rf node_modules package-lock.json

# 使用国内镜像
npm config set registry https://registry.npmmirror.com

# 重新安装
npm install
```

### Q2: Electron启动失败？

**A:** 检查以下几点：

1. Node.js版本是否 >= 18
2. 端口5173是否被占用
3. 防火墙是否阻止了Electron

```bash
# 检查Node版本
node --version

# 检查端口占用
netstat -ano | findstr :5173
```

### Q3: AI API调用失败？

**A:** 确认以下配置：

1. API密钥是否正确
2. 网络连接是否正常
3. API额度是否充足
4. 模型名称是否正确

### Q4: 数据存储在哪里？

**A:** 

- **文件存储**: `%USERPROFILE%/Documents/MemNote/`
- **数据库**: `%APPDATA%/MemNote/memnote.db`
- **配置**: `%APPDATA%/MemNote/config.json`

### Q5: 如何重置应用数据？

**A:** 

```bash
# 删除应用数据
rm -rf "$APPDATA/MemNote"

# 删除本地文件
rm -rf "$USERPROFILE/Documents/MemNote"

# 重新启动应用将自动创建新数据
```

---

## 🤝 贡献指南

我们欢迎所有形式的贡献！

### 如何贡献

1. **Fork仓库**
   ```bash
   # 点击GitHub页面右上角的Fork按钮
   ```

2. **克隆你的Fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/Mem_note.git
   cd Mem_note
   ```

3. **创建功能分支**
   ```bash
   git checkout -b feature/your-feature-name
   ```

4. **进行更改**
   - 编写代码
   - 添加测试
   - 更新文档

5. **提交更改**
   ```bash
   git add .
   git commit -m "Add your feature"
   ```

6. **推送到分支**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **创建Pull Request**
   - 访问原始仓库
   - 点击"New Pull Request"
   - 填写PR描述

### 代码规范

- **TypeScript**: 使用严格模式
- **命名**: 驼峰命名法
- **注释**: 关键逻辑添加注释
- **格式化**: 使用Prettier
- **提交**: 清晰的commit message

### 测试要求

- 单元测试覆盖率 > 80%
- 所有测试必须通过
- 无ESLint错误
- 无TypeScript类型错误

---

## 📄 许可证

本项目采用 [MIT License](LICENSE) 开源许可证。

```
MIT License

Copyright (c) 2026 Mem Note Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.
```

---

## 🌟 致谢

感谢以下开源项目：

- [Electron](https://www.electronjs.org/) - 跨平台桌面应用框架
- [React](https://reactjs.org/) - 用户界面库
- [TypeScript](https://www.typescriptlang.org/) - JavaScript超集
- [Vite](https://vitejs.dev/) - 下一代前端构建工具
- [Ant Design](https://ant.design/) - 企业级UI设计语言
- [SQLite](https://www.sqlite.org/) - 嵌入式SQL数据库引擎

---

## 📞 联系方式

- **项目主页**: https://github.com/279458179/Mem_note
- **问题反馈**: https://github.com/279458179/Mem_note/issues
- **功能建议**: https://github.com/279458179/Mem_note/issues
- **讨论区**: https://github.com/279458179/Mem_note/discussions

---

## 🎯 路线图

### v1.1.0 (计划中)
- [ ] 支持更多AI模型提供商
- [ ] 添加数据导入导出功能
- [ ] 支持多语言界面
- [ ] 添加数据统计和分析

### v1.2.0 (规划中)
- [ ] 支持云同步功能
- [ ] 添加协作功能
- [ ] 支持插件系统
- [ ] 移动端适配

### v2.0.0 (远期规划)
- [ ] AI训练和微调
- [ ] 企业级功能
- [ ] 多人协作
- [ ] API开放平台

---

<div align="center">

**如果这个项目对你有帮助，请给一个⭐️Star！**

Made with ❤️ by Mem Note Team

</div>