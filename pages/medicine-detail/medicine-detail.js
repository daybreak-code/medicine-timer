// pages/medicine-detail/medicine-detail.js
Page({
  data: {
    medicineId: '',
    medicine: null,
    loading: true,
    timingText: {
      'before_meal': '餐前',
      'after_meal': '餐后',
      'with_meal': '随餐',
      'empty_stomach': '空腹'
    }
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ medicineId: options.id })
      this.loadMedicineDetail()
    }
  },

  async loadMedicineDetail() {
    this.setData({ loading: true })

    try {
      // 从数据库获取药品详情
      const db = wx.cloud.database()
      const res = await db.collection('medicines')
        .doc(this.data.medicineId)
        .get()

      if (res.data) {
        this.setData({
          medicine: res.data,
          loading: false
        })
      } else {
        wx.showModal({
          title: '提示',
          content: '药品不存在',
          showCancel: false,
          success: () => {
            wx.navigateBack()
          }
        })
      }
    } catch (error) {
      console.error('加载药品详情失败：', error)
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
      this.setData({ loading: false })
    }
  },

  // 编辑药品
  editMedicine() {
    wx.showToast({
      title: '编辑功能开发中',
      icon: 'none'
    })
  },

  // 返回上一页
  goBack() {
    wx.navigateBack()
  }
})
