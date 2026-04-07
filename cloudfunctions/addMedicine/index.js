// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

// 云函数入口函数
exports.main = async (event, context) => {
  console.log('addMedicine 云函数被调用')
  console.log('event:', event)

  try {
    const wxContext = cloud.getWXContext()
    const openid = wxContext.OPENID
    const db = cloud.database()

    console.log('用户openid:', openid)

    const { name, dosage, timing, instructions, startDate, endDate, schedule } = event

    // 获取用户ID
    console.log('正在查询用户...')
    const userRes = await db.collection('users').where({
      _openid: openid
    }).field({
      _id: true
    }).get()

    console.log('用户查询结果:', userRes.data.length)

    if (userRes.data.length === 0) {
      console.log('用户不存在，创建新用户')
      // 如果用户不存在，创建新用户
      const now = new Date()
      const userResult = await db.collection('users').add({
        data: {
          _openid: openid,
          nickName: '',
          avatarUrl: '',
          createdAt: now,
          updatedAt: now
        }
      })
      var userId = userResult._id
      console.log('新用户创建成功，userId:', userId)
    } else {
      var userId = userRes.data[0]._id
      console.log('找到用户，userId:', userId)
    }

    const now = new Date()

    // 添加药品
    console.log('正在添加药品...')
    const result = await db.collection('medicines').add({
      data: {
        userId: userId,
        name: name,
        dosage: dosage,
        timing: timing,
        instructions: instructions || '',
        startDate: startDate,
        endDate: endDate || null,
        schedule: schedule,
        status: 'active',
        createdAt: now,
        updatedAt: now
      }
    })

    console.log('药品添加成功，medicineId:', result._id)

    return {
      success: true,
      medicineId: result._id
    }
  } catch (error) {
    console.error('添加药品失败:', error)
    return {
      success: false,
      error: error.message
    }
  }
}
