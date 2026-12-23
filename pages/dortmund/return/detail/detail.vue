<template>
  <view class="fx67ll-return-detail-page">
    <view class="return-detail-body">
      <view v-if="loading" class="return-detail-loading">
        <view class="return-loading-ring" />
        <text>正在加载组合详情…</text>
      </view>

      <template v-else>
        <view class="return-detail-hero">
          <view class="return-detail-hero-glow" />
          <text class="return-detail-code">{{ detail.combinationCode || '回报组合' }}</text>
          <text class="return-detail-title">{{ detail.combinationTitle || '未命名回报组合' }}</text>
          <view class="return-detail-tags">
            <text class="return-detail-tag" :class="{ 'is-adopted': detail.adoptedFlag === 'Y' }">
              {{ adoptionLabel(detail.adoptedFlag) }}
            </text>
            <text class="return-detail-tag" :class="detailVerificationClass">
              {{ verificationLabel(detail.verificationStatus) }}
            </text>
            <text v-if="detail.aiConfidence !== null && detail.aiConfidence !== undefined"
              class="return-detail-tag is-confidence">✨ 置信 {{ detail.aiConfidence }}%</text>
          </view>
          <button v-if="detail.combinationId" class="return-adoption-toggle"
            :class="{ 'is-adopted': detail.adoptedFlag === 'Y', 'is-locked': adoptionLocked }"
            :disabled="adoptionUpdating" @click.stop="confirmToggleAdoption">
            <uni-icons
              :type="adoptionLocked ? 'locked' : (detail.adoptedFlag === 'Y' ? 'closeempty' : 'checkmarkempty')"
              size="14" :color="detail.adoptedFlag === 'Y' ? '#9a641e' : '#238c55'" />
            <text>{{ adoptionActionLabel }}</text>
          </button>
        </view>

        <view class="return-detail-section return-actual-section" :class="{ 'is-locked': actualLocked }">
          <view class="return-detail-section-title">
            <text class="return-detail-section-icon">💠</text>
            <text>实际执行数据</text>
            <text class="return-actual-state" :class="{ 'is-locked': actualLocked }">{{ actualStateLabel }}</text>
          </view>
          <text class="return-actual-tip">三项均为选填；填写任意两项后自动推算第三项，保存前可继续修正。</text>
          <view class="return-actual-grid">
            <view class="return-actual-field"
              :class="{ 'is-auto': autoCalculatedField === 'actualPrincipal', 'is-focused': actualFocusedField === 'actualPrincipal' }">
              <view class="return-actual-label-row">
                <text class="return-actual-label">实际本金</text>
                <text class="return-actual-hint-label">实际投入</text>
              </view>
              <view class="return-actual-input-wrap">
                <input class="return-actual-input" type="digit" :value="actualForm.actualPrincipal"
                  :disabled="actualLocked || actualSaving" maxlength="18" placeholder="如 100.00"
                  @focus="handleActualFocus('actualPrincipal')" @blur="handleActualBlur"
                  @input="handleActualInput('actualPrincipal', $event)" />
                <text class="return-actual-unit">元</text>
              </view>
            </view>
            <view class="return-actual-field"
              :class="{ 'is-auto': autoCalculatedField === 'actualOdds', 'is-focused': actualFocusedField === 'actualOdds' }">
              <view class="return-actual-label-row">
                <text class="return-actual-label">实际倍率</text>
                <text class="return-actual-hint-label">组合实际倍率</text>
              </view>
              <view class="return-actual-input-wrap">
                <input class="return-actual-input" type="digit" :value="actualForm.actualOdds"
                  :disabled="actualLocked || actualSaving" maxlength="18" placeholder="如 3.250000"
                  @focus="handleActualFocus('actualOdds')" @blur="handleActualBlur"
                  @input="handleActualInput('actualOdds', $event)" />
                <text class="return-actual-unit">倍</text>
              </view>
            </view>
            <view class="return-actual-field"
              :class="{ 'is-auto': autoCalculatedField === 'actualReturn', 'is-focused': actualFocusedField === 'actualReturn' }">
              <view class="return-actual-label-row">
                <text class="return-actual-label">实际回报</text>
                <text class="return-actual-hint-label">实际结算</text>
              </view>
              <view class="return-actual-input-wrap">
                <input class="return-actual-input" type="digit" :value="actualForm.actualReturn"
                  :disabled="actualLocked || actualSaving" maxlength="18" placeholder="如 325.00"
                  @focus="handleActualFocus('actualReturn')" @blur="handleActualBlur"
                  @input="handleActualInput('actualReturn', $event)" />
                <text class="return-actual-unit">元</text>
              </view>
            </view>
          </view>
          <view v-if="actualCalculationTip" class="return-actual-calculation">
            <text class="return-actual-calculation-icon">✨</text>
            <text>{{ actualCalculationTip }}</text>
          </view>
          <view v-if="actualLocked" class="return-actual-lock">
            <text class="return-actual-lock-icon">🔒</text>
            <text>该回报组合已被方案计划引用，实际本金、实际倍率与实际回报不可再修改，与组合图片锁定规则一致。</text>
          </view>
          <button class="return-actual-save" :disabled="actualLocked || actualSaving || !actualDirty"
            @click="saveActualMetrics">
            <uni-icons type="checkmarkempty" size="16" :color="actualLocked ? '#98a79f' : '#ffffff'" />
            <text>{{ actualSaving ? '保存中…' : '保存实际数据' }}</text>
          </button>
          <text class="return-actual-bottom-hint">金额保留两位小数，倍率最多六位小数；全部留空也可保存。</text>
        </view>

        <view class="return-detail-section">
          <view class="return-detail-section-title">
            <text class="return-detail-section-icon">📊</text>
            <text>组合指标</text>
          </view>
          <view class="return-detail-grid">
            <view class="return-detail-metric">
              <text class="return-detail-metric-label">组合场次</text>
              <text class="return-detail-metric-value">{{ detail.matchCount || (detail.matches || []).length || 0 }}
                场</text>
            </view>
            <view class="return-detail-metric">
              <text class="return-detail-metric-label">组合倍率</text>
              <text class="return-detail-metric-value">{{ formatNumber(detail.combinedOdds, 4) }}</text>
            </view>
            <view class="return-detail-metric">
              <text class="return-detail-metric-label">预计回报</text>
              <text class="return-detail-metric-value">{{ formatNumber(detail.estimatedReturn) }}</text>
            </view>
            <view class="return-detail-metric">
              <text class="return-detail-metric-label">偏差金额</text>
              <text class="return-detail-metric-value" :class="detailDeviationClass">
                {{ formatSignedNumber(detail.deviationAmount) }}
              </text>
            </view>
            <view class="return-detail-metric">
              <text class="return-detail-metric-label">核验时间</text>
              <text class="return-detail-metric-value return-detail-metric-time">{{
                normalizeDateTime(detail.verifyTime) }}</text>
            </view>
            <view class="return-detail-metric">
              <text class="return-detail-metric-label">创建时间</text>
              <text class="return-detail-metric-value return-detail-metric-time">{{
                normalizeDateTime(detail.createTime) }}</text>
            </view>
          </view>
          <view v-if="detail.riskNotes" class="return-detail-risk">
            <text class="return-detail-risk-icon">🛡️</text>
            <text class="return-detail-risk-text">{{ detail.riskNotes }}</text>
          </view>
        </view>

        <view class="return-detail-section">
          <view class="return-detail-section-title">
            <text class="return-detail-section-icon">⚽</text>
            <text>组合内比赛</text>
            <text class="return-detail-count">{{ matchRows.length }}</text>
          </view>
          <view v-if="matchRows.length" class="return-match-list">
            <view v-for="(match, index) in matchRows" :key="match._rowKey" class="return-match-card">
              <view class="return-match-head">
                <text class="return-match-index">{{ index + 1 }}</text>
                <view class="return-match-title-wrap">
                  <text class="return-match-summary">
                    {{ match.matchSummary || `${match.homeTeamName || '主队'} vs ${match.awayTeamName || '客队'}` }}
                  </text>
                  <text class="return-match-time">🕒 {{ normalizeDateTime(match.matchTime) }}</text>
                </view>
                <text class="return-selection-pill">{{ selectionTypeLabel(match.selectionType) }}</text>
              </view>
              <view class="return-match-meta">
                <text class="return-match-meta-item">倍率 {{ match.oddsValueSnapshot || '-' }}</text>
                <text class="return-match-meta-item">常规赛果 {{ matchResultLabel(match.matchResult) }}</text>
                <text class="return-match-meta-item">倍率赛果 {{ oddsResultText(match.oddsResult) }}</text>
              </view>
              <view v-if="match.selectionReason" class="return-match-reason">
                <text class="return-match-reason-label">选择依据</text>
                <text class="return-match-reason-text">{{ match.selectionReason }}</text>
              </view>
              <view v-if="match.matchId" class="return-match-actions">
                <button class="return-match-entry-btn" @click.stop="openMatchResult(match)">
                  <uni-icons type="compose" size="15" color="#ffffff" />
                  <text>录入赛果</text>
                </button>
              </view>
            </view>
          </view>
          <view v-else class="return-detail-empty-line">组合内暂无比赛明细</view>
        </view>

        <view class="return-detail-section">
          <view class="return-detail-section-title">
            <text class="return-detail-section-icon">🖼️</text>
            <text>组合图片</text>
            <text class="return-detail-count">{{ images.length }}/{{ maxImages }}</text>
          </view>
          <view v-if="imageViews.length" class="return-image-grid">
            <view v-for="image in imageViews" :key="image.imageId" class="return-image-item"
              :class="{ 'is-deleting': image._deleting }" @click="previewImage(image)">
              <view class="return-image-stage">
                <image class="return-image-thumb" :src="image.url" mode="aspectFill" />
                <view v-if="image._deleting" class="return-image-deleting-mask">
                  <view class="return-image-delete-spinner" />
                  <text>删除中</text>
                </view>
                <button v-if="canManageImages" class="return-image-delete-btn" :class="{ 'is-busy': image._deleting }"
                  :disabled="image._deleteDisabled" @click.stop="confirmDeleteImage(image)">
                  <uni-icons v-if="!image._deleting" type="trash" size="13" color="#ffffff" />
                  <view v-else class="return-image-delete-spinner is-small" />
                </button>
              </view>
              <text class="return-image-name">{{ image.originalName || '组合图片' }}</text>
            </view>
          </view>
          <view v-else class="return-image-empty">
            <text class="return-image-empty-icon">📷</text>
            <text class="return-image-empty-title">还没有组合图片</text>
            <text class="return-image-empty-desc">上传核对截图或凭证，便于后续追溯。</text>
          </view>
          <button v-if="canUpload" class="return-upload-btn" @click="openUploadPage">
            <uni-icons type="camera" size="17" color="#2ecc71" />
            <text>前往上传组合图片</text>
          </button>
          <text v-else-if="detail.adoptedFlag !== 'Y'" class="return-upload-lock">采用该组合后才可上传图片。</text>
        </view>

        <view class="return-detail-bottom-space" />
      </template>
    </view>

    <view class="return-detail-footer">
      <button class="return-footer-btn return-footer-close" @click="goBack">返回</button>
      <button v-if="detail.adoptedFlag === 'Y'" class="return-footer-btn return-footer-verify"
        :disabled="verifying || loading" @click="confirmVerify">
        <uni-icons type="checkmarkempty" size="17" color="#ffffff" />
        <text>{{ verifying ? '核验中…' : '核验赛果' }}</text>
      </button>
    </view>

    <!-- 组合内比赛统一复用移动端赛果弹窗；保存后刷新详情与核验状态 -->
    <match-result-popup ref="resultPopup" @saved="handleMatchResultSaved" />
  </view>
</template>

<script>
import config from '@/config';
import {
  getReturnCombinationInfo,
  removeReturnImage,
  reviewReturnCombination,
  updateReturnCombinationActualMetrics,
  verifyReturnCombination,
} from '@/api/fx67ll/dortmund/return';
import MatchResultPopup from '@/pages/dortmund/component/matchResultPopup/matchResultPopup.vue';
import {
  adoptionLabel,
  formatLocalDateTime,
  formatNumber,
  formatSignedNumber,
  matchResultLabel,
  normalizeDateTime,
  oddsResultLabels,
  selectionTypeLabel,
  verificationClass,
  verificationLabel,
} from '@/pages/dortmund/common/format';

const ACTUAL_FIELDS = Object.freeze([
  { key: 'actualPrincipal', label: '实际本金', positive: true, scale: 2 },
  { key: 'actualOdds', label: '实际倍率', positive: true, scale: 6 },
  { key: 'actualReturn', label: '实际回报', positive: false, scale: 2 },
]);

function normalizeActualValue(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function parseActualNumber(value) {
  const normalized = normalizeActualValue(value);
  if (!normalized) return null;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

function formatActualCalculated(value, scale) {
  return Number.isFinite(value) ? Number(value.toFixed(scale)).toString() : '';
}

export default {
  name: 'ReturnDetailPage',
  components: { MatchResultPopup },
  data() {
    return {
      detail: {},
      combinationId: null,
      loading: false,
      verifying: false,
      adoptionUpdating: false,
      actualForm: {
        actualPrincipal: '',
        actualOdds: '',
        actualReturn: '',
      },
      actualSavedForm: {
        actualPrincipal: '',
        actualOdds: '',
        actualReturn: '',
      },
      actualSaving: false,
      actualFormLoaded: false,
      actualFocusedField: '',
      autoCalculatedField: '',
      actualCalculationTip: '',
      imageDeletingId: null,
      // 与后端 DortmundModuleConfig.Return.MAX_RETURN_IMAGES 保持一致
      maxImages: 3,
    };
  },
  computed: {
    images() {
      return Array.isArray(this.detail.images) ? this.detail.images.filter((image) => image && image.imageId) : [];
    },
    // 小程序模板不支持复杂 :key 表达式，预先为每条组合明细生成稳定行键
    matchRows() {
      const matches = Array.isArray(this.detail.matches) ? this.detail.matches : [];
      return matches.map((match, index) => ({
        ...match,
        _rowKey: match.itemId || match.matchId || `match-${index}`,
      }));
    },
    // 小程序模板不支持在 :src 中调用方法，图片地址在计算属性中统一拼接
    imageViews() {
      return this.images.map((image) => ({
        ...image,
        url: this.resolveImageUrl(image.objectKey),
        _deleting: String(this.imageDeletingId || '') === String(image.imageId),
        _deleteDisabled: Boolean(this.imageDeletingId),
      }));
    },
    canManageImages() {
      return Boolean(this.detail.combinationId && this.detail.adoptedFlag === 'Y');
    },
    canUpload() {
      return Boolean(this.detail.combinationId && this.detail.adoptedFlag === 'Y'
        && this.images.length < this.maxImages);
    },
    // 小程序模板不支持在 :class 中调用方法，详情状态与偏差样式统一预计算
    detailVerificationClass() {
      return this.verificationClass(this.detail.verificationStatus);
    },
    detailDeviationClass() {
      return this.deviationClass(this.detail.deviationAmount);
    },
    actualLocked() {
      return Boolean(this.detail.planLinked);
    },
    adoptionLocked() {
      return Boolean(this.detail.combinationId && this.detail.adoptedFlag === 'Y' && this.detail.planLinked);
    },
    adoptionActionLabel() {
      if (this.adoptionLocked) return '方案引用中，暂不可取消采用';
      if (this.adoptionUpdating) return '正在更新采用状态…';
      return this.detail.adoptedFlag === 'Y' ? '取消采用此组合' : '采用此组合';
    },
    actualStateLabel() {
      return this.actualLocked ? '已锁定' : '可维护';
    },
    actualDirty() {
      return ACTUAL_FIELDS.some((field) => normalizeActualValue(this.actualForm[field.key])
        !== normalizeActualValue(this.actualSavedForm[field.key]));
    },
  },
  onLoad(options) {
    const id = this.normalizeId(options?.combinationId);
    if (!id) {
      uni.showToast({ title: '回报组合主键缺失', icon: 'none' });
      setTimeout(() => uni.navigateBack(), 500);
      return;
    }
    this.combinationId = id;
  },
  onShow() {
    // 从图片上传页返回时重新拉取详情，确保新图片立即出现在当前页面。
    if (this.combinationId) {
      this.refreshDetail(!this.detail.combinationId);
    }
  },
  onPullDownRefresh() {
    this.refreshDetail(false).finally(() => uni.stopPullDownRefresh());
  },
  methods: {
    adoptionLabel,
    verificationLabel,
    verificationClass,
    formatNumber,
    formatSignedNumber,
    matchResultLabel,
    selectionTypeLabel,
    normalizeDateTime,
    oddsResultText(value) {
      const labels = oddsResultLabels(value);
      return labels.length ? labels.join('、') : '未登记';
    },
    buildActualForm(source) {
      const detail = source || {};
      return {
        actualPrincipal: normalizeActualValue(detail.actualPrincipal),
        actualOdds: normalizeActualValue(detail.actualOdds),
        actualReturn: normalizeActualValue(detail.actualReturn),
      };
    },
    syncActualForm(force = false) {
      if (!force && this.actualDirty) {
        return;
      }
      const form = this.buildActualForm(this.detail);
      this.actualForm = { ...form };
      this.actualSavedForm = { ...form };
      this.actualFormLoaded = true;
      if (force) {
        this.autoCalculatedField = '';
        this.actualCalculationTip = '';
      }
    },
    handleActualInput(key, event) {
      if (this.actualLocked || this.actualSaving) return;
      const value = event && event.detail && event.detail.value !== undefined
        ? event.detail.value
        : (event && event.target ? event.target.value : '');
      this.$set(this.actualForm, key, value);
      this.autoCalculatedField = '';
      this.actualCalculationTip = '';
      this.recalculateActualMetrics();
    },
    handleActualFocus(key) {
      this.actualFocusedField = key;
    },
    handleActualBlur() {
      this.actualFocusedField = '';
    },
    // 任意两项有效时推算第三项，公式与 Web 端实际执行数据编辑器保持一致。
    recalculateActualMetrics() {
      const principal = parseActualNumber(this.actualForm.actualPrincipal);
      const odds = parseActualNumber(this.actualForm.actualOdds);
      const actualReturn = parseActualNumber(this.actualForm.actualReturn);
      const filledCount = [principal, odds, actualReturn].filter((item) => item !== null).length;
      if (filledCount !== 2) return;

      if (principal !== null && odds !== null) {
        if (odds <= 0) {
          this.actualCalculationTip = '实际倍率必须大于 0，暂无法推算实际回报。';
          return;
        }
        this.$set(this.actualForm, 'actualReturn', formatActualCalculated(principal * odds, 2));
        this.autoCalculatedField = 'actualReturn';
        this.actualCalculationTip = '已按实际本金 × 实际倍率自动推算实际回报。';
        return;
      }
      if (principal !== null && actualReturn !== null) {
        if (principal <= 0) {
          this.actualCalculationTip = '实际本金必须大于 0，暂无法推算实际倍率。';
          return;
        }
        this.$set(this.actualForm, 'actualOdds', formatActualCalculated(actualReturn / principal, 6));
        this.autoCalculatedField = 'actualOdds';
        this.actualCalculationTip = '已按实际回报 ÷ 实际本金自动推算实际倍率。';
        return;
      }
      if (odds !== null && actualReturn !== null) {
        if (odds <= 0) {
          this.actualCalculationTip = '实际倍率必须大于 0，暂无法推算实际本金。';
          return;
        }
        this.$set(this.actualForm, 'actualPrincipal', formatActualCalculated(actualReturn / odds, 2));
        this.autoCalculatedField = 'actualPrincipal';
        this.actualCalculationTip = '已按实际回报 ÷ 实际倍率自动推算实际本金。';
      }
    },
    validateActualMetrics() {
      for (const field of ACTUAL_FIELDS) {
        const rawValue = normalizeActualValue(this.actualForm[field.key]);
        if (!rawValue) continue;
        if (!/^\d+(?:\.\d+)?$/.test(rawValue)) {
          uni.showToast({ title: `${field.label}必须是非负数字`, icon: 'none' });
          return false;
        }
        const fraction = rawValue.includes('.') ? rawValue.split('.')[1].length : 0;
        if (fraction > field.scale) {
          uni.showToast({ title: `${field.label}最多支持 ${field.scale} 位小数`, icon: 'none' });
          return false;
        }
        const number = Number(rawValue);
        if (!Number.isFinite(number) || number < 0) {
          uni.showToast({ title: `${field.label}必须是非负数字`, icon: 'none' });
          return false;
        }
        if (field.positive && number === 0) {
          uni.showToast({ title: `${field.label}必须大于 0`, icon: 'none' });
          return false;
        }
      }
      return true;
    },
    saveActualMetrics() {
      if (this.actualLocked || this.actualSaving || !this.actualDirty || !this.validateActualMetrics()) {
        return;
      }
      const combinationId = this.normalizeId(this.detail.combinationId || this.combinationId);
      if (!combinationId) {
        uni.showToast({ title: '回报组合主键无效，请刷新后重试', icon: 'none' });
        return;
      }
      const payload = {};
      ACTUAL_FIELDS.forEach((field) => {
        const rawValue = normalizeActualValue(this.actualForm[field.key]);
        payload[field.key] = rawValue ? Number(rawValue) : null;
      });
      this.actualSaving = true;
      updateReturnCombinationActualMetrics(combinationId, payload).then((res) => {
        if (res?.code !== 200) return;
        this.detail = {
          ...this.detail,
          actualPrincipal: payload.actualPrincipal,
          actualOdds: payload.actualOdds,
          actualReturn: payload.actualReturn,
        };
        this.actualSavedForm = { ...this.actualForm };
        this.autoCalculatedField = '';
        this.actualCalculationTip = '实际执行数据已保存。';
        uni.showToast({ title: '实际执行数据已保存', icon: 'success' });
        // 保存接口不承接 APP 图片补全逻辑，重新拉取详情以保持图片与锁定状态一致。
        this.refreshDetail(false);
      }).catch(() => {
        // request.js 已统一提示服务端语义错误，保留当前输入供用户修正后重试。
      }).finally(() => {
        this.actualSaving = false;
      });
    },
    deviationClass(value) {
      const number = Number(value || 0);
      if (number > 0) return 'is-positive';
      if (number < 0) return 'is-negative';
      return 'is-zero';
    },
    normalizeId(value) {
      const id = Number(value);
      return Number.isInteger(id) && id > 0 ? id : null;
    },
    refreshDetail(showLoading = false) {
      const id = this.normalizeId(this.combinationId || this.detail.combinationId);
      if (!id) {
        return Promise.resolve();
      }
      if (showLoading) {
        this.loading = true;
      }
      return getReturnCombinationInfo(id)
        .then((res) => {
          if (res?.code === 200) {
            this.detail = { ...(this.detail || {}), ...(res.data || {}) };
            this.syncActualForm(!this.actualFormLoaded);
          }
        })
        .catch(() => {
          // request.js 已提示错误；保留当前页面已加载内容，避免详情区闪空
        })
        .finally(() => {
          this.loading = false;
        });
    },
    goBack() {
      uni.navigateBack();
    },
    openUploadPage() {
      if (!this.canUpload) return;
      uni.navigateTo({
        url: `/pages/dortmund/return/upload/upload?combinationId=${this.combinationId}`,
      });
    },
    openMatchResult(match) {
      if (!match || !match.matchId) return;
      this.$refs.resultPopup && this.$refs.resultPopup.open(match);
    },
    // 比赛赛果变化会触发关联组合重新核验，刷新详情以获得服务端最新状态
    handleMatchResultSaved() {
      this.refreshDetail(false);
    },
    resolveImageUrl(objectKey) {
      if (!objectKey) return '';
      if (/^(https?:)?\/\//i.test(objectKey) || String(objectKey).startsWith('data:')) {
        return objectKey;
      }
      return config.baseUrl + objectKey;
    },
    previewImage(image) {
      const urls = this.images.map((item) => this.resolveImageUrl(item.objectKey)).filter(Boolean);
      if (!urls.length) return;
      uni.previewImage({ current: this.resolveImageUrl(image.objectKey), urls });
    },
    confirmDeleteImage(image) {
      if (!this.canManageImages || !image || !image.imageId || this.imageDeletingId) return;
      const combinationId = this.normalizeId(this.detail.combinationId || this.combinationId);
      if (!combinationId) {
        uni.showToast({ title: '回报组合主键无效，请刷新后重试', icon: 'none' });
        return;
      }
      const imageName = image.originalName || '组合图片';
      uni.showModal({
        title: '删除组合图片',
        content: `确认永久删除“${imageName}”吗？删除后不可恢复，组合图片数量会同步减少。`,
        confirmText: '删除',
        confirmColor: '#d6534f',
        success: (result) => {
          if (result.confirm) this.doDeleteImage(combinationId, image);
        },
      });
    },
    doDeleteImage(combinationId, image) {
      if (this.imageDeletingId || !image || !image.imageId) return;
      const imageId = image.imageId;
      this.imageDeletingId = imageId;
      removeReturnImage(combinationId, imageId).then((res) => {
        if (res?.code !== 200) return;
        this.detail = {
          ...this.detail,
          images: this.images.filter((item) => String(item.imageId) !== String(imageId)),
        };
        uni.showToast({ title: '组合图片已删除', icon: 'success' });
        return this.refreshDetail(false);
      }).catch(() => {
        // request.js 已统一提示服务端语义错误，保留当前列表供用户重试。
      }).finally(() => {
        this.imageDeletingId = null;
      });
    },
    confirmVerify() {
      if (!this.detail.combinationId || this.verifying) return;
      const content = this.detail.verificationStatus
        ? '该记录已经核验，是否重新核验？'
        : '将按组合内每场比赛已登记的倍率赛果执行核验。';
      uni.showModal({
        title: '赛果核验',
        content,
        confirmColor: '#2ecc71',
        success: (result) => {
          if (result.confirm) {
            this.doVerify();
          }
        },
      });
    },
    // 与 Web 一致：方案引用时禁止取消采用；服务端仍会再次校验所有权与引用关系。
    confirmToggleAdoption() {
      if (!this.detail.combinationId || this.adoptionUpdating) return;
      if (this.adoptionLocked) {
        uni.showToast({ title: '该组合已被方案引用，需先从方案中移除', icon: 'none' });
        return;
      }
      const nextFlag = this.detail.adoptedFlag === 'Y' ? 'N' : 'Y';
      uni.showModal({
        title: nextFlag === 'N' ? '取消采用' : '采用回报组合',
        content: nextFlag === 'N'
          ? '取消采用会释放组合并清空与执行相关的维护状态，是否继续？'
          : '采用后可执行赛果核验、实际数据维护与凭证上传。是否继续？',
        confirmColor: '#2ecc71',
        success: (result) => {
          if (result.confirm) this.doToggleAdoption(nextFlag);
        },
      });
    },
    doToggleAdoption(nextFlag) {
      if (!this.detail.combinationId || this.adoptionUpdating) return;
      const id = this.detail.combinationId;
      this.adoptionUpdating = true;
      reviewReturnCombination(id, nextFlag).then((res) => {
        if (res?.code !== 200) return;
        uni.showToast({ title: nextFlag === 'Y' ? '已采用该组合' : '已取消采用', icon: 'success' });
        return this.refreshDetail(false);
      }).catch(() => {
        // request.js 已统一提示服务端语义错误
      }).finally(() => {
        this.adoptionUpdating = false;
      });
    },
    doVerify() {
      this.verifying = true;
      verifyReturnCombination(this.detail.combinationId)
        .then((res) => {
          if (res?.code === 200) {
            const status = res.data?.verificationStatus || null;
            this.detail.verificationStatus = status;
            this.detail.verifyTime = res.data?.verifyTime || formatLocalDateTime();
            uni.showToast({ title: `核验完成：${verificationLabel(status)}`, icon: 'none' });
          }
        })
        .catch(() => {
          // request.js 已统一提示服务端语义错误
        })
        .finally(() => {
          this.verifying = false;
        });
    },
  },
};
</script>

<style lang="less">
@import url('./detail.less');
</style>
