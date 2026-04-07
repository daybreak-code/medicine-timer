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

  // 获取用户ID
  const userRes = await db.collection('users').where({
    _openid: openid
  }).field({
    _id: true
  }).get()

  if (userRes.data.length === 0) {
    return {
      medicines: [],
      error: '用户不存在'
    }
  }

  const userId = userRes.data[0]._id

  // 获取所有药品（包括已删除的）
  const medicinesRes = await db.collection('medicines').where({
    userId: userId
  }).orderBy('createdAt', 'desc').get()

  return {
    medicines: medicinesRes.data
  }
}
