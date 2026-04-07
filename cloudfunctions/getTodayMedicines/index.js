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
  const _ = db.command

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

  // 获取当前日期
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')
  const todayStr = `${year}-${month}-${day}`
  const dayOfWeek = today.getDay() // 0-6, 0是周日

  // 获取所有活跃的药品
  const medicinesRes = await db.collection('medicines').where({
    userId: userId,
    status: 'active',
    startDate: _.lte(todayStr),
    endDate: _.or(_.gte(todayStr), _.eq(null))
  }).orderBy('createdAt', 'asc').get()

  // 筛选出今天需要服用的药品
  const todayMedicines = []
  const now = new Date()

  for (const medicine of medicinesRes.data) {
    // 检查药品的schedule中是否有今天的时间段
    if (medicine.schedule && medicine.schedule.length > 0) {
      for (const scheduleItem of medicine.schedule) {
        if (scheduleItem.daysOfWeek.includes(dayOfWeek)) {
          const [hours, minutes] = scheduleItem.time.split(':')
          const scheduledTime = new Date(today)
          scheduledTime.setHours(parseInt(hours), parseInt(minutes), 0, 0)

          // 检查是否已有记录
          const recordRes = await db.collection('intake_records').where({
            userId: userId,
            medicineId: medicine._id,
            scheduledTime: db.RegExp({
              regexp: `${todayStr} ${scheduleItem.time}:.*`,
              options: 'i'
            })
          }).get()

          const status = recordRes.data.length > 0 ? recordRes.data[0].status : 'pending'

          todayMedicines.push({
            _id: medicine._id,
            name: medicine.name,
            dosage: medicine.dosage,
            timing: medicine.timing,
            time: scheduleItem.time,
            scheduledTime: scheduledTime,
            status: status,
            recordId: recordRes.data.length > 0 ? recordRes.data[0]._id : null,
            isPast: scheduledTime < now
          })
        }
      }
    }
  }

  // 按时间排序
  todayMedicines.sort((a, b) => a.time.localeCompare(b.time))

  return {
    medicines: todayMedicines,
    date: todayStr,
    dayOfWeek: dayOfWeek
  }
}
