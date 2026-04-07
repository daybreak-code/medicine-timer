// pages/index/index.js
const app = getApp()

Page({
  data: {
    todayMedicines: [],
    groupedMedicines: {},
    currentDate: '',
    loading: true,
    userInfo: null
  },

  onLoad() {
    this.setData({
      currentDate: this.getTodayDate()
    })

    // 检查是否首次使用
    const isFirstLaunch = !wx.getStorageSync('hasVisited')

    if (isFirstLaunch) {
      // 显示欢迎提示
      setTimeout(() => {
        wx.showToast({
          title: '💊 欢迎使用吃药提醒',
          icon: 'none',
          duration: 2000
        })
        // 标记已访问
        wx.setStorageSync('hasVisited', true)
      }, 1200)
    }

    this.loadUserInfo()
    this.loadTodayMedicines()
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadTodayMedicines()
    // 更新自定义 TabBar
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 0
      })
    }
  },

  // 获取今天的日期
  getTodayDate() {
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const weekDay = weekDays[date.getDay()]
    return `${year}年${month}月${day}日 ${weekDay}`
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo) {
      this.setData({ userInfo })
    }
  },

  // 加载今日药品
  async loadTodayMedicines() {
    this.setData({ loading: true })

    try {
      const res = await wx.cloud.callFunction({
        name: 'getTodayMedicines'
      })

      if (res.result.medicines) {
        const medicines = res.result.medicines
        const grouped = this.groupMedicinesByTime(medicines)

        this.setData({
          todayMedicines: medicines,
          groupedMedicines: grouped,
          loading: false
        })
      }
    } catch (error) {
      console.error('获取今日药品失败：', error)
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
      this.setData({ loading: false })
    }
  },

  // 按时间段分组
  groupMedicinesByTime(medicines) {
    const groups = {
      morning: { label: '🌅 上午', items: [] },
      noon: { label: '🌞 中午', items: [] },
      afternoon: { label: '🌤 下午', items: [] },
      evening: { label: '🌙 晚上', items: [] },
      night: { label: '🌃 深夜', items: [] }
    }

    medicines.forEach(med => {
      const hour = parseInt(med.time.split(':')[0])
      if (hour >= 5 && hour < 11) {
        groups.morning.items.push(med)
      } else if (hour >= 11 && hour < 14) {
        groups.noon.items.push(med)
      } else if (hour >= 14 && hour < 18) {
        groups.afternoon.items.push(med)
      } else if (hour >= 18 && hour < 22) {
        groups.evening.items.push(med)
      } else {
        groups.night.items.push(med)
      }
    })

    return groups
  },

  // 确认服药
  async confirmIntake(e) {
    const { item } = e.currentTarget.dataset

    wx.showModal({
      title: '确认服药',
      content: `确认已服用 ${item.name} (${item.dosage})？`,
      confirmText: '确认',
      cancelText: '取消',
      success: async (res) => {
        if (res.confirm) {
          try {
            const result = await wx.cloud.callFunction({
              name: 'confirmIntake',
              data: {
                medicineId: item._id,
                medicineName: item.name,
                scheduledTime: item.scheduledTime,
                status: 'taken'
              }
            })

            if (result.result.success) {
              wx.showToast({
                title: '已记录',
                icon: 'success'
              })
              // 刷新列表
              this.loadTodayMedicines()
            }
          } catch (error) {
            console.error('确认服药失败：', error)
            wx.showToast({
              title: '操作失败',
              icon: 'none'
            })
          }
        }
      }
    })
  },

  // 稍后提醒
  remindLater(e) {
    const { item } = e.currentTarget.dataset
    wx.showToast({
      title: '10分钟后再次提醒',
      icon: 'none'
    })
    // TODO: 实现10分钟后再次推送提醒
  },

  // 跳转到添加药品页面
  addMedicine() {
    wx.navigateTo({
      url: '/pages/add-medicine/add-medicine'
    })
  },

  // 查看药品详情
  viewDetail(e) {
    const { item } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/medicine-detail/medicine-detail?id=${item._id}`
    })
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadTodayMedicines()
    setTimeout(() => {
      wx.stopPullDownRefresh()
    }, 1000)
  },

  // 获取服用方法显示文本
  getTimingText(timing) {
    const timingMap = {
      'before_meal': '餐前',
      'after_meal': '餐后',
      'with_meal': '随餐',
      'empty_stomach': '空腹'
    }
    return timingMap[timing] || ''
  }
})
