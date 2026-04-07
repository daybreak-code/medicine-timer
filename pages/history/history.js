// pages/history/history.js
Page({
  data: {
    weeklyStats: [],
    selectedDate: null,
    dailyRecords: [],
    showDetail: false
  },

  onLoad() {
    this.loadWeeklyHistory()
  },

  onShow() {
    this.loadWeeklyHistory()
    // 更新自定义 TabBar
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({
        selected: 1
      })
    }
  },

  // 加载最近7天历史
  async loadWeeklyHistory() {
    wx.showLoading({
      title: '加载中...'
    })

    try {
      const today = new Date()
      const sevenDaysAgo = new Date(today)
      sevenDaysAgo.setDate(today.getDate() - 6)

      const startDate = this.formatDate(sevenDaysAgo)
      const endDate = this.formatDate(today)

      const result = await wx.cloud.callFunction({
        name: 'getIntakeHistory',
        data: {
          startDate: startDate,
          endDate: endDate + ' 23:59:59'
        }
      })

      wx.hideLoading()

      if (result.result.records) {
        const stats = this.calculateWeeklyStats(result.result.records)
        this.setData({
          weeklyStats: stats
        })
      }
    } catch (error) {
      wx.hideLoading()
      console.error('加载历史失败：', error)
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    }
  },

  // 计算每周统计
  calculateWeeklyStats(records) {
    const stats = []
    const today = new Date()

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)
      const dateStr = this.formatDate(date)
      const weekDay = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()]

      // 统计当天的记录
      const dayRecords = records.filter(record => {
        return record.scheduledTime.startsWith(dateStr)
      })

      const total = dayRecords.length
      const taken = dayRecords.filter(r => r.status === 'taken').length
      const missed = dayRecords.filter(r => r.status === 'missed').length
      const skipped = dayRecords.filter(r => r.status === 'skipped').length
      const completed = total > 0 ? Math.round((taken / total) * 100) : 0

      stats.push({
        date: dateStr,
        weekDay: weekDay,
        total: total,
        taken: taken,
        missed: missed,
        skipped: skipped,
        completed: completed,
        isToday: i === 0,
        records: dayRecords
      })
    }

    return stats
  },

  // 格式化日期
  formatDate(date) {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  },

  // 查看某一天的详情
  viewDayDetail(e) {
    const { item } = e.currentTarget.dataset
    this.setData({
      selectedDate: item,
      dailyRecords: item.records,
      showDetail: true
    })
  },

  // 关闭详情弹窗
  closeDetail() {
    this.setData({
      showDetail: false,
      selectedDate: null,
      dailyRecords: []
    })
  },

  // 获取状态文本
  getStatusText(status) {
    const statusMap = {
      'taken': '✓ 已服',
      'missed': '✗ 漏服',
      'skipped': '⊘ 跳过',
      'pending': '⏸ 待服'
    }
    return statusMap[status] || status
  },

  // 获取状态颜色
  getStatusColor(status) {
    const colorMap = {
      'taken': '#4CAF50',
      'missed': '#f56c6c',
      'skipped': '#e6a23c',
      'pending': '#909399'
    }
    return colorMap[status] || '#333'
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadWeeklyHistory()
    setTimeout(() => {
      wx.stopPullDownRefresh()
    }, 1000)
  }
})
