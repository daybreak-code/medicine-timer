# 吃药提醒小程序 - MVP版本

一款专注于帮助用户按时服药、提高服药依从性的微信小程序。

## 项目简介

这是"吃药提醒"小程序的 MVP（最小可行产品）版本，包含了核心的药品管理、服药提醒和记录功能。

## 功能特性

### 已实现功能 ✓

1. **用户管理**
   - 微信登录自动识别
   - 用户信息存储

2. **药品管理**
   - 添加药品（名称、用量、用法）
   - 设置服药时间（支持多个时间段）
   - 设置重复规则（每天/工作日/周末）
   - 设置用药周期（长期/指定日期范围）
   - 编辑和删除药品

3. **服药提醒**
   - 今日待服药列表展示（按时间段分组）
   - 服药确认功能
   - 稍后提醒功能
   - 服药状态记录（已服/漏服/跳过）

4. **历史记录**
   - 查看最近7天服药记录
   - 每日完成率统计
   - 详细的服药记录查看

5. **个人中心**
   - 用户信息展示
   - 药品统计
   - 今日完成率
   - 功能入口

## 技术栈

- **前端**：微信小程序原生框架
- **后端**：微信云开发
- **数据库**：微信云数据库（NoSQL）
- **云函数**：Node.js

## 项目结构

```
miniprogram-1/
├── pages/                  # 页面
│   ├── index/             # 首页（今日服药）
│   ├── add-medicine/      # 添加药品
│   ├── history/           # 服药历史
│   ├── profile/           # 我的
│   └── medicine-detail/   # 药品详情
├── cloudfunctions/        # 云函数
│   ├── login/             # 登录
│   ├── getTodayMedicines/ # 获取今日药品
│   ├── confirmIntake/     # 确认服药
│   ├── addMedicine/       # 添加药品
│   ├── getIntakeHistory/  # 获取历史记录
│   └── getMedicines/      # 获取药品列表
├── utils/                 # 工具函数
├── app.js                 # 小程序入口
├── app.json               # 小程序配置
└── app.wxss               # 全局样式
```

## 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd miniprogram-1
```

### 2. 打开项目

使用微信开发者工具打开项目目录。

### 3. 配置云开发

1. 在 `app.js` 中修改云开发环境ID：
```javascript
wx.cloud.init({
  env: 'your-env-id', // 替换为你的环境ID
  traceUser: true,
})
```

2. 创建云开发环境并开通相关服务

3. 按照 `数据库初始化指南.md` 创建数据库集合

### 4. 部署云函数

在微信开发者工具中，右键点击每个云函数文件夹，选择"上传并部署：云端安装依赖"。

### 5. 运行项目

点击编译按钮，即可在模拟器中预览。

## 数据库设计

### users（用户表）
- _id, _openid, nickName, avatarUrl, createdAt, updatedAt

### medicines（药品表）
- _id, userId, name, dosage, timing, instructions, startDate, endDate, schedule, status, createdAt, updatedAt

### intake_records（服药记录表）
- _id, userId, medicineId, medicineName, scheduledTime, actualTime, status, skipReason, createdAt

详细设计请参考 `MVP需求文档.md`。

## 开发说明

### 云函数说明

所有云函数位于 `cloudfunctions` 目录下：

- **login**: 用户登录，获取openid
- **getTodayMedicines**: 获取今日待服药品列表
- **confirmIntake**: 确认服药记录
- **addMedicine**: 添加新药品
- **getIntakeHistory**: 获取服药历史记录
- **getMedicines**: 获取用户的所有药品

### 页面说明

- **pages/index**: 首页，展示今日待服药列表
- **pages/add-medicine**: 添加/编辑药品页面
- **pages/history**: 服药历史记录页面
- **pages/profile**: 个人中心页面
- **pages/medicine-detail**: 药品详情页面（待完善）

## 待办事项

### MVP 后续版本

- [ ] 完善药品详情页面
- [ ] 实现药品编辑功能
- [ ] 实现稍后提醒的定时推送
- [ ] 添加订阅消息模板
- [ ] 实现定时提醒云函数
- [ ] 添加漏服检测功能
- [ ] 优化UI和交互体验

### v1.1 版本
- [ ] 服药统计图表
- [ ] 药品搜索功能
- [ ] 数据导出功能

### v1.2 版本
- [ ] 亲情监督功能
- [ ] 库存管理
- [ ] 月历视图

## 常见问题

**Q: 云函数调用失败？**
A: 检查云函数是否已部署，环境ID是否正确。

**Q: 数据库写入失败？**
A: 检查数据库权限设置和安全规则。

**Q: 订阅消息如何配置？**
A: 需要在微信公众平台配置订阅消息模板。

## 贡献指南

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License

## 联系方式

如有问题，请提交 Issue。

---

**版本**: v1.0.0 (MVP)
**最后更新**: 2025年1月
