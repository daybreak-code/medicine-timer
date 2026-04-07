// pages/medicines/medicines.js
Page({
  data: {
    medicines: [],
    loading: true
  },

  onLoad() {
    this.loadMedicines()
  },

  onShow() {
    this.loadMedicines()
  },

  // 加载药品列表
  async loadMedicines() {
    this.setData({ loading: true })

    try {
      const res = await wx.cloud.callFunction({
        name: 'getMedicines'
      })

      if (res.result.medicines) {
        // 只显示活跃的药品，并添加显示文本
        const activeMedicines = res.result.medicines
          .filter(m => m.status === 'active')
          .map(m => ({
            ...m,
            timingText: this.getTimingText(m.timing),
            scheduleText: this.getScheduleText(m.schedule)
          }))

        this.setData({
          medicines: activeMedicines,
          loading: false
        })
      }
    } catch (error) {
      console.error('加载药品失败：', error)
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
      this.setData({ loading: false })
    }
  },

  // 获取服用方法文字
  getTimingText(timing) {
    const timingMap = {
      'before_meal': '餐前',
      'after_meal': '餐后',
      'with_meal': '随餐',
      'empty_stomach': '空腹'
    }
    return timingMap[timing] || ''
  },

  // 获取服药时间文字
  getScheduleText(schedule) {
    if (!schedule || schedule.length === 0) return '未设置'

    const times = schedule.map(s => s.time).sort()
    return times.join('、')
  },

  // 查看药品详情
  viewMedicineDetail(e) {
    const { medicine } = e.currentTarget.dataset
    wx.navigateTo({
      url: `/pages/medicine-detail/medicine-detail?id=${medicine._id}`
    })
  },

  // 添加药品
  addMedicine() {
    wx.navigateTo({
      url: '/pages/add-medicine/add-medicine'
    })
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadMedicines()
    setTimeout(() => {
      wx.stopPullDownRefresh()
    }, 1000)
  }
})
