<template>
  <view class="fx67ll-return-history-page">
    <z-paging-mini ref="paging" :paging-style="pagingStyle" back-to-top-bottom="40rpx" :auto-show-back-to-top="true"
      :refresher-threshold="58" :refresher-complete-delay="360" :refresher-complete-duration="520"
      refresher-background="#f2faf5" @scrollTopChange="handleScrollTopChange" v-model="historyList"
      @query="queryHistoryList">
      <template v-slot:refresher="{ refresherStatus }">
        <refreshIndicator :status="refresherStatus" />
      </template>

      <template v-slot:top>
        <view class="return-history-top">
          <view class="return-history-hero">
            <view class="return-history-hero-glow return-history-hero-glow-one" />
            <view class="return-history-hero-glow return-history-hero-glow-two" />
            <view class="return-history-hero-content">
              <text class="return-history-hero-kicker">ANALYSIS ARCHIVE</text>
              <view class="return-history-hero-title">
                <text class="return-history-hero-emoji">📚</text>
                <text>分析批次</text>
              </view>
              <text class="return-history-hero-desc">回看每次后台分析的处理进度与候选结果</text>
            </view>
            <view class="return-history-hero-mark">
              <uni-icons type="calendar" color="#ffffff" size="34" />
              <view class="return-history-hero-pulse" />
            </view>
            <view class="return-history-hero-total">
              <text class="return-history-hero-total-value">{{ total }}</text>
              <text class="return-history-hero-total-label">个批次</text>
            </view>
          </view>

          <view v-if="submittedNotice" class="return-history-submitted">
            <view class="return-history-submitted-icon">
              <uni-icons type="checkmarkempty" size="16" color="#ffffff" />
            </view>
            <view class="return-history-submitted-copy">
              <text class="return-history-submitted-title">分析批次已提交</text>
              <text class="return-history-submitted-desc">后台正在排队处理，完成后可进入批次查看候选组合。</text>
            </view>
            <view class="return-history-submitted-close" @click="hideSubmittedNotice">
              <uni-icons type="closeempty" size="14" color="#6d8377" />
            </view>
          </view>

          <view class="return-history-filter-card">
            <view class="return-history-filter-head">
              <view class="return-history-filter-copy">
                <text class="return-history-filter-title">筛选批次</text>
                <text class="return-history-filter-hint">{{ filterSummary }}</text>
              </view>
              <view class="return-history-refresh" @click="refreshList">
                <uni-icons type="refreshempty" size="15" color="#2ecc71" />
                <text>刷新</text>
              </view>
            </view>

            <text class="return-history-filter-label">处理状态</text>
            <scroll-view scroll-x class="return-history-chip-scroll" :show-scrollbar="false">
              <view class="return-history-chip-row">
                <view v-for="option in statusOptions" :key="option.value" class="return-history-chip"
                  :class="[option.className, { 'is-active': statusFilter === option.value }]"
                  @click="selectStatus(option.value)">
                  <text>{{ option.text }}</text>
                </view>
              </view>
            </scroll-view>

            <text class="return-history-filter-label return-history-filter-label-spaced">分析模式</text>
            <scroll-view scroll-x class="return-history-chip-scroll" :show-scrollbar="false">
              <view class="return-history-chip-row">
                <view v-for="option in modeOptions" :key="option.value" class="return-history-chip is-mode"
                  :class="{ 'is-active': modeFilter === option.value }" @click="selectMode(option.value)">
                  <text>{{ option.text }}</text>
                </view>
              </view>
            </scroll-view>
          </view>
        </view>
      </template>

      <view v-for="item in historyList" :id="item._cardId" :key="item.generationId" class="return-history-card-wrap"
        :style="{ animationDelay: item._animationDelay }">
        <view class="return-history-card" :class="item._cardClass" @click="openBatch(item)">
          <view class="return-history-card-top">
            <view class="return-history-card-title-wrap">
              <view class="return-history-card-code-row">
                <text class="return-history-card-code">{{ item._batchCode }}</text>
                <text v-if="item._isFocused" class="return-history-focus-badge">刚刚提交</text>
              </view>
              <text class="return-history-card-meta">{{ item._modeLabel }} · {{ item._sourceLabel }}</text>
            </view>
            <view class="return-history-status" :class="item._statusClass">
              <text class="return-history-status-icon">{{ item._statusIcon }}</text>
              <text>{{ item._statusLabel }}</text>
            </view>
          </view>

          <view class="return-history-amount-grid">
            <view class="return-history-amount-item">
              <text class="return-history-amount-label">基础金额</text>
              <text class="return-history-amount-value">¥{{ item._inputAmount }}</text>
            </view>
            <view class="return-history-amount-item is-target">
              <text class="return-history-amount-label">目标金额</text>
              <text class="return-history-amount-value">¥{{ item._targetAmount }}</text>
            </view>
            <view class="return-history-amount-item is-candidate">
              <text class="return-history-amount-label">候选结果</text>
              <text class="return-history-amount-value">{{ item._generatedCount }} 条</text>
            </view>
          </view>

          <view class="return-history-progress-line">
            <view class="return-history-progress-icon" :class="item._statusClass">
              <text>{{ item._statusIcon }}</text>
            </view>
            <view class="return-history-progress-copy">
              <text class="return-history-progress-title">{{ item._statusHint }}</text>
              <text class="return-history-progress-time">{{ item._finishedText }}</text>
            </view>
            <text class="return-history-duration">{{ item._durationText }}</text>
          </view>

          <view v-if="item.generationRemark" class="return-history-remark">
            <text class="return-history-remark-label">备注</text>
            <text class="return-history-remark-text">{{ item.generationRemark }}</text>
          </view>

          <view class="return-history-card-footer">
            <text class="return-history-create-time">🕒 {{ item._createdText }}</text>
            <view class="return-history-open" @click.stop="openBatch(item)">
              <text>{{ item._actionText }}</text>
              <uni-icons type="right" size="12" color="#2e9b61" />
            </view>
          </view>
        </view>
      </view>

      <view slot="empty" class="return-history-empty">
        <view class="return-history-empty-icon">🗂️</view>
        <text class="return-history-empty-title">暂无分析批次</text>
        <text class="return-history-empty-desc">可以调整筛选条件，或从回报组合页发起一次新的分析。</text>
        <view class="return-history-empty-action" @click="goAnalysis">
          <uni-icons type="plusempty" size="14" color="#2ecc71" />
          <text>发起分析</text>
        </view>
      </view>
    </z-paging-mini>
  </view>
</template>

<script>
import { getReturnGenerationList } from '@/api/fx67ll/dortmund/return';
import { cardAnimationDelay, formatNumber, normalizeDateTime } from '@/pages/dortmund/common/format';
import RefreshIndicator from '@/pages/dortmund/component/refreshIndicator/refreshIndicator.vue';

const STATUS_OPTIONS = Object.freeze([
  { text: '全部批次', value: 'ALL', className: 'is-neutral' },
  { text: '处理中', value: '0', className: 'is-processing' },
  { text: '已完成', value: '1', className: 'is-completed' },
  { text: '未完成', value: '2', className: 'is-failed' },
]);

const MODE_OPTIONS = Object.freeze([
  { text: '全部模式', value: 'ALL' },
  { text: 'AI 分析', value: 'A' },
  { text: '主观分析', value: 'S' },
]);

function parseDateTime(value) {
  if (!value) return null;
  const normalized = String(value).replace('T', ' ').replace(/-/g, '/');
  const timestamp = new Date(normalized).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

export default {
  name: 'ReturnHistoryPage',
  components: { RefreshIndicator },
  data() {
    return {
      historyList: [],
      total: 0,
      listReady: false,
      currentScrollTop: 0,
      pendingRestoreTop: null,
      focusGenerationId: null,
      submittedNotice: false,
      statusFilter: 'ALL',
      modeFilter: 'ALL',
      statusOptions: STATUS_OPTIONS,
      modeOptions: MODE_OPTIONS,
    };
  },
  computed: {
    pagingStyle() {
      const style = {};
      // #ifdef H5
      style.top = 'calc(var(--window-top, 44px) + var(--safe-top, 0px))';
      style.bottom = 'var(--safe-bottom, 0px)';
      // #endif
      return style;
    },
    filterSummary() {
      const status = this.statusOptions.find((item) => item.value === this.statusFilter);
      const mode = this.modeOptions.find((item) => item.value === this.modeFilter);
      return `${status ? status.text : '全部批次'} · ${mode ? mode.text : '全部模式'}`;
    },
  },
  onLoad(options) {
    const focusId = Number(options && options.generationId);
    this.focusGenerationId = Number.isInteger(focusId) && focusId > 0 ? focusId : null;
    this.submittedNotice = Boolean(options && (options.submitted === '1' || this.focusGenerationId));
  },
  onShow() {
    // 从批次详情返回时刷新状态，同时保留用户原来的列表阅读位置。
    if (this.listReady) {
      this.refreshKeepingPosition();
    }
  },
  methods: {
    queryHistoryList(pageNum, pageSize) {
      const query = { pageNum, pageSize };
      if (this.statusFilter !== 'ALL') query.generationStatus = this.statusFilter;
      if (this.modeFilter !== 'ALL') query.generationMode = this.modeFilter;
      getReturnGenerationList(query).then((res) => {
        if (res && res.code === 200) {
          this.total = Number(res.total || 0);
          const rows = Array.isArray(res.rows) ? res.rows : [];
          this.$refs.paging.completeByTotal(rows.map((item, index) => this.decorateBatch(item, index)), this.total);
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
    decorateBatch(item, index) {
      const status = String(item.generationStatus == null ? '0' : item.generationStatus);
      const generationId = Number(item.generationId);
      return {
        ...item,
        generationId,
        _batchCode: item.generationCode || `批次 #${item.generationId || '-'}`,
        _status: status,
        _statusLabel: this.statusLabel(status),
        _statusHint: this.statusHint(status),
        _statusIcon: this.statusIcon(status),
        _statusClass: this.statusClass(status),
        _modeLabel: item.generationMode === 'S' ? '主观分析' : 'AI 分析',
        _sourceLabel: '自动分析',
        _inputAmount: formatNumber(item.inputAmount),
        _targetAmount: formatNumber(item.targetAmount),
        _generatedCount: Number(item.generatedCount || 0),
        _createdText: this.formatDateTime(item.createTime),
        _finishedText: item.finishedTime ? `完成于 ${this.formatDateTime(item.finishedTime)}` : '等待后台处理完成',
        _durationText: this.formatDuration(item.startedTime, item.finishedTime),
        _actionText: status === '0' ? '查看进度' : status === '1' ? '查看结果' : '查看详情',
        _cardId: `return-history-${generationId || index}`,
        _isFocused: Boolean(this.focusGenerationId && generationId === this.focusGenerationId),
        _animationDelay: cardAnimationDelay(index),
        _cardClass: [
          this.statusCardClass(status),
          this.focusGenerationId && generationId === this.focusGenerationId ? 'is-focused' : '',
        ],
      };
    },
    statusLabel(status) {
      if (status === '1') return '已完成';
      if (status === '2') return '未完成';
      if (status === '3') return '待处理';
      return '处理中';
    },
    statusHint(status) {
      if (status === '1') return '候选结果已生成，可查看批次详情';
      if (status === '2') return '本次分析未完成，请查看受控备注';
      if (status === '3') return '批次等待后续处理';
      return '后台正在分析比赛与倍率数据';
    },
    statusIcon(status) {
      if (status === '1') return '✓';
      if (status === '2') return '!';
      if (status === '3') return '…';
      return '◌';
    },
    statusClass(status) {
      if (status === '1') return 'is-status-1';
      if (status === '2') return 'is-status-2';
      if (status === '3') return 'is-status-3';
      return 'is-status-0';
    },
    statusCardClass(status) {
      if (status === '1') return 'is-status-1';
      if (status === '2') return 'is-status-2';
      if (status === '3') return 'is-status-3';
      return 'is-status-0';
    },
    formatDateTime(value) {
      const text = normalizeDateTime(value);
      return text === '未记录' ? text : text.slice(0, 16);
    },
    formatDuration(startedTime, finishedTime) {
      const started = parseDateTime(startedTime);
      if (started === null) return '耗时待记录';
      const finished = finishedTime ? parseDateTime(finishedTime) : Date.now();
      if (finished === null || finished < started) return '耗时待记录';
      const seconds = Math.max(1, Math.round((finished - started) / 1000));
      if (seconds < 60) return `耗时 ${seconds} 秒`;
      if (seconds < 3600) return `耗时 ${Math.floor(seconds / 60)} 分 ${seconds % 60} 秒`;
      return `耗时 ${Math.floor(seconds / 3600)} 小时 ${Math.floor((seconds % 3600) / 60)} 分`;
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
    refreshList() {
      this.pendingRestoreTop = null;
      this.$refs.paging && this.$refs.paging.reload();
    },
    selectStatus(value) {
      if (this.statusFilter === value) return;
      this.statusFilter = value;
      this.refreshList();
    },
    selectMode(value) {
      if (this.modeFilter === value) return;
      this.modeFilter = value;
      this.refreshList();
    },
    hideSubmittedNotice() {
      this.submittedNotice = false;
    },
    openBatch(item) {
      const id = Number(item && item.generationId);
      if (!Number.isInteger(id) || id <= 0) return;
      uni.navigateTo({ url: `/pages/dortmund/return/history/detail?generationId=${id}` });
    },
    goAnalysis() {
      uni.navigateTo({ url: '/pages/dortmund/return/analysis/analysis' });
    },
  },
};
</script>

<style lang="less">
@import url('./index.less');
</style>
