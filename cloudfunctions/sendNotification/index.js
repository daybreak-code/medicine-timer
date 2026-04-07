// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 云函数入口函数 - 发送订阅消息
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { openid, medicineName, scheduledTime } = event

  console.log('发送订阅消息：', event)

  try {
    // 计算超时时间（服药时间后30分钟）
    const scheduleDate = new Date(scheduledTime)
    const overdueDate = new Date(scheduleDate.getTime() + 30 * 60 * 1000)

    // 格式化超时时间
    const year = overdueDate.getFullYear()
    const month = String(overdueDate.getMonth() + 1).padStart(2, '0')
    const day = String(overdueDate.getDate()).padStart(2, '0')
    const hour = String(overdueDate.getHours()).padStart(2, '0')
    const minute = String(overdueDate.getMinutes()).padStart(2, '0')
    const overdueTime = `${year}年${month}月${day}日 ${hour}:${minute}`

    // 调用订阅消息API发送提醒
    const result = await cloud.openapi.subscribeMessage.send({
      touser: openid,
      page: 'pages/index/index',
      lang: 'zh_CN',
      data: {
        thing1: {
          value: medicineName // 药品名称
        },
        phrase3: {
          value: '待服药' // 状态
        },
        thing4: {
          value: overdueTime // 超时时间（服药时间后30分钟）
        },
        time2: {
          value: scheduledTime // 服药时间
        }
      },
      templateId: 'uV76ng84mZ7NWgqhu_fmtIB0gjnoNAymQYcJieKgcqo', // 你的模板ID
      miniprogramState: 'formal'
    })

    console.log('订阅消息发送成功：', result)

    return {
      success: true,
      msg: '提醒消息已发送',
      data: result
    }
  } catch (error) {
    console.error('发送订阅消息失败：', error)

    return {
      success: false,
      error: error.errMsg || error.message
    }
  }
}
