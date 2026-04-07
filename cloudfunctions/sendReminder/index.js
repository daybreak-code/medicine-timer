// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 云函数入口函数 - 保存提醒任务
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const db = cloud.database()
  const { medicineId, medicineName, dosage, timing, scheduledTime } = event

  console.log('创建提醒任务：', event)

  try {
    // 获取用户ID
    const userRes = await db.collection('users').where({
      _openid: openid
    }).field({
      _id: true
    }).get()

    if (userRes.data.length === 0) {
      return {
        success: false,
        error: '用户不存在'
      }
    }

    const userId = userRes.data[0]._id

    // 保存提醒任务到数据库
    const reminderTime = new Date(scheduledTime)
    const now = new Date()

    await db.collection('reminder_tasks').add({
      data: {
        userId: userId,
        medicineId: medicineId,
        medicineName: medicineName,
        dosage: dosage,
        timing: timing,
        scheduledTime: reminderTime,
        status: 'pending',
        createdAt: now
      }
    })

    console.log('提醒任务创建成功')

    return {
      success: true,
      msg: '提醒任务已创建'
    }
  } catch (error) {
    console.error('创建提醒任务失败：', error)

    return {
      success: false,
      error: error.errMsg
    }
  }
}
