<template>
  <view class="mine-container">
    <!--顶部个人信息栏-->
    <view class="header-section">
      <view class="flex padding justify-between">
        <view class="flex align-center">
          <view v-if="!avatar" class="cu-avatar xl round bg-white">
            <view class="iconfont icon-people text-gray icon"></view>
          </view>
          <image v-if="avatar" @click="handleToAvatar" :src="avatar" class="cu-avatar xl round" mode="widthFix">
          </image>
          <view v-if="!userName" @click="handleToLogin" class="login-tip">
            点击登录
          </view>
          <view v-if="userName" @click="handleToInfo" class="user-info">
            <view class="u_title"> {{ userName }} </view>
          </view>
        </view>
        <view @click="handleToInfo" class="flex align-center">
          <text>个人信息</text>
          <view class="iconfont icon-right"></view>
        </view>
      </view>
    </view>

    <view class="content-section">
      <view class="mine-actions grid col-4 text-center">
        <view class="action-item" @click="goFx67ll(0)">
          <view><uni-icons color="#2ecc71" type="star" size="32"></uni-icons></view>
          <text class="text">{{ globalConfig.appInfo.author_info[0].title }}</text>
        </view>
        <view class="action-item" @click="goFx67ll(1)">
          <view><uni-icons color="#2ecc71" type="medal" size="32"></uni-icons></view>
          <text class="text">{{ globalConfig.appInfo.author_info[1].title }}</text>
        </view>
        <view class="action-item" @click="goFx67ll(2)">
          <view><uni-icons color="#2ecc71" type="fire" size="32"></uni-icons></view>
          <text class="text">{{ globalConfig.appInfo.author_info[2].title }}</text>
        </view>
        <view class="action-item" @click="goFx67ll(3)">
          <view><uni-icons color="#2ecc71" type="hand-up" size="32"></uni-icons></view>
          <text class="text">{{ globalConfig.appInfo.author_info[3].title }}</text>
        </view>
      </view>

      <view class="menu-list">
        <view class="list-cell list-cell-arrow" @click="handleToLogHistory">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="wallet" size="20"></uni-icons></view>
            <view>历史号码记录</view>
          </view>
        </view>
        <!-- 中奖金额统计接口仅限 fx67ll 本人使用，仅对 fx67ll 显示入口避免撞 403 -->
        <view class="list-cell list-cell-arrow" @click="handleToLogStatistics" v-if="userName && userName === 'fx67ll'">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="flag" size="22"></uni-icons></view>
            <view>中奖金额统计</view>
          </view>
        </view>
        <!-- 只允许超级管理员fx67ll使用外快盈亏管理的功能，后续视情况开放 -->
        <view class="list-cell list-cell-arrow" @click="handleToExtraManagement"
          v-if="userName && userName === 'fx67ll' && isNeedWaiKuai">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="vip" size="20"></uni-icons></view>
            <view>外快盈亏管理</view>
          </view>
        </view>
        <!-- 数值模拟入口与外快盈亏管理共用显隐配置 -->
        <view class="list-cell list-cell-arrow" @click="handleToExtraSimulate"
          v-if="userName && userName === 'fx67ll' && isNeedWaiKuai">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="loop" size="20"></uni-icons></view>
            <view>外快数值模拟</view>
          </view>
        </view>
        <!-- 多特蒙德移动端核心业务入口，与外快盈亏管理共用超级管理员显隐配置 -->
        <view class="list-cell list-cell-arrow" @click="handleToPlanList"
          v-if="userName && userName === 'fx67ll' && isNeedWaiKuai">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="compose" size="20"></uni-icons></view>
            <view>历史方案计划</view>
          </view>
        </view>
        <!-- 多特蒙德移动端核心业务入口，与外快盈亏管理共用超级管理员显隐配置 -->
        <view class="list-cell list-cell-arrow" @click="handleToReturnCombination"
          v-if="userName && userName === 'fx67ll' && isNeedWaiKuai">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="paperclip" size="20"></uni-icons></view>
            <view>回报组合分析</view>
          </view>
        </view>
        <!-- 多特蒙德移动端核心业务入口，与外快盈亏管理共用超级管理员显隐配置 -->
        <view class="list-cell list-cell-arrow" @click="handleToMatchHistory"
          v-if="userName && userName === 'fx67ll' && isNeedWaiKuai">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="map-pin-ellipse" size="20"></uni-icons></view>
            <view>比赛记录核验</view>
          </view>
        </view>
        <view class="list-cell list-cell-arrow" @click="handleToNoteLog" v-if="userName && userName !== 'fx67ll'">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="compose" size="20"></uni-icons></view>
            <view>富文本备忘录</view>
          </view>
        </view>
        <view class="list-cell list-cell-arrow" @click="handleToPunchLog" v-if="userName && userName !== 'fx67ll'">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="calendar" size="20"></uni-icons></view>
            <view>打卡工时管理</view>
          </view>
        </view>
        <view class="list-cell list-cell-arrow" @click="handleToMahjongReservation"
          v-if="userName && userName !== 'fx67ll'">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="shop" size="20"></uni-icons></view>
            <view>麻将包间预定</view>
          </view>
        </view>
      </view>

      <view class="menu-list">
        <view class="list-cell list-cell-arrow" @click="handleToCubeGame" v-if="userName && userName !== 'fx67ll'">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="star" size="20"></uni-icons></view>
            <view>魔方小游戏</view>
          </view>
        </view>
        <view class="list-cell list-cell-arrow" @click="handleToServerStatus" v-if="userName && userName !== 'fx67ll'">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="headphones" size="20"></uni-icons></view>
            <view>Status 面板</view>
          </view>
        </view>
        <view class="list-cell list-cell-arrow" @click="handleTomcatServer" v-if="userName && userName === 'fx67ll'">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="paperplane" size="20"></uni-icons></view>
            <view>Tomcat 服务</view>
          </view>
        </view>
        <view class="list-cell list-cell-arrow" @click="handleFail2BanServer" v-if="userName && userName === 'fx67ll'">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="notification" size="20"></uni-icons></view>
            <view>Fail2Ban 监控</view>
          </view>
        </view>
        <!-- <view class="list-cell list-cell-arrow" @click="handleToEditInfo">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="staff" size="20"></uni-icons></view>
            <view>编辑资料</view>
          </view>
        </view> -->
        <view class="list-cell list-cell-arrow" @click="handleToPunchLog" v-if="userName && userName === 'fx67ll'">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="calendar" size="20"></uni-icons></view>
            <view>打卡工时管理</view>
          </view>
        </view>
        <view class="list-cell list-cell-arrow" @click="handleToNoteLog" v-if="userName && userName === 'fx67ll'">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="compose" size="20"></uni-icons></view>
            <view>富文本备忘录</view>
          </view>
        </view>
      </view>

      <view class="menu-list menu-list-last">
        <view class="list-cell list-cell-arrow" @click="handleToNotice" v-if="userName && userName !== 'fx67ll'">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="chat" size="20"></uni-icons></view>
            <view>系统公告</view>
          </view>
        </view>
        <view class="list-cell list-cell-arrow" @click="handleAbout">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="paperclip" size="20"></uni-icons></view>
            <view>关于我们</view>
          </view>
        </view>
        <view class="list-cell list-cell-arrow" @click="handleToSetting">
          <view class="menu-item-box">
            <view><uni-icons color="#2ecc71" type="gear" size="20"></uni-icons></view>
            <view>应用设置</view>
          </view>
        </view>
      </view>
    </view>

    <!-- 最新公告弹窗 -->
    <noticePopup :isShow="isShowNoticePopup" :noticeInfo="latestNoticeInfo" @close="closeNoticePopup"
      @viewAll="handleViewAllNotice" />
  </view>
</template>

<script>
import noticePopup from "@/components/notice-popup/notice-popup.vue";

// 获取配置（isNeedWaiKuai 非敏感键，明文返回）
import { getSecretConfigBatch } from "@/api/fx67ll/secret/key.js";
import { latestNoticeLog } from "@/api/fx67ll/notice/log.js";
import { getToken } from "@/utils/auth";
import { openAdaptiveWindow } from "@/utils/browser.js";

export default {
  components: { noticePopup },
  data() {
    return {
      // 当前登录用户信息
      userName: this.$store.state.user.name,
      version: getApp().globalData.config.appInfo.version,
      globalConfig: getApp().globalData.config,
      // 是否需要外快的配置项
      isNeedWaiKuai: uni.getStorageSync("isNeedWaiKuai") || false,
      // 是否需要打卡工时的配置项（仅对 fx67ll 生效，控制「打卡工时管理」入口显隐）
      isNeedPunchIn: uni.getStorageSync("isNeedPunchIn") || false,
      // 最新公告弹窗
      isShowNoticePopup: false,
      latestNoticeInfo: {},
    };
  },
  computed: {
    avatar() {
      return this.$store.state.user.avatar;
    },
  },
  onLoad() {
    this.getWKConfig();
  },
  onShow() {
    this.isNeedWaiKuai = uni.getStorageSync("isNeedWaiKuai");
    this.isNeedPunchIn = uni.getStorageSync("isNeedPunchIn");
    // 登录后首次打开检查最新公告（按公告ID记已读）
    this.checkLatestNotice();
  },
  methods: {
    // 检查最新公告：有新公告（ID变化）则弹出，与本地记录的 lastNoticeId 对比
    checkLatestNotice() {
      const self = this;
      // 未登录不弹
      if (!getToken()) {
        return;
      }
      // 超级管理员 fx67ll 不弹公告通知
      if (this.userName && this.userName === 'fx67ll') {
        return;
      }
      latestNoticeLog()
        .then((res) => {
          if (res?.code === 200 && res?.data && res?.data?.noticeId) {
            const noticeId = res.data.noticeId;
            const lastId = uni.getStorageSync("lastNoticeId");
            // 与上次弹出的公告ID不同才弹（有新公告才提示）
            if (String(lastId) !== String(noticeId)) {
              self.latestNoticeInfo = res.data;
              self.isShowNoticePopup = true;
            }
          }
        })
        .catch(() => { });
    },
    // 关闭公告弹窗并记录已弹公告ID
    closeNoticePopup() {
      this.isShowNoticePopup = false;
      if (this.latestNoticeInfo?.noticeId) {
        uni.setStorageSync("lastNoticeId", this.latestNoticeInfo.noticeId);
      }
    },
    // 查看全部公告
    handleViewAllNotice() {
      this.isShowNoticePopup = false;
      if (this.latestNoticeInfo?.noticeId) {
        uni.setStorageSync("lastNoticeId", this.latestNoticeInfo.noticeId);
      }
      this.$tab.navigateTo("/pages/notice/log/index/index");
    },
    handleToInfo() {
      this.$tab.navigateTo("/pages/mine/info/index");
    },
    handleToLogHistory() {
      this.$tab.navigateTo("/pages/lottery/log/index/index");
    },
    handleToLogStatistics() {
      this.$tab.navigateTo("/pages/lottery/statistics/statistics");
    },
    handleToExtraManagement() {
      this.$tab.navigateTo("/pages/dortmund/extra/index/index");
    },
    handleToExtraSimulate() {
      this.$tab.navigateTo("/pages/dortmund/extra/simulate/simulate");
    },
    handleToReturnCombination() {
      this.$tab.navigateTo("/pages/dortmund/return/index/index");
    },
    handleToMatchHistory() {
      this.$tab.navigateTo("/pages/dortmund/match/index/index");
    },
    // 进入方案计划列表，详情继续复用 Web 端同一数据范围与执行口径
    handleToPlanList() {
      this.$tab.navigateTo("/pages/dortmund/plan/index/index");
    },
    handleToPunchLog() {
      this.$tab.navigateTo("/pages/punch/log/record/record");
    },
    handleToNoteLog() {
      this.$tab.navigateTo("/pages/note/log/index/index");
    },
    handleToMahjongReservation() {
      this.$tab.navigateTo("/pages/mahjong/reservation/index");
    },
    handleToNotice() {
      this.$tab.navigateTo("/pages/notice/log/index/index");
    },
    handleToCubeGame() {
      this.openBrowserNewTab("https://three.fx67ll.com/cube", "魔方小游戏");
    },
    // 跳转服务状态大盘（公开页，免登录）
    // 公共逻辑抽离至 @/utils/server/status.js，供设置页复用
    handleToServerStatus() {
      openAdaptiveWindow("/pages/server/status/index", this.$tab.navigateTo);
    },
    // handleToEditInfo() {
    //   this.$tab.navigateTo("/pages/mine/info/edit");
    // },
    handleToSetting() {
      this.$tab.navigateTo("/pages/mine/setting/index");
    },
    handleToLogin() {
      this.$tab.reLaunch("/pages/login");
    },
    handleToAvatar() {
      this.$tab.navigateTo("/pages/mine/avatar/index");
    },
    handleLogout() {
      this.$modal.confirm("确定注销并退出系统吗？").then(() => {
        this.$store.dispatch("LogOut").then(() => {
          this.$tab.reLaunch("/pages/index");
        });
      });
    },
    handleTomcatServer() {
      this.$tab.navigateTo("/pages/server/tomcat/index");
    },
    handleFail2BanServer() {
      this.$tab.navigateTo("/pages/server/fail2ban/index");
    },
    handleAbout() {
      this.$tab.navigateTo("/pages/mine/about/index");
    },
    goFx67ll(index) {
      let site = this.globalConfig.appInfo.author_info[index];
      this.openBrowserNewTab(site.url, site.title);
    },
    getWKConfig() {
      const self = this;
      // 批量查询非敏感功能开关（一次请求替代多次）
      getSecretConfigBatch(["isNeedWaiKuai", "isNeedPunchIn"]).then((res) => {
        if (res && res?.rows && res?.code === 200) {
          res.rows.forEach((item) => {
            const val = JSON.parse(item.secretValue || "false");
            if (item.secretKey === "isNeedWaiKuai") {
              uni.setStorageSync("isNeedWaiKuai", val);
              self.isNeedWaiKuai = val;
            } else if (item.secretKey === "isNeedPunchIn") {
              uni.setStorageSync("isNeedPunchIn", val);
              self.isNeedPunchIn = val;
            }
          });
        }
      });
    },
    /**
     * 打开浏览器新页签/新窗口跳转链接
     * @param {String} url 要跳转的链接（需完整http/https协议）
     */
    openBrowserNewTab(url, title) {
      // 1. 校验链接合法性
      if (!/^https?:\/\/.+/.test(url)) {
        uni.showToast({ title: '链接格式错误', icon: 'none' });
        return;
      }

      // 2. 区分平台处理
      // #ifdef H5
      // H5端：打开新标签页（需用户交互触发，否则会被浏览器拦截）
      try {
        const newTab = window.open(url, '_blank');
        if (!newTab) {
          // 拦截时降级：当前页打开
          window.location.href = url;
        }
      } catch (e) {
        uni.showToast({ title: '浏览器禁止打开新标签', icon: 'none' });
      }
      // #endif

      // #ifdef APP-PLUS
      // App端：唤起系统浏览器（自动开新窗口/新标签）
      // 等待plus环境就绪（必加，否则可能报错）
      document.addEventListener('plusready', () => {
        plus.runtime.openURL(url, (res) => {
          uni.showToast({ title: '无法打开浏览器', icon: 'none' });
        });
      }, false);
      // #endif

      // #ifdef MP-WEIXIN || MP-ALIPAY || MP-BAIDU
      // 小程序端：无新页签，仅能唤起系统浏览器
      this.$tab.navigateTo(
        `/pages/common/webview/index?title${title}&url=${url}`
      );
      // #endif
    }
  },
};
</script>

<style lang="scss">
page {
  background-color: #f5f6f7;
}

.mine-container {
  width: 100%;
  /* 容器随内容自适应增高并自带背景色，min-height保证菜单较少时也撑满整屏，避免固定高度下内容溢出后下方背景缺失 */
  min-height: 100%;
  background-color: #f5f6f7;

  .header-section {
    padding: 15px 15px 45px 15px;
    background-color: #2ecc71;
    color: white;

    .login-tip {
      font-size: 18px;
      margin-left: 10px;
    }

    .cu-avatar {
      border: 2px solid #eaeaea;

      .icon {
        font-size: 40px;
      }
    }

    .user-info {
      margin-left: 15px;

      .u_title {
        font-size: 18px;
        line-height: 30px;
      }
    }
  }

  .content-section {
    position: relative;
    top: -50px;

    .menu-list {
      margin-top: 15px;
    }

    .menu-list-last {
      padding-bottom: 68px;
    }

    .mine-actions {
      margin: 15px 15px 0 15px;
      padding: 20px 0px;
      border-radius: 8px;
      background-color: white;

      .action-item {
        .icon {
          font-size: 28px;
        }

        .text {
          display: block;
          font-size: 13px;
          margin: 8px 0px;
        }
      }
    }
  }
}
</style>
