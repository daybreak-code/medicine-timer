// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const db = cloud.database()

  const { medicineId, medicineName, scheduledTime, status, skipReason } = event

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

  // 创建服药记录
  const now = new Date()
  const recordData = {
    userId: userId,
    medicineId: medicineId,
    medicineName: medicineName,
    scheduledTime: scheduledTime,
    status: status,
    createdAt: now
  }

  if (status === 'taken') {
    recordData.actualTime = now
  }

  if (status === 'skipped' && skipReason) {
    recordData.skipReason = skipReason
  }

  const result = await db.collection('intake_records').add({
    data: recordData
  })

  return {
    success: true,
    recordId: result._id
  }
}
