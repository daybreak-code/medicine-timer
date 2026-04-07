// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()

  // 获取用户openid
  const openid = wxContext.OPENID

  // 检查用户是否已存在
  const db = cloud.database()
  const _ = db.command

  const userRes = await db.collection('users').where({
    _openid: openid
  }).get()

  // 如果用户不存在，创建新用户
  if (userRes.data.length === 0) {
    const now = new Date()
    await db.collection('users').add({
      data: {
        _openid: openid,
        nickName: '',
        avatarUrl: '',
        createdAt: now,
        updatedAt: now
      }
    })
  }

  return {
    openid,
    appid: wxContext.APPID,
    unionid: wxContext.UNIONID,
  }
}
