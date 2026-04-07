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

  const { startDate, endDate } = event

  // 获取用户ID
  const userRes = await db.collection('users').where({
    _openid: openid
  }).field({
    _id: true
  }).get()

  if (userRes.data.length === 0) {
    return {
      records: [],
      error: '用户不存在'
    }
  }

  const userId = userRes.data[0]._id

  // 构建查询条件
  let whereCondition = {
    userId: userId
  }

  if (startDate) {
    whereCondition.scheduledTime = db.command.gte(startDate)
  }

  if (endDate) {
    if (whereCondition.scheduledTime) {
      whereCondition.scheduledTime = db.command.and(
        whereCondition.scheduledTime,
        db.command.lte(endDate)
      )
    } else {
      whereCondition.scheduledTime = db.command.lte(endDate)
    }
  }

  // 获取记录
  const recordsRes = await db.collection('intake_records').where({
    ...whereCondition,
    scheduledTime: db.command.gte(new Date(startDate))
  }).orderBy('scheduledTime', 'desc').get()

  return {
    records: recordsRes.data,
    startDate: startDate,
    endDate: endDate
  }
}
