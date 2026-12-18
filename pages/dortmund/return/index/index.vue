<template>
  <view class="fx67ll-return-box">
    <z-paging-mini ref="paging" :paging-style="pagingStyle" back-to-top-bottom="40rpx" :auto-show-back-to-top="true"
      :refresher-threshold="58" :refresher-complete-delay="360" :refresher-complete-duration="520"
      refresher-background="#f2faf5" @scrollTopChange="handleScrollTopChange" v-model="returnList"
      @query="queryReturnList">
      <template v-slot:refresher="{ refresherStatus }">
        <refreshIndicator :status="refresherStatus" />
      </template>
      <!-- 顶部固定区：标题卡内按需展开更多操作与数据筛选，减少常驻空间占用 -->
      <template v-slot:top>
        <view class="dortmund-entry-top">
          <view class="dortmund-entry-hero">
            <view class="dortmund-entry-hero-glow dortmund-entry-hero-glow-one" />
            <view class="dortmund-entry-hero-glow dortmund-entry-hero-glow-two" />
            <view class="dortmund-entry-hero-main">
              <view class="dortmund-entry-hero-content">
                <text class="dortmund-entry-hero-kicker">FODCS FREEDOM</text>
                <view class="dortmund-entry-hero-title">
                  <text class="dortmund-entry-hero-emoji">🎯</text>
                  <text>回报组合记录</text>
                </view>
                <text class="dortmund-entry-hero-desc">核验赛果、补传凭证，随时掌握组合状态</text>
              </view>
              <view class="dortmund-entry-hero-mark">
                <uni-icons type="wallet" color="#ffffff" size="34" />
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
                <text class="dortmund-entry-hero-total-label">条记录</text>
              </view>
            </view>
          </view>

          <view class="dortmund-entry-collapse dortmund-entry-collapse-actions"
            :class="{ 'is-open': actionsOpen }">
            <view class="dortmund-entry-actions">
              <view class="dortmund-entry-action is-primary" @click.stop="openAnalysisPage">
                <view class="dortmund-entry-action-icon">
                  <uni-icons type="fire" size="20" color="#208a55" />
                </view>
                <view class="dortmund-entry-action-copy">
                  <text class="dortmund-entry-action-title">发起分析</text>
                  <text class="dortmund-entry-action-desc">选择比赛生成候选</text>
                </view>
                <view class="dortmund-entry-action-arrow">
                  <uni-icons type="right" size="13" color="#208a55" />
                </view>
              </view>
              <view class="dortmund-entry-action is-surface" @click.stop="openBatchHistory">
                <view class="dortmund-entry-action-icon">
                  <uni-icons type="list" size="20" color="#248c57" />
                </view>
                <view class="dortmund-entry-action-copy">
                  <text class="dortmund-entry-action-title">历史批次</text>
                  <text class="dortmund-entry-action-desc">查看进度与结果</text>
                </view>
                <view class="dortmund-entry-action-arrow">
                  <uni-icons type="right" size="13" color="#248c57" />
                </view>
              </view>
            </view>
          </view>

          <view class="dortmund-entry-collapse dortmund-entry-collapse-filter dortmund-entry-collapse-filter-return"
            :class="{ 'is-open': filterOpen }">
            <view class="dortmund-entry-filter-card">
              <view class="dortmund-entry-search-row">
                <view class="dortmund-entry-search-input">
                  <uni-easyinput v-model="filters.keyword" prefixIcon="search" placeholder="搜索组合标题" :inputBorder="false"
                    confirmType="search" @confirm="reloadList" @clear="reloadList" />
                </view>
              </view>

              <scroll-view scroll-x class="dortmund-entry-chip-scroll" :show-scrollbar="false">
                <view class="dortmund-entry-chip-row">
                  <view v-for="option in verificationOptions" :key="option.text" class="dortmund-entry-chip"
                    :class="['dortmund-entry-chip', filters.verificationStatus === option.value ? 'is-active' : '', option.className]"
                    @click="selectVerification(option.value)">
                    <text>{{ option.text }}</text>
                  </view>
                </view>
              </scroll-view>

              <view class="dortmund-entry-advanced">
                <view class="dortmund-entry-advanced-title">采用状态</view>
                <view class="dortmund-entry-option-row">
                  <view v-for="option in adoptionOptions" :key="option.value" class="dortmund-entry-advanced-chip"
                    :class="{ 'is-active': filters.adoptedFlag === option.value }" @click="selectAdoption(option.value)">
                    <text>{{ option.text }}</text>
                  </view>
                </view>
                <view class="dortmund-entry-advanced-title dortmund-entry-advanced-title-spaced">图片凭证</view>
                <view class="dortmund-entry-option-row">
                  <view v-for="option in imageOptions" :key="option.value" class="dortmund-entry-advanced-chip"
                    :class="{ 'is-active': filters.imageUploaded === option.value }"
                    @click="selectImageUploaded(option.value)">
                    <text>{{ option.text }}</text>
                  </view>
                </view>
                <view class="dortmund-entry-advanced-footer">
                  <text class="dortmund-entry-advanced-tip">默认展示已采用且未核验的组合；核验和图片操作仅对已采用记录开放。</text>
                  <button class="dortmund-entry-reset-btn" @click="resetFilters">重置</button>
                </view>
              </view>
            </view>
          </view>
        </view>
      </template>

      <!-- 卡片列表：仅右下角“查看”进入详情，避免整卡点击误触；左滑保留核验和图片操作 -->
      <uni-swipe-action>
        <view v-for="item in returnList" :key="item.combinationId" class="dortmund-entry-card-wrap"
          :style="{ animationDelay: item._animationDelay }">
          <uni-swipe-action-item :right-options="item._actionOptions" @click="(e) => handleActionClick(e, item)">
            <view class="return-card">
              <view class="return-card-head">
                <view class="return-card-title-wrap">
                  <text class="return-card-kicker">{{ item.combinationCode || 'AI 回报组合' }}</text>
                  <text class="return-card-title">{{ item.combinationTitle || '未命名回报组合' }}</text>
                </view>
                <view class="return-card-tags">
                  <text class="return-tag return-tag-adopt" :class="{ 'is-adopted': item.adoptedFlag === 'Y' }">
                    {{ item._adoptionStatusText }}
                  </text>
                  <text class="return-tag" :class="item._verificationClass">
                    {{ item._verificationText }}
                  </text>
                </view>
              </view>

              <view class="return-card-meta">
                <view class="return-meta-pill return-meta-image" :class="{ 'has-image': item._hasImage }">
                  <text>{{ item._imageText }}</text>
                </view>
                <view class="return-meta-pill"><text>{{ item._matchCountText }}</text></view>
                <view class="return-meta-pill"><text>{{ item._combinedOddsText }}</text></view>
                <view v-if="item._hasConfidence" class="return-meta-pill">
                  <text>{{ item._confidenceText }}</text>
                </view>
              </view>

              <view class="return-stat-grid">
                <view class="return-stat-item">
                  <text class="return-stat-label">预计回报</text>
                  <text class="return-stat-value">{{ item._estimatedReturnText }}</text>
                </view>
                <view class="return-stat-item">
                  <text class="return-stat-label">偏差金额</text>
                  <text class="return-stat-value" :class="item._deviationClass">{{ item._deviationText }}</text>
                </view>
                <view class="return-stat-item">
                  <text class="return-stat-label">核验时间</text>
                  <text class="return-stat-value return-stat-time">{{ item._verifyTimeText }}</text>
                </view>
              </view>

              <view v-if="item.riskNotes" class="return-risk-note">
                <text class="return-risk-icon">🛡️</text>
                <text class="return-risk-text">{{ item.riskNotes }}</text>
              </view>

              <view class="return-card-footer">
                <text class="return-card-time">🕒 {{ item._createdTimeText }}</text>
                <view class="return-card-footer-actions">
                  <view class="return-card-adopt"
                    :class="{ 'is-adopted': item.adoptedFlag === 'Y', 'is-locked': item._adoptionLocked }"
                    @click.stop="confirmToggleAdoption(item)">
                    <uni-icons :type="item._adoptionIconType" size="12" :color="item._adoptionIconColor" />
                    <text>{{ item._adoptionLabel }}</text>
                  </view>
                  <view class="return-card-view" @click.stop="openDetailPage(item)">
                    <text>查看</text>
                    <uni-icons type="right" size="12" color="#2ecc71" />
                  </view>
                </view>
              </view>
            </view>
          </uni-swipe-action-item>
        </view>
      </uni-swipe-action>

      <view slot="empty" class="dortmund-entry-empty">
        <view class="dortmund-entry-empty-icon">🧺</view>
        <text class="dortmund-entry-empty-title">暂无回报组合记录</text>
        <text class="dortmund-entry-empty-desc">可以尝试清空筛选条件，或重新下拉刷新。</text>
      </view>
    </z-paging-mini>

  </view>
</template>

<script>
import { getReturnCombinationList, reviewReturnCombination, verifyReturnCombination } from '@/api/fx67ll/dortmund/return';
import {
  adoptionLabel,
  cardAnimationDelay,
  formatLocalDateTime,
  formatNumber,
  formatSignedNumber,
  normalizeDateTime,
  verificationClass,
  verificationLabel,
} from '@/pages/dortmund/common/format';
import RefreshIndicator from '@/pages/dortmund/component/refreshIndicator/refreshIndicator.vue';

export default {
  components: { RefreshIndicator },
  data() {
    return {
      returnList: [],
      total: 0,
      listReady: false,
      currentScrollTop: 0,
      pendingRestoreTop: null,
      filterOpen: false,
      actionsOpen: false,
      filters: {
        keyword: '',
        verificationStatus: 'U',
        adoptedFlag: 'Y',
        imageUploaded: 'ALL',
      },
      verificationOptions: [
        { text: '全部状态', value: 'ALL', className: 'is-neutral' },
        { text: '未核验', value: 'U', className: 'is-pending' },
        { text: '已达成', value: 'Y', className: 'is-success' },
        { text: '未达成', value: 'N', className: 'is-failed' },
      ],
      adoptionOptions: [
        { text: '已采用', value: 'Y' },
        { text: '未采用', value: 'N' },
        { text: '全部采用状态', value: 'ALL' },
      ],
      imageOptions: [
        { text: '全部图片状态', value: 'ALL' },
        { text: '已上传图片', value: 'Y' },
        { text: '未上传图片', value: 'N' },
      ],
      // 详情仅由卡片右下角“查看”进入；未采用组合没有核验或上传动作
      baseActionOptions: [],
      adoptedActionOptions: [
        { text: '核验', style: { backgroundColor: '#2ecc71' } },
        { text: '上传', style: { backgroundColor: '#e6a23c' } },
      ],
      verifyingId: null,
      adoptionUpdatingId: null,
    };
  },
  computed: {
    hasActiveFilters() {
      return Boolean(
        String(this.filters.keyword || '').trim()
        || this.filters.verificationStatus !== 'U'
        || this.filters.adoptedFlag !== 'Y'
        || this.filters.imageUploaded !== 'ALL',
      );
    },
    // H5 宽屏卡片中导航栏和顶部安全区均为 fixed；通过组件内联样式覆盖 z-paging 默认的 windowTop，
    // 让列表从真实内容区开始，避免顶部 Hero 被模拟导航栏遮挡。其他平台保持组件默认定位。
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
    // 从详情或上传页返回时保留当前阅读位置，刷新数据和滚动位置都由 z-paging 接管。
    if (this.listReady) {
      this.refreshKeepingPosition();
    }
  },
  methods: {
    adoptionLabel,
    verificationLabel,
    verificationClass,
    formatNumber,
    formatSignedNumber,
    normalizeDateTime,
    cardAnimationDelay,
    // 查询列表；分页结果交给 z-paging 计算是否还能继续上拉
    queryReturnList(pageNum, pageSize) {
      const query = {
        pageNum,
        pageSize,
        keyword: this.filters.keyword.trim(),
      };
      // ALL 是仅前端使用的哨兵；不能把空串或 null 序列化成字面过滤值。
      if (this.filters.adoptedFlag !== 'ALL') {
        query.adoptedFlag = this.filters.adoptedFlag;
      }
      if (this.filters.verificationStatus !== 'ALL') {
        query.verificationStatus = this.filters.verificationStatus;
      }
      // 图片凭证筛选只传后端约定的 Y/N；ALL 表示不限制，不向接口传占位值。
      if (this.filters.imageUploaded !== 'ALL') {
        query.hasUploadedImage = this.filters.imageUploaded;
      }
      getReturnCombinationList(query)
        .then((res) => {
          if (res?.code === 200) {
            this.total = Number(res.total || 0);
            // 小程序模板不支持在 :class/:style 中调用方法，列表展示字段在入列前统一预计算
            const rows = (res.rows || []).map((item, index) => ({
              ...item,
              ...this.decorateReturn(item),
              _animationDelay: cardAnimationDelay(index),
            }));
            this.$refs.paging.completeByTotal(rows, this.total);
            this.listReady = true;
            this.restoreScrollAfterQuery();
          } else {
            this.pendingRestoreTop = null;
            this.$refs.paging.complete(false);
          }
        })
        .catch(() => {
          this.pendingRestoreTop = null;
          this.$refs.paging.complete(false);
        });
    },
    decorateReturn(item) {
      const imageCount = Number(item.imageCount || 0);
      const hasImage = imageCount > 0;
      const deviation = Number(item.deviationAmount || 0);
      const safeDeviation = Number.isFinite(deviation) ? deviation : 0;
      const deviationClass = safeDeviation > 0 ? 'is-positive'
        : safeDeviation < 0 ? 'is-negative' : 'is-zero';
      const deviationText = safeDeviation > 0
        ? `↑ ${formatSignedNumber(safeDeviation)}`
        : safeDeviation < 0 ? `↓ ${formatSignedNumber(safeDeviation)}` : '0';
      const hasConfidence = item.aiConfidence !== null
        && item.aiConfidence !== undefined
        && item.aiConfidence !== '';
      const adopted = item.adoptedFlag === 'Y';
      const adoptionLocked = adopted && Boolean(item.planLinked);
      return {
        _verificationClass: verificationClass(item.verificationStatus),
        _verificationText: verificationLabel(item.verificationStatus),
        _adoptionStatusText: adoptionLabel(item.adoptedFlag),
        _imageCount: imageCount,
        _imageText: hasImage ? `📷 ${imageCount} 张` : '暂无图片',
        _hasImage: hasImage,
        _matchCountText: `⚽ ${Number(item.matchCount || 0)} 场`,
        _combinedOddsText: `🧮 ${formatNumber(item.combinedOdds, 4)}`,
        _hasConfidence: hasConfidence,
        _confidenceText: hasConfidence ? `✨ 置信 ${item.aiConfidence}%` : '',
        _estimatedReturnText: formatNumber(item.estimatedReturn),
        _deviationClass: deviationClass,
        _deviationText: deviationText,
        _verifyTimeText: this.formatCompactTime(item.verifyTime),
        _createdTimeText: normalizeDateTime(item.createTime),
        _actionOptions: adopted ? this.adoptedActionOptions : this.baseActionOptions,
        _adoptionLocked: adoptionLocked,
        _adoptionLabel: adopted ? (item.planLinked ? '方案引用' : '取消采用') : '采用',
        _adoptionIconType: adoptionLocked ? 'locked' : (adopted ? 'closeempty' : 'checkmarkempty'),
        _adoptionIconColor: adoptionLocked ? '#a4ada8' : (adopted ? '#a76820' : '#2e9b61'),
      };
    },
    handleScrollTopChange(value) {
      this.currentScrollTop = Number(value) || 0;
    },
    // 操作后刷新当前已加载区间，不重置页码；查询结束后再把滚动位置还原。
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
    selectVerification(value) {
      this.filters.verificationStatus = value;
      this.reloadList();
    },
    selectAdoption(value) {
      this.filters.adoptedFlag = value;
      this.reloadList();
    },
    selectImageUploaded(value) {
      this.filters.imageUploaded = value;
      this.reloadList();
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
      this.filters = {
        keyword: '',
        verificationStatus: 'U',
        adoptedFlag: 'Y',
        imageUploaded: 'ALL',
      };
      this.filterOpen = false;
      this.actionsOpen = false;
      this.reloadList();
    },
    formatCompactTime(value) {
      if (!value) return '未核验';
      return String(value).replace('T', ' ').slice(5, 16);
    },
    deviationClass(value) {
      const number = Number(value || 0);
      if (number > 0) return 'is-positive';
      if (number < 0) return 'is-negative';
      return 'is-zero';
    },
    handleActionClick(event, item) {
      if (event?.position && event.position !== 'right') return;
      if (event?.index === 0) {
        this.confirmVerify(item);
      } else if (event?.index === 1) {
        this.openUploadPage(item);
      }
    },
    openAnalysisPage() {
      uni.navigateTo({ url: '/pages/dortmund/return/analysis/analysis' });
    },
    openBatchHistory() {
      uni.navigateTo({ url: '/pages/dortmund/return/history/index' });
    },
    openDetailPage(item) {
      if (!item?.combinationId) return;
      uni.navigateTo({
        url: `/pages/dortmund/return/detail/detail?combinationId=${item.combinationId}`,
      });
    },
    openUploadPage(item) {
      if (!item?.combinationId) return;
      if (item.adoptedFlag !== 'Y') {
        uni.showToast({ title: '仅已采用的回报组合可以上传图片', icon: 'none' });
        return;
      }
      uni.navigateTo({
        url: `/pages/dortmund/return/upload/upload?combinationId=${item.combinationId}`,
      });
    },
    // 采用状态与 Web 使用同一服务端校验：方案已引用时禁止取消采用。
    confirmToggleAdoption(item) {
      if (!item || !item.combinationId || this.adoptionUpdatingId) return;
      if (item._adoptionLocked) {
        uni.showToast({ title: '该组合已被方案引用，需先从方案中移除', icon: 'none' });
        return;
      }
      const nextFlag = item.adoptedFlag === 'Y' ? 'N' : 'Y';
      const content = nextFlag === 'N'
        ? '取消采用会释放组合并清空与执行相关的维护状态，是否继续？'
        : '采用后可执行赛果核验、实际数据维护与凭证上传。是否继续？';
      uni.showModal({
        title: nextFlag === 'N' ? '取消采用' : '采用回报组合',
        content,
        confirmColor: '#2ecc71',
        success: (result) => {
          if (result.confirm) this.doToggleAdoption(item, nextFlag);
        },
      });
    },
    doToggleAdoption(item, nextFlag) {
      if (!item?.combinationId || this.adoptionUpdatingId) return;
      this.adoptionUpdatingId = item.combinationId;
      reviewReturnCombination(item.combinationId, nextFlag).then((res) => {
        if (res?.code !== 200) return;
        uni.showToast({ title: nextFlag === 'Y' ? '已采用该组合' : '已取消采用', icon: 'success' });
        this.refreshKeepingPosition();
      }).catch(() => {
        // request.js 已统一提示服务端语义错误
      }).finally(() => {
        this.adoptionUpdatingId = null;
      });
    },
    confirmVerify(item) {
      if (!item || item.adoptedFlag !== 'Y') {
        uni.showToast({ title: '仅已采用的回报组合可以执行核验', icon: 'none' });
        return;
      }
      const content = item.verificationStatus
        ? '该记录已经核验，是否重新核验？'
        : '将按组合内每场比赛已登记的倍率赛果执行核验。';
      uni.showModal({
        title: '赛果核验',
        content,
        confirmColor: '#2ecc71',
        success: (result) => {
          if (result.confirm) {
            this.doVerify(item.combinationId);
          }
        },
      });
    },
    doVerify(combinationId) {
      if (!combinationId || this.verifyingId) return;
      this.verifyingId = combinationId;
      verifyReturnCombination(combinationId)
        .then((res) => {
          if (res?.code === 200) {
            const status = res.data?.verificationStatus || null;
            this.updateVerificationStatus(combinationId, status);
            uni.showToast({ title: `核验完成：${verificationLabel(status)}`, icon: 'none' });
            this.refreshKeepingPosition();
          }
        })
        .catch(() => {
          // request.js 已统一提示服务端语义错误
        })
        .finally(() => {
          this.verifyingId = null;
        });
    },
    updateVerificationStatus(combinationId, status) {
      const target = this.returnList.find((item) => String(item.combinationId) === String(combinationId));
      if (target) {
        target.verificationStatus = status;
        target.verifyTime = formatLocalDateTime();
        Object.assign(target, this.decorateReturn(target));
      }
    },
  },
};
</script>

<style lang="less">
@import url('./index.less');
</style>
