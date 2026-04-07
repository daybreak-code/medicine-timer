// pages/settings/settings.js
Page({
  data: {
    medicines: [],
    loading: true,
    remindersEnabled: true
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

  // 切换提醒开关
  async toggleReminder(e) {
    const { index, medicine } = e.currentTarget.dataset
    const currentState = medicine.reminderEnabled !== false

    try {
      if (!currentState) {
        // 开启提醒 - 引导订阅消息
        this.subscribeMessage(medicine, index)
      } else {
        // 关闭提醒
        await this.updateReminderSetting(medicine._id, false, index)
      }
    } catch (error) {
      console.error('切换提醒失败：', error)
    }
  },

  // 订阅消息
  subscribeMessage(medicine, index) {
    const that = this

    wx.showModal({
      title: '开启服药提醒',
      content: `是否开启《${medicine.name}》的服药提醒？到服药时间会收到微信通知。`,
      confirmText: '开启',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          // 请求订阅消息
          wx.requestSubscribeMessage({
            tmplIds: ['uV76ng84mZ7NWgqhu_fmtIB0gjnoNAymQYcJieKgcqo'], // 需要替换为你的模板ID
            success: () => {
              that.updateReminderSetting(medicine._id, true, index)
            },
            fail: (err) => {
              console.log('订阅失败：', err)
              wx.showToast({
                title: '需要授权才能接收提醒',
                icon: 'none'
              })
            }
          })
        }
      }
    })
  },

  // 更新提醒设置
  async updateReminderSetting(medicineId, enabled, index) {
    wx.showLoading({
      title: '设置中...',
      mask: true
    })

    try {
      const db = wx.cloud.database()
      const _ = db.command

      // 更新药品的提醒设置
      await db.collection('medicines').doc(medicineId).update({
        data: {
          reminderEnabled: enabled,
          updatedAt: new Date()
        }
      })

      // 更新本地数据
      const medicines = this.data.medicines
      medicines[index].reminderEnabled = enabled

      this.setData({
        medicines: medicines
      })

      wx.hideLoading()

      wx.showToast({
        title: enabled ? '提醒已开启' : '提醒已关闭',
        icon: 'success'
      })
    } catch (error) {
      wx.hideLoading()
      console.error('更新设置失败：', error)
      wx.showToast({
        title: '设置失败',
        icon: 'none'
      })
    }
  },

  // 查看提醒详情
  viewReminderDetail(e) {
    const { medicine } = e.currentTarget.dataset

    wx.showModal({
      title: '提醒详情',
      content: `药品：${medicine.name}\n用量：${medicine.dosage}\n用法：${medicine.timingText || this.getTimingText(medicine.timing)}\n服药时间：${medicine.scheduleText || this.getScheduleText(medicine.schedule)}`,
      showCancel: false
    })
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

  // 跳转到添加药品
  addMedicine() {
    wx.navigateTo({
      url: '/pages/add-medicine/add-medicine'
    })
  },

  // 关于提醒功能
  aboutReminders() {
    wx.showModal({
      title: '关于提醒功能',
      content: '1. 添加药品后可开启提醒\n2. 到服药时间会收到微信通知\n3. 每个用户每天最多3条提醒\n4. 订阅有效期30天\n5. 过期后需要重新授权',
      showCancel: false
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
