<template>
  <view class="fx67ll-return-batch-page">
    <view class="return-batch-body">
      <view v-if="loading && !detail.generationId" class="return-batch-loading">
        <view class="return-batch-loading-ring" />
        <text>正在加载批次详情…</text>
      </view>

      <view v-else-if="loadError" class="return-batch-error">
        <view class="return-batch-error-icon">⚠️</view>
        <text class="return-batch-error-title">批次暂时无法加载</text>
        <text class="return-batch-error-desc">{{ loadError }}</text>
        <button class="return-batch-retry" @click="refreshDetail(false)">重新加载</button>
      </view>

      <template v-else>
        <view class="return-batch-hero">
          <view class="return-batch-hero-glow return-batch-hero-glow-one" />
          <view class="return-batch-hero-glow return-batch-hero-glow-two" />
          <text class="return-batch-hero-kicker">ANALYSIS BATCH</text>
          <text class="return-batch-hero-code">{{ detail._batchCode }}</text>
          <view class="return-batch-hero-title-row">
            <text class="return-batch-hero-title">分析批次详情</text>
            <text class="return-batch-hero-mark">{{ detail._statusIcon }}</text>
          </view>
          <text class="return-batch-hero-desc">{{ detail._statusHint }}</text>
          <view class="return-batch-hero-tags">
            <text class="return-batch-hero-tag">{{ detail._modeLabel }}</text>
            <text class="return-batch-hero-tag">自动分析</text>
            <text class="return-batch-hero-tag">{{ detail._createdText }}</text>
          </view>
        </view>

        <view class="return-batch-status-card" :class="detail._statusClass">
          <view class="return-batch-status-icon">
            <text>{{ detail._statusIcon }}</text>
          </view>
          <view class="return-batch-status-copy">
            <text class="return-batch-status-title">{{ detail._statusLabel }}</text>
            <text class="return-batch-status-desc">{{ detail._statusHint }}</text>
          </view>
          <view v-if="detail._status === '0'" class="return-batch-live">
            <view class="return-batch-live-dot" />
            <view class="return-batch-live-dot" />
            <view class="return-batch-live-dot" />
          </view>
        </view>

        <view class="return-batch-section">
          <view class="return-batch-section-head">
            <text class="return-batch-section-icon">📊</text>
            <text class="return-batch-section-title">批次指标</text>
            <text class="return-batch-section-note">只读</text>
          </view>
          <view class="return-batch-metric-grid">
            <view class="return-batch-metric">
              <text class="return-batch-metric-label">基础金额</text>
              <text class="return-batch-metric-value">¥{{ detail._inputAmount }}</text>
            </view>
            <view class="return-batch-metric is-target">
              <text class="return-batch-metric-label">目标金额</text>
              <text class="return-batch-metric-value">¥{{ detail._targetAmount }}</text>
            </view>
            <view class="return-batch-metric is-candidate">
              <text class="return-batch-metric-label">候选结果</text>
              <text class="return-batch-metric-value">{{ detail._generatedCount }} 条</text>
            </view>
            <view class="return-batch-metric is-duration">
              <text class="return-batch-metric-label">处理耗时</text>
              <text class="return-batch-metric-value">{{ detail._durationText }}</text>
            </view>
          </view>
        </view>

        <view class="return-batch-section">
          <view class="return-batch-section-head">
            <text class="return-batch-section-icon">🧾</text>
            <text class="return-batch-section-title">批次信息</text>
          </view>
          <view class="return-batch-info-list">
            <view class="return-batch-info-row">
              <text class="return-batch-info-label">受理时间</text>
              <text class="return-batch-info-value">{{ detail._createdText }}</text>
            </view>
            <view class="return-batch-info-row">
              <text class="return-batch-info-label">开始处理</text>
              <text class="return-batch-info-value">{{ detail._startedText }}</text>
            </view>
            <view class="return-batch-info-row">
              <text class="return-batch-info-label">完成时间</text>
              <text class="return-batch-info-value">{{ detail._finishedText }}</text>
            </view>
            <view class="return-batch-info-row">
              <text class="return-batch-info-label">数据截止</text>
              <text class="return-batch-info-value">{{ detail._dataAsOfText }}</text>
            </view>
          </view>
          <view v-if="detail.generationRemark" class="return-batch-remark">
            <text class="return-batch-remark-label">受控备注</text>
            <text class="return-batch-remark-text">{{ detail.generationRemark }}</text>
          </view>
        </view>

        <view class="return-batch-section">
          <view class="return-batch-section-head">
            <text class="return-batch-section-icon">🎯</text>
            <text class="return-batch-section-title">候选组合</text>
            <text class="return-batch-section-count">{{ combinations.length }} 条</text>
          </view>

          <view v-if="combinations.length" class="return-batch-candidate-list">
            <view v-for="(item, index) in combinations" :key="item._rowKey" class="return-batch-candidate"
              :style="{ animationDelay: item._animationDelay }" @click="openCombination(item)">
              <view class="return-batch-candidate-head">
                <view class="return-batch-candidate-title-wrap">
                  <text class="return-batch-candidate-code">{{ item._code }}</text>
                  <text class="return-batch-candidate-title">{{ item._title }}</text>
                </view>
                <uni-icons type="right" size="15" color="#8ca195" />
              </view>
              <view class="return-batch-candidate-stats">
                <view class="return-batch-candidate-stat">
                  <text class="return-batch-candidate-stat-label">组合倍率</text>
                  <text class="return-batch-candidate-stat-value">{{ item._oddsText }}</text>
                </view>
                <view class="return-batch-candidate-stat">
                  <text class="return-batch-candidate-stat-label">预计回报</text>
                  <text class="return-batch-candidate-stat-value">¥{{ item._returnText }}</text>
                </view>
                <view class="return-batch-candidate-stat">
                  <text class="return-batch-candidate-stat-label">场次</text>
                  <text class="return-batch-candidate-stat-value">{{ item._matchCount }} 场</text>
                </view>
              </view>
              <view class="return-batch-candidate-tags">
                <text class="return-batch-candidate-tag" :class="item._adoptionClass">{{ item._adoptionLabel }}</text>
                <text class="return-batch-candidate-tag" :class="item._verificationClass">{{ item._verificationLabel
                  }}</text>
                <text v-if="item._confidenceText" class="return-batch-candidate-tag is-confidence">{{
                  item._confidenceText }}</text>
              </view>
              <text v-if="item.riskNotes" class="return-batch-candidate-risk">🛡️ {{ item.riskNotes }}</text>
            </view>
          </view>

          <view v-else class="return-batch-empty">
            <view class="return-batch-empty-icon">{{ detail._status === '0' ? '⏳' : '🗂️' }}</view>
            <text class="return-batch-empty-title">{{ emptyTitle }}</text>
            <text class="return-batch-empty-desc">{{ emptyDesc }}</text>
          </view>
        </view>

        <view class="return-batch-bottom-space" />
      </template>
    </view>

    <view class="return-batch-footer">
      <button class="return-batch-footer-btn" @click="goBack">返回批次列表</button>
      <button class="return-batch-footer-btn is-refresh" :disabled="loading" @click="refreshDetail(false)">
        <uni-icons type="refreshempty" size="15" color="#2e9b61" />
        <text>刷新</text>
      </button>
    </view>
  </view>
</template>

<script>
import { getReturnGenerationInfo } from '@/api/fx67ll/dortmund/return';
import {
  adoptionLabel,
  cardAnimationDelay,
  formatNumber,
  normalizeDateTime,
  verificationClass,
  verificationLabel,
} from '@/pages/dortmund/common/format';

function parseDateTime(value) {
  if (!value) return null;
  const normalized = String(value).replace('T', ' ').replace(/-/g, '/');
  const timestamp = new Date(normalized).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

export default {
  name: 'ReturnBatchDetailPage',
  data() {
    return {
      generationId: null,
      detail: {},
      loading: false,
      loadError: '',
      refreshTimer: null,
      pageVisible: true,
    };
  },
  computed: {
    combinations() {
      return Array.isArray(this.detail.combinations) ? this.detail.combinations : [];
    },
    emptyTitle() {
      if (this.detail._status === '0') return '后台正在生成候选结果';
      if (this.detail._status === '2') return '本次分析没有可展示的候选';
      return '本批次暂无候选组合';
    },
    emptyDesc() {
      if (this.detail._status === '0') return '页面会自动刷新处理状态，也可以稍后手动刷新查看。';
      if (this.detail._status === '2') return '请查看批次备注或返回列表重新发起分析。';
      return '批次已完成，但没有候选结果；可返回列表查看其他批次。';
    },
  },
  onLoad(options) {
    const id = Number(options && options.generationId);
    if (!Number.isInteger(id) || id <= 0) {
      this.loadError = '批次主键缺失，请从批次列表重新进入。';
      return;
    }
    this.generationId = id;
  },
  onShow() {
    this.pageVisible = true;
    if (!this.generationId) return;
    this.refreshDetail(Boolean(this.detail.generationId));
  },
  onHide() {
    this.pageVisible = false;
    this.clearRefreshTimer();
  },
  onUnload() {
    this.pageVisible = false;
    this.clearRefreshTimer();
  },
  onPullDownRefresh() {
    this.refreshDetail(false).finally(() => uni.stopPullDownRefresh());
  },
  methods: {
    adoptionLabel,
    verificationLabel,
    verificationClass,
    refreshDetail(silent) {
      if (!this.generationId) return Promise.resolve();
      this.clearRefreshTimer();
      if (!silent) this.loading = true;
      if (!silent || !this.detail.generationId) this.loadError = '';
      return getReturnGenerationInfo(this.generationId).then((res) => {
        if (!res || res.code !== 200 || !res.data) {
          this.loadError = '服务端未返回有效的批次数据。';
          return;
        }
        this.applyDetail(res.data);
      }).catch(() => {
        // request.js 已统一提示服务端校验结果；详情页只补充可重试的空态。
        if (!this.detail.generationId) this.loadError = '请检查网络后重试。';
      }).finally(() => {
        this.loading = false;
        this.scheduleAutoRefresh();
      });
    },
    applyDetail(source) {
      const status = String(source.generationStatus == null ? '0' : source.generationStatus);
      const rawCombinations = Array.isArray(source.combinations) ? source.combinations : [];
      this.detail = {
        ...source,
        _batchCode: source.generationCode || `批次 #${source.generationId || '-'}`,
        _status: status,
        _statusLabel: this.statusLabel(status),
        _statusHint: this.statusHint(status),
        _statusIcon: this.statusIcon(status),
        _statusClass: this.statusClass(status),
        _modeLabel: source.generationMode === 'S' ? '主观分析' : 'AI 分析',
        _inputAmount: formatNumber(source.inputAmount),
        _targetAmount: formatNumber(source.targetAmount),
        _generatedCount: Number(source.generatedCount || rawCombinations.length || 0),
        _createdText: this.formatDateTime(source.createTime),
        _startedText: this.formatDateTime(source.startedTime),
        _finishedText: this.formatDateTime(source.finishedTime),
        _dataAsOfText: this.formatDateTime(source.dataAsOf),
        _durationText: this.formatDuration(source.startedTime, source.finishedTime),
        combinations: rawCombinations.map((item, index) => this.decorateCombination(item, index)),
      };
    },
    decorateCombination(item, index) {
      const combinationId = Number(item.combinationId);
      const status = String(item.verificationStatus || '');
      return {
        ...item,
        _rowKey: combinationId ? `combination-${combinationId}` : `combination-${index}`,
        _code: item.combinationCode || `组合 #${item.combinationId || '-'}`,
        _title: item.combinationTitle || '未命名回报组合',
        _oddsText: formatNumber(item.combinedOdds, 4),
        _returnText: formatNumber(item.estimatedReturn),
        _matchCount: Number(item.matchCount || 0),
        _adoptionLabel: adoptionLabel(item.adoptedFlag),
        _adoptionClass: item.adoptedFlag === 'Y' ? 'is-adopted' : 'is-unadopted',
        _verificationLabel: verificationLabel(status),
        _verificationClass: verificationClass(status),
        _confidenceText: item.aiConfidence === null || item.aiConfidence === undefined
          ? '' : `置信 ${item.aiConfidence}%`,
        _animationDelay: cardAnimationDelay(index),
      };
    },
    statusLabel(status) {
      if (status === '1') return '分析已完成';
      if (status === '2') return '分析未完成';
      if (status === '3') return '等待后续处理';
      return '分析处理中';
    },
    statusHint(status) {
      if (status === '1') return '候选结果已固化，可查看每条组合的业务摘要';
      if (status === '2') return '后台未能完成本次分析，请查看受控备注';
      if (status === '3') return '批次已受理，等待后续处理';
      return '比赛与倍率数据正在后台分析中';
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
    formatDateTime(value) {
      const text = normalizeDateTime(value);
      return text === '未记录' ? text : text.slice(0, 19);
    },
    formatDuration(startedTime, finishedTime) {
      const started = parseDateTime(startedTime);
      if (started === null) return '待记录';
      const finished = finishedTime ? parseDateTime(finishedTime) : Date.now();
      if (finished === null || finished < started) return '待记录';
      const seconds = Math.max(1, Math.round((finished - started) / 1000));
      if (seconds < 60) return `${seconds} 秒`;
      if (seconds < 3600) return `${Math.floor(seconds / 60)} 分 ${seconds % 60} 秒`;
      return `${Math.floor(seconds / 3600)} 小时 ${Math.floor((seconds % 3600) / 60)} 分`;
    },
    scheduleAutoRefresh() {
      this.clearRefreshTimer();
      if (!this.pageVisible || !this.generationId || this.detail._status !== '0') return;
      this.refreshTimer = setTimeout(() => {
        this.refreshDetail(true);
      }, 6000);
    },
    clearRefreshTimer() {
      if (this.refreshTimer) {
        clearTimeout(this.refreshTimer);
        this.refreshTimer = null;
      }
    },
    openCombination(item) {
      const combinationId = Number(item && item.combinationId);
      if (!Number.isInteger(combinationId) || combinationId <= 0) {
        uni.showToast({ title: '组合主键缺失，暂时无法打开详情', icon: 'none' });
        return;
      }
      uni.navigateTo({ url: `/pages/dortmund/return/detail/detail?combinationId=${combinationId}` });
    },
    goBack() {
      uni.navigateBack();
    },
  },
};
</script>

<style lang="less">
@import url('./detail.less');
</style>
