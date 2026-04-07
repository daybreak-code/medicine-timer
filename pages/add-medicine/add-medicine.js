// pages/add-medicine/add-medicine.js
Page({
  data: {
    name: '',
    dosage: '',
    timingIndex: 1,
    timingOptions: ['餐前', '餐后', '随餐', '空腹'],
    timingValues: ['before_meal', 'after_meal', 'with_meal', 'empty_stomach'],
    instructions: '',
    schedule: [
      { time: '08:00', daysOfWeek: [1, 2, 3, 4, 5, 6, 0], daysIndex: 0 }
    ],
    daysOptions: ['每天', '工作日', '周末', '自定义'],
    startDate: '',
    endDate: '',
    isLongTerm: true,
    tempTime: '08:00'
  },

  onLoad() {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    this.setData({
      startDate: `${year}-${month}-${day}`
    })
  },

  // 输入药品名称
  onNameInput(e) {
    this.setData({
      name: e.detail.value
    })
  },

  // 输入用量
  onDosageInput(e) {
    this.setData({
      dosage: e.detail.value
    })
  },

  // 选择服用方法
  onTimingChange(e) {
    this.setData({
      timingIndex: e.detail.value
    })
  },

  // 输入备注
  onInstructionsInput(e) {
    this.setData({
      instructions: e.detail.value
    })
  },

  // 添加服药时间
  addSchedule() {
    const schedule = this.data.schedule
    schedule.push({
      time: '08:00',
      daysOfWeek: [1, 2, 3, 4, 5, 6, 0],
      daysIndex: 0
    })
    this.setData({ schedule })
  },

  // 删除服药时间
  deleteSchedule(e) {
    const index = e.currentTarget.dataset.index
    const schedule = this.data.schedule
    if (schedule.length > 1) {
      schedule.splice(index, 1)
      this.setData({ schedule })
    } else {
      wx.showToast({
        title: '至少保留一个服药时间',
        icon: 'none'
      })
    }
  },

  // 时间选择器变化
  onTimeChange(e) {
    const index = e.currentTarget.dataset.index
    const time = e.detail.value
    const schedule = this.data.schedule
    schedule[index].time = time
    this.setData({ schedule })
  },

  // 重复规则选择
  onDaysChange(e) {
    const index = e.currentTarget.dataset.index
    const daysIndex = parseInt(e.detail.value)
    const schedule = this.data.schedule

    let daysOfWeek = []
    switch (daysIndex) {
      case 0: // 每天
        daysOfWeek = [1, 2, 3, 4, 5, 6, 0]
        break
      case 1: // 工作日
        daysOfWeek = [1, 2, 3, 4, 5]
        break
      case 2: // 周末
        daysOfWeek = [6, 0]
        break
      case 3: // 自定义
        daysOfWeek = [1, 2, 3, 4, 5, 6, 0]
        break
    }

    schedule[index].daysIndex = daysIndex
    schedule[index].daysOfWeek = daysOfWeek
    this.setData({ schedule })
  },

  // 开始日期选择
  onStartDateChange(e) {
    this.setData({
      startDate: e.detail.value
    })
  },

  // 结束日期选择
  onEndDateChange(e) {
    this.setData({
      endDate: e.detail.value
    })
  },

  // 是否长期服用
  onLongTermChange(e) {
    this.setData({
      isLongTerm: e.detail.value
    })
  },

  // 表单验证
  validateForm() {
    if (!this.data.name.trim()) {
      wx.showToast({
        title: '请输入药品名称',
        icon: 'none'
      })
      return false
    }

    if (!this.data.dosage.trim()) {
      wx.showToast({
        title: '请输入每次用量',
        icon: 'none'
      })
      return false
    }

    if (this.data.schedule.length === 0) {
      wx.showToast({
        title: '请至少添加一个服药时间',
        icon: 'none'
      })
      return false
    }

    return true
  },

  // 保存药品
  async saveMedicine() {
    if (!this.validateForm()) {
      return
    }

    wx.showLoading({
      title: '保存中...'
    })

    try {
      const result = await wx.cloud.callFunction({
        name: 'addMedicine',
        data: {
          name: this.data.name,
          dosage: this.data.dosage,
          timing: this.data.timingValues[this.data.timingIndex],
          instructions: this.data.instructions,
          startDate: this.data.startDate,
          endDate: this.data.isLongTerm ? null : this.data.endDate,
          schedule: this.data.schedule
        }
      })

      wx.hideLoading()

      if (result.result.success) {
        const medicineId = result.result.medicineId

        // 保存成功后，引导用户订阅消息
        wx.showModal({
          title: '开启服药提醒',
          content: '是否开启服药提醒？到时间后会发送微信通知提醒您服药',
          confirmText: '开启提醒',
          cancelText: '暂不需要',
          success: (res) => {
            if (res.confirm) {
              // 用户同意订阅消息
              this.subscribeMessage(medicineId)
            } else {
              // 用户暂不需要
              setTimeout(() => {
                wx.navigateBack()
              }, 500)
            }
          }
        })
      }
    } catch (error) {
      wx.hideLoading()
      console.error('保存药品失败：', error)
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      })
    }
  },

  // 订阅消息
  subscribeMessage(medicineId) {
    const that = this

    // 请求订阅消息
    wx.requestSubscribeMessage({
      tmplIds: ['uV76ng84mZ7NWgqhu_fmtIB0gjnoNAymQYcJieKgcqo'], // 需要替换为你的模板ID
      success: (res) => {
        console.log('订阅成功：', res)

        // 订阅成功后，创建提醒任务
        that.createReminderTasks(medicineId)

        wx.showToast({
          title: '提醒已开启',
          icon: 'success'
        })

        setTimeout(() => {
          wx.navigateBack()
        }, 1500)
      },
      fail: (err) => {
        console.log('订阅失败或取消：', err)

        // 用户拒绝了订阅，仍然返回
        wx.showToast({
          title: '保存成功，未开启提醒',
          icon: 'none'
        })

        setTimeout(() => {
          wx.navigateBack()
        }, 1500)
      }
    })
  },

  // 创建提醒任务
  async createReminderTasks(medicineId) {
    const that = this

    // 为每个服药时间创建提醒任务
    for (const scheduleItem of this.data.schedule) {
      try {
        // 获取服用方法文字
        const timingText = that.data.timingOptions[that.data.timingIndex]

        // 调用云函数创建提醒任务
        await wx.cloud.callFunction({
          name: 'sendReminder',
          data: {
            medicineId: medicineId,
            medicineName: that.data.name,
            dosage: that.data.dosage,
            timing: timingText,
            scheduledTime: `${that.data.startDate} ${scheduleItem.time}`
          }
        })

        console.log('提醒任务创建成功：', scheduleItem.time)
      } catch (error) {
        console.error('创建提醒任务失败：', error)
      }
    }
  }
})
