// app.js
App({
  onLaunch() {
    console.log('💊 吃药提醒小程序启动中...')

    // 显示加载提示
    wx.showLoading({
      title: '加载中...',
      mask: true
    })

    // 初始化云开发
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
      wx.hideLoading()
      wx.showToast({
        title: '请更新微信版本',
        icon: 'none'
      })
    } else {
      wx.cloud.init({
        env: 'dev-7goy3z3recc4be79', // 请替换为你的云开发环境ID，例如：cloud1-7gxxx
        traceUser: true,
      });
    }

    // 获取用户信息
    this.getUserInfo();

    // 延迟隐藏 loading，让用户看到加载过程
    setTimeout(() => {
      wx.hideLoading()
    }, 1000)
  },

  globalData: {
    userInfo: null,
    openid: null
  },

  // 获取用户信息
  getUserInfo() {
    const that = this;

    // 先从本地缓存获取
    wx.getStorage({
      key: 'userInfo',
      success: (res) => {
        that.globalData.userInfo = res.data;
      }
    });

    // 获取openid
    wx.cloud.callFunction({
      name: 'login',
      success: (res) => {
        console.log('✅ 登录成功')
        that.globalData.openid = res.result.openid;
        wx.setStorageSync('openid', res.result.openid);
      },
      fail: (err) => {
        console.error('❌ 登录失败：', err)
      }
    });
  }
})
