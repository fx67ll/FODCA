<template>
  <view class="fx67ll-plan-box">
    <z-paging-mini ref="paging" :paging-style="pagingStyle" back-to-top-bottom="40rpx" :auto-show-back-to-top="true"
      :refresher-threshold="58" :refresher-complete-delay="360" :refresher-complete-duration="520"
      refresher-background="#f2faf5" @scrollTopChange="handleScrollTopChange" v-model="planList" @query="queryPlanList">
      <template v-slot:refresher="{ refresherStatus }">
        <refreshIndicator :status="refresherStatus" />
      </template>

      <template v-slot:top>
        <view class="dortmund-entry-top">
          <view class="dortmund-entry-hero">
            <view class="dortmund-entry-hero-glow dortmund-entry-hero-glow-one" />
            <view class="dortmund-entry-hero-glow dortmund-entry-hero-glow-two" />
            <view class="dortmund-entry-hero-main">
              <view class="dortmund-entry-hero-content">
                <text class="dortmund-entry-hero-kicker">FODCS FREEDOM</text>
                <view class="dortmund-entry-hero-title">
                  <text class="dortmund-entry-hero-emoji">🗒️</text>
                  <text>方案计划</text>
                </view>
                <text class="dortmund-entry-hero-desc">查看方案口径、关联比赛与回报组合执行进度</text>
              </view>
              <view class="dortmund-entry-hero-mark">
                <uni-icons type="compose" color="#ffffff" size="34" />
              </view>
            </view>
            <view class="dortmund-entry-hero-bar">
              <view class="dortmund-entry-triggers">
                <view class="dortmund-entry-trigger" :class="{ 'is-active': actionsOpen }" @click.stop="toggleActionsPanel">
                  <view class="dortmund-entry-trigger-icon">
                    <uni-icons type="more-filled" size="16" color="#157744" />
                  </view>
                  <text class="dortmund-entry-trigger-label">更多操作</text>
                  <view class="dortmund-entry-trigger-arrow">
                    <uni-icons type="arrowdown" size="11" color="#157744" />
                  </view>
                </view>
                <view class="dortmund-entry-trigger"
                  :class="{ 'is-active': filterOpen, 'has-active-filter': hasActiveFilters }"
                  @click.stop="toggleFilterPanel">
                  <view class="dortmund-entry-trigger-icon">
                    <uni-icons type="tune-filled" size="16" color="#157744" />
                  </view>
                  <text class="dortmund-entry-trigger-label">数据筛选</text>
                  <view class="dortmund-entry-trigger-arrow">
                    <uni-icons type="arrowdown" size="11" color="#157744" />
                  </view>
                </view>
              </view>
              <view class="dortmund-entry-hero-total">
                <text class="dortmund-entry-hero-total-value">{{ total }}</text>
                <text class="dortmund-entry-hero-total-label">个方案</text>
              </view>
            </view>
          </view>

          <view class="dortmund-entry-collapse dortmund-entry-collapse-actions"
            :class="{ 'is-open': actionsOpen }">
            <view class="dortmund-entry-actions is-single">
              <view class="dortmund-entry-action is-primary" @click.stop="openCreatePlan">
                <view class="dortmund-entry-action-icon">
                  <uni-icons type="plusempty" size="20" color="#208a55" />
                </view>
                <view class="dortmund-entry-action-copy">
                  <text class="dortmund-entry-action-title">新建方案</text>
                  <text class="dortmund-entry-action-desc">维护正文、关联组合与预计实际口径</text>
                </view>
                <view class="dortmund-entry-action-arrow">
                  <uni-icons type="right" size="13" color="#208a55" />
                </view>
              </view>
            </view>
          </view>

          <view class="dortmund-entry-collapse dortmund-entry-collapse-filter dortmund-entry-collapse-filter-plan"
            :class="{ 'is-open': filterOpen }">
            <view class="dortmund-entry-filter-card">
              <view class="dortmund-entry-search-row">
                <view class="dortmund-entry-search-input">
                  <uni-easyinput v-model="filters.keyword" prefixIcon="search" placeholder="搜索方案正文或备注"
                    :inputBorder="false" confirmType="search" @confirm="reloadList" @clear="reloadList" />
                </view>
              </view>

              <view class="dortmund-entry-advanced">
                <view class="dortmund-entry-advanced-title">创建日期</view>
                <view class="dortmund-entry-date-row">
                  <picker class="dortmund-entry-date-picker" mode="date" :value="filters.beginDate"
                    @change="onBeginDateChange">
                    <view class="dortmund-entry-date-value" :class="{ 'is-empty': !filters.beginDate }">
                      <uni-icons type="calendar" size="15" color="#2ecc71" />
                      <text>{{ filters.beginDate || '开始日期' }}</text>
                    </view>
                  </picker>
                  <text class="dortmund-entry-date-separator">至</text>
                  <picker class="dortmund-entry-date-picker" mode="date" :value="filters.endDate"
                    @change="onEndDateChange">
                    <view class="dortmund-entry-date-value" :class="{ 'is-empty': !filters.endDate }">
                      <uni-icons type="calendar" size="15" color="#2ecc71" />
                      <text>{{ filters.endDate || '结束日期' }}</text>
                    </view>
                  </picker>
                </view>
                <view class="dortmund-entry-advanced-footer">
                  <text class="dortmund-entry-advanced-tip">日期按自然日筛选，默认展示全部方案；下拉刷新可同步最新执行状态。</text>
                  <button class="dortmund-entry-reset-btn" @click="resetFilters">重置</button>
                </view>
              </view>
            </view>
          </view>
        </view>
      </template>

      <!-- 方案卡片只通过右下角“查看”进入详情，避免整卡点击造成误触 -->
      <view v-for="item in planList" :key="item.planId" class="dortmund-entry-card-wrap"
        :style="{ animationDelay: item._animationDelay }">
        <view class="plan-card">
          <view class="plan-card-head">
            <view class="plan-card-title-wrap">
              <text class="plan-card-kicker">方案 #{{ item.planId }}</text>
              <text class="plan-card-title">{{ item._title }}</text>
            </view>
            <text class="plan-tag" :class="item._verificationClass">{{ item._verificationText }}</text>
          </view>

          <text class="plan-card-summary">{{ item._summary }}</text>

          <view class="plan-card-meta">
            <view class="plan-meta-pill"><text>⚽ {{ item.matchCount || 0 }} 场比赛</text></view>
            <view class="plan-meta-pill"><text>🎯 {{ item._combinationCount }} 个组合</text></view>
          </view>

          <view class="plan-stat-grid">
            <view class="plan-stat-item">
              <text class="plan-stat-label">预计回报</text>
              <text class="plan-stat-value">{{ item._expectedReturn }}</text>
            </view>
            <view class="plan-stat-item">
              <text class="plan-stat-label">实际回报</text>
              <text class="plan-stat-value" :class="item._actualReturnClass">{{ item._actualReturn }}</text>
            </view>
            <view class="plan-stat-item">
              <text class="plan-stat-label">核验进度</text>
              <text class="plan-stat-value plan-stat-count">{{ item._verificationProgress }}</text>
            </view>
          </view>

          <view class="plan-card-footer">
            <text class="plan-card-time">🕒 {{ item._createdTimeText }}</text>
            <view class="plan-card-actions">
              <view class="plan-card-edit" @click.stop="openEditPage(item)">
                <uni-icons type="compose" size="12" color="#4b8062" />
                <text>编辑</text>
              </view>
              <view class="plan-card-view" @click.stop="openDetailPage(item)">
                <text>查看</text>
                <uni-icons type="right" size="12" color="#2ecc71" />
              </view>
            </view>
          </view>
        </view>
      </view>

      <view slot="empty" class="dortmund-entry-empty">
        <view class="dortmund-entry-empty-icon">🧭</view>
        <text class="dortmund-entry-empty-title">暂无方案计划</text>
        <text class="dortmund-entry-empty-desc">可以尝试清空搜索条件，或下拉刷新重新加载。</text>
      </view>
    </z-paging-mini>
  </view>
</template>

<script>
import { getPlanList } from '@/api/fx67ll/dortmund/plan';
import {
  cardAnimationDelay,
  formatNumber,
  normalizeDateTime,
  verificationClass,
  verificationLabel,
} from '@/pages/dortmund/common/format';
import RefreshIndicator from '@/pages/dortmund/component/refreshIndicator/refreshIndicator.vue';

export default {
  name: 'PlanListPage',
  components: { RefreshIndicator },
  data() {
    return {
      planList: [],
      total: 0,
      listReady: false,
      currentScrollTop: 0,
      pendingRestoreTop: null,
      filterOpen: false,
      actionsOpen: false,
      filters: {
        keyword: '',
        beginDate: '',
        endDate: '',
      },
    };
  },
  computed: {
    hasActiveFilters() {
      return Boolean(
        String(this.filters.keyword || '').trim()
        || this.filters.beginDate
        || this.filters.endDate,
      );
    },
    // 与回报组合、比赛记录列表共用 H5 固定导航下的内容区偏移修正
    pagingStyle() {
      const style = {};
      // #ifdef H5
      style.top = 'calc(var(--window-top, 44px) + var(--safe-top, 0px))';
      style.bottom = 'var(--safe-bottom, 0px)';
      // #endif
      return style;
    },
  },
  onShow() {
    // 从方案详情返回时保留阅读位置，并同步最新比赛与组合执行状态
    if (this.listReady) {
      this.refreshKeepingPosition();
    }
  },
  methods: {
    normalizeDateTime,
    formatNumber,
    cardAnimationDelay,
    queryPlanList(pageNum, pageSize) {
      if (!this.validateDateRange()) {
        this.$refs.paging.complete(false);
        return;
      }
      const query = {
        pageNum,
        pageSize,
        keyword: this.filters.keyword.trim() || null,
        beginCreateTime: this.filters.beginDate ? `${this.filters.beginDate} 00:00:00` : null,
        endCreateTime: this.filters.endDate ? `${this.filters.endDate} 23:59:59` : null,
      };
      getPlanList(query).then((res) => {
        if (res?.code === 200) {
          this.total = Number(res.total || 0);
          const rows = (res.rows || []).map((item, index) => this.decoratePlan(item, index));
          this.$refs.paging.completeByTotal(rows, this.total);
          this.listReady = true;
          this.restoreScrollAfterQuery();
        } else {
          this.pendingRestoreTop = null;
          this.$refs.paging.complete(false);
        }
      }).catch(() => {
        this.pendingRestoreTop = null;
        this.$refs.paging.complete(false);
      });
    },
    // 小程序模板不支持在插值中调用方法，卡片派生展示字段统一在入列前计算
    decoratePlan(item, index) {
      const combinationIds = Array.isArray(item.combinationIds) ? item.combinationIds : [];
      const combinationCount = combinationIds.length || (
        Number(item.combinationSuccessCount || 0)
        + Number(item.combinationFailedCount || 0)
        + Number(item.combinationUnverifiedCount || 0)
      );
      const status = item.combinationVerificationStatus || 'U';
      const successCount = Number(item.combinationSuccessCount || 0);
      const failedCount = Number(item.combinationFailedCount || 0);
      const unverifiedCount = Number(item.combinationUnverifiedCount || 0);
      const actualReturn = Number(item.planActualReturn);
      const expectedReturn = item.planExpectedReturn;
      return {
        ...item,
        _title: this.compactTitle(item.planContent || item.planRemark, `方案 #${item.planId}`),
        _summary: String(item.planContent || item.planRemark || '暂无方案正文').replace(/\s+/g, ' ').slice(0, 92),
        _combinationCount: combinationCount,
        _verificationClass: verificationClass(status === 'Y' ? 'Y' : status === 'N' ? 'N' : 'U'),
        _verificationText: verificationLabel(status === 'Y' ? 'Y' : status === 'N' ? 'N' : 'U'),
        _verificationProgress: combinationCount
          ? `${successCount} 成 / ${failedCount} 败 / ${unverifiedCount} 待核`
          : '暂无组合',
        _expectedReturn: this.formatNumber(expectedReturn),
        _actualReturn: this.formatNumber(item.planActualReturn),
        _actualReturnClass: Number.isFinite(actualReturn) && actualReturn > 0 ? 'is-positive'
          : Number.isFinite(actualReturn) && actualReturn < 0 ? 'is-negative' : 'is-zero',
        _createdTimeText: this.normalizeDateTime(item.createTime),
        _animationDelay: cardAnimationDelay(index),
      };
    },
    compactTitle(value, fallback) {
      const text = String(value || '').replace(/\s+/g, ' ').trim();
      if (!text) return fallback;
      return text.length > 32 ? `${text.slice(0, 32)}…` : text;
    },
    validateDateRange() {
      if (this.filters.beginDate && this.filters.endDate && this.filters.beginDate > this.filters.endDate) {
        uni.showToast({ title: '开始日期不能晚于结束日期', icon: 'none' });
        return false;
      }
      return true;
    },
    onBeginDateChange(event) {
      this.filters.beginDate = event.detail.value || '';
      this.validateDateRange() && this.reloadList();
    },
    onEndDateChange(event) {
      this.filters.endDate = event.detail.value || '';
      this.validateDateRange() && this.reloadList();
    },
    toggleActionsPanel() {
      const next = !this.actionsOpen;
      if (next && this.filterOpen) uni.hideKeyboard();
      this.actionsOpen = next;
      if (next) this.filterOpen = false;
    },
    toggleFilterPanel() {
      const next = !this.filterOpen;
      if (!next) uni.hideKeyboard();
      this.filterOpen = next;
      if (next) this.actionsOpen = false;
    },
    resetFilters() {
      uni.hideKeyboard();
      this.filters = { keyword: '', beginDate: '', endDate: '' };
      this.filterOpen = false;
      this.actionsOpen = false;
      this.reloadList();
    },
    handleScrollTopChange(value) {
      this.currentScrollTop = Number(value) || 0;
    },
    refreshKeepingPosition() {
      if (!this.$refs.paging) return;
      this.pendingRestoreTop = this.currentScrollTop;
      this.$refs.paging.refresh();
    },
    restoreScrollAfterQuery() {
      if (this.pendingRestoreTop === null) return;
      const targetTop = this.pendingRestoreTop;
      this.pendingRestoreTop = null;
      this.$nextTick(() => {
        setTimeout(() => {
          if (!this.$refs.paging) return;
          this.$refs.paging.scrollToY(targetTop, 0, false);
          this.currentScrollTop = targetTop;
        }, 60);
      });
    },
    reloadList() {
      this.pendingRestoreTop = null;
      this.$refs.paging && this.$refs.paging.reload();
    },
    openDetailPage(item) {
      if (!item?.planId) return;
      uni.navigateTo({
        url: `/pages/dortmund/plan/detail/detail?planId=${item.planId}`,
      });
    },
    openCreatePlan() {
      uni.navigateTo({ url: '/pages/dortmund/plan/edit/edit' });
    },
    openEditPage(item) {
      if (!item?.planId) return;
      uni.navigateTo({
        url: `/pages/dortmund/plan/edit/edit?planId=${item.planId}`,
      });
    },
  },
};
</script>

<style lang="less">
@import url('./index.less');
</style>
