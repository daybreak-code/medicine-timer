// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 云函数入口函数 - 定时检查并发送提醒
exports.main = async (event, context) => {
  const db = cloud.database()
  const _ = db.command

  console.log('开始检查提醒任务...')

  try {
    // 获取当前时间
    const now = new Date()
    const currentTime = now.getTime()

    // 查询需要发送的提醒任务（时间已到且状态为pending）
    const tasks = await db.collection('reminder_tasks')
      .where({
        status: 'pending',
        scheduledTime: _.lte(new Date())
      })
      .get()

    console.log(`找到 ${tasks.data.length} 个待发送的提醒`)

    if (tasks.data.length === 0) {
      return {
        success: true,
        message: '没有待发送的提醒',
        count: 0
      }
    }

    // 获取所有相关的用户openid
    const userIds = [...new Set(tasks.data.map(t => t.userId))]
    const users = await db.collection('users')
      .where({
        _id: _.in(userIds)
      })
      .field({
        _id: true,
        _openid: true
      })
      .get()

    // 创建用户ID到openid的映射
    const userMap = {}
    users.data.forEach(user => {
      userMap[user._id] = user._openid
    })

    // 发送提醒
    let successCount = 0
    let failCount = 0

    for (const task of tasks.data) {
      try {
        const openid = userMap[task.userId]

        if (!openid) {
          console.error('用户不存在：', task.userId)
          failCount++
          continue
        }

        // 格式化时间
        const scheduledDate = new Date(task.scheduledTime)
        const year = scheduledDate.getFullYear()
        const month = String(scheduledDate.getMonth() + 1).padStart(2, '0')
        const day = String(scheduledDate.getDate()).padStart(2, '0')
        const hour = String(scheduledDate.getHours()).padStart(2, '0')
        const minute = String(scheduledDate.getMinutes()).padStart(2, '0')
        const timeStr = `${year}年${month}月${day}日 ${hour}:${minute}`

        // 调用发送通知云函数
        const sendResult = await cloud.callFunction({
          name: 'sendNotification',
          data: {
            openid: openid,
            medicineName: task.medicineName,
            scheduledTime: timeStr
          }
        })

        if (sendResult.result.success) {
          // 更新任务状态为已发送
          await db.collection('reminder_tasks').doc(task._id).update({
            data: {
              status: 'sent',
              sentTime: new Date()
            }
          })

          console.log(`提醒发送成功：${task.medicineName}`)
          successCount++
        } else {
          console.error(`提醒发送失败：${task.medicineName}`, sendResult.result.error)
          failCount++
        }
      } catch (error) {
        console.error('处理提醒任务失败：', error)
        failCount++
      }
    }

    return {
      success: true,
      message: `检查完成，成功${successCount}条，失败${failCount}条`,
      total: tasks.data.length,
      successCount: successCount,
      failCount: failCount
    }
  } catch (error) {
    console.error('检查提醒任务失败：', error)
    return {
      success: false,
      error: error.message || error.errMsg
    }
  }
}
