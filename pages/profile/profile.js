// pages/profile/profile.js
const app = getApp()

Page({
  data: {
    userInfo: null,
    medicineCount: 0,
    todayCompleted: 0,
    todayTotal: 0
  },

  onLoad() {
    this.loadUserInfo()
  },

  onShow() {
    this.loadUserInfo()
    this.loadStats()
    // 更新自定义 TabBar
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 2
      })
    }
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.setData({ userInfo })
    } else {
      // 使用默认信息
      this.setData({
        userInfo: {
          avatarUrl: '',
          nickName: '微信用户',
          useEmoji: true
        }
      })
    }
  },

  // 选择头像
  chooseAvatar() {
    const that = this

    wx.showActionSheet({
      itemList: ['拍照', '从相册选择'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 拍照
          that.chooseMedia('camera')
        } else if (res.tapIndex === 1) {
          // 从相册选择
          that.chooseMedia('album')
        }
      }
    })
  },

  // 选择媒体
  chooseMedia(sourceType) {
    const that = this

    // 使用旧 API chooseImage，拍照功能更稳定
    let sourceTypeStr = sourceType === 'camera' ? 'camera' : 'album'

    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: [sourceTypeStr],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0]

        // 显示加载提示
        wx.showLoading({
          title: '设置中...',
          mask: true
        })

        // 获取用户信息
        const userInfo = that.data.userInfo || {}

        // 设置头像
        userInfo.avatarUrl = tempFilePath
        userInfo.useEmoji = false

        // 保存到本地存储
        wx.setStorageSync('userInfo', userInfo)

        that.setData({
          userInfo: userInfo
        })

        wx.hideLoading()

        wx.showToast({
          title: '头像设置成功',
          icon: 'success'
        })
      },
      fail: (err) => {
        console.error('选择头像失败：', err)
        wx.showToast({
          title: '选择失败，请重试',
          icon: 'none'
        })
      }
    })
  },

  // 加载统计数据
  async loadStats() {
    try {
      // 获取药品数量
      const medicinesRes = await wx.cloud.callFunction({
        name: 'getMedicines'
      })

      const activeMedicines = medicinesRes.result.medicines.filter(m => m.status === 'active')
      this.setData({
        medicineCount: activeMedicines.length
      })

      // 获取今日统计
      const todayRes = await wx.cloud.callFunction({
        name: 'getTodayMedicines'
      })

      if (todayRes.result.medicines) {
        const medicines = todayRes.result.medicines
        const taken = medicines.filter(m => m.status === 'taken').length
        const total = medicines.length
        const completed = total > 0 ? Math.round((taken / total) * 100) : 0

        this.setData({
          todayCompleted: taken,
          todayTotal: total,
          todayRate: completed
        })
      }
    } catch (error) {
      console.error('加载统计失败：', error)
    }
  },

  // 我的药品
  viewMedicines() {
    console.log('点击了我的药品，准备跳转到我的药品页面')
    wx.navigateTo({
      url: '/pages/medicines/medicines',
      success: () => {
        console.log('跳转成功')
      },
      fail: (err) => {
        console.error('跳转失败：', err)
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none'
        })
      }
    })
  },

  // 提醒设置
  openReminderSettings() {
    wx.navigateTo({
      url: '/pages/settings/settings'
    })
  },

  // 服药统计
  viewStatistics() {
    wx.switchTab({
      url: '/pages/history/history'
    })
  },

  // 使用帮助
  openHelp() {
    wx.showModal({
      title: '使用帮助',
      content: '1. 点击首页右上角"+"添加药品\n2. 设置服药时间和提醒\n3. 到点会收到微信通知\n4. 点击"已服"记录服药情况\n5. 在历史页面查看服药记录',
      showCancel: false
    })
  },

  // 关于我们
  aboutUs() {
    wx.showModal({
      title: '关于我们',
      content: '吃药提醒 v1.0.0 (MVP)\n\n一款专注于帮助用户按时服药、提高服药依从性的微信小程序。\n\n本产品仅供参考，不提供医疗建议。',
      showCancel: false
    })
  },

  // 分享小程序
  onShareAppMessage() {
    return {
      title: '吃药提醒 - 让你不再漏服每一次药',
      path: '/pages/index/index'
    }
  }
})
