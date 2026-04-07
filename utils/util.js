// utils/util.js

/**
 * 格式化时间
 * @param {Date} date - 日期对象
 * @param {string} format - 格式化字符串，如 'YYYY-MM-DD HH:mm:ss'
 */
function formatTime(date, format = 'YYYY-MM-DD HH:mm:ss') {
  if (!date) return ''

  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')
  const second = String(d.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second)
}

/**
 * 获取今天的日期字符串
 */
function getTodayStr() {
  const date = new Date()
  return formatTime(date, 'YYYY-MM-DD')
}

/**
 * 获取N天前/后的日期字符串
 * @param {number} days - 天数，正数为未来，负数为过去
 */
function getDateStr(days = 0) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return formatTime(date, 'YYYY-MM-DD')
}

/**
 * 获取星期几
 * @param {Date} date - 日期对象
 */
function getWeekDay(date) {
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return weekDays[date.getDay()]
}

/**
 * 服用方法映射
 */
const timingMap = {
  'before_meal': '餐前',
  'after_meal': '餐后',
  'with_meal': '随餐',
  'empty_stomach': '空腹'
}

/**
 * 获取服用方法显示文本
 */
function getTimingText(timing) {
  return timingMap[timing] || ''
}

/**
 * 服药状态映射
 */
const statusMap = {
  'taken': '已服',
  'missed': '漏服',
  'skipped': '跳过',
  'pending': '待服'
}

/**
 * 获取服药状态显示文本
 */
function getStatusText(status) {
  return statusMap[status] || status
}

/**
 * 显示加载提示
 */
function showLoading(title = '加载中...') {
  wx.showLoading({
    title: title,
    mask: true
  })
}

/**
 * 隐藏加载提示
 */
function hideLoading() {
  wx.hideLoading()
}

/**
 * 显示成功提示
 */
function showSuccess(title, duration = 1500) {
  wx.showToast({
    title: title,
    icon: 'success',
    duration: duration
  })
}

/**
 * 显示错误提示
 */
function showError(title, duration = 2000) {
  wx.showToast({
    title: title,
    icon: 'none',
    duration: duration
  })
}

/**
 * 显示确认对话框
 */
function showConfirm(content, title = '提示') {
  return new Promise((resolve) => {
    wx.showModal({
      title: title,
      content: content,
      success: (res) => {
        resolve(res.confirm)
      }
    })
  })
}

module.exports = {
  formatTime,
  getTodayStr,
  getDateStr,
  getWeekDay,
  getTimingText,
  getStatusText,
  showLoading,
  hideLoading,
  showSuccess,
  showError,
  showConfirm
}
