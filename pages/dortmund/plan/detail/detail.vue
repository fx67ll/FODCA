<template>
  <view class="fx67ll-plan-detail-page">
    <view class="plan-detail-body">
      <view v-if="loading" class="plan-detail-loading">
        <view class="plan-loading-ring" />
        <text>正在加载方案详情…</text>
      </view>

      <template v-else>
        <view class="plan-detail-hero">
          <view class="plan-detail-hero-glow" />
          <text class="plan-detail-code">方案 #{{ detail.planId || planId }}</text>
          <text class="plan-detail-title">{{ planTitle }}</text>
          <view class="plan-detail-tags">
            <text class="plan-detail-tag" :class="planVerificationClass">{{ planVerificationText }}</text>
            <text class="plan-detail-tag is-neutral">⚽ {{ matchRows.length }} 场</text>
            <text class="plan-detail-tag is-neutral">🎯 {{ totalCombinationCount }} 个组合</text>
          </view>
        </view>

        <view class="plan-detail-section">
          <view class="plan-detail-section-title">
            <text class="plan-detail-section-icon">📊</text>
            <text>方案口径</text>
          </view>
          <view class="plan-metric-groups">
            <view class="plan-metric-group is-expected">
              <view class="plan-metric-group-head">
                <text>预计口径</text>
                <text class="plan-metric-group-note">目标与修正值</text>
              </view>
              <view class="plan-metric-grid">
                <view v-for="item in expectedMetrics" :key="item.label" class="plan-metric-item">
                  <text class="plan-metric-label">{{ item.label }}</text>
                  <text class="plan-metric-value">{{ item.value }}</text>
                </view>
              </view>
            </view>
            <view class="plan-metric-group is-actual">
              <view class="plan-metric-group-head">
                <text>实际口径</text>
                <text class="plan-metric-group-note">结算登记值</text>
              </view>
              <view class="plan-metric-grid">
                <view v-for="item in actualMetrics" :key="item.label" class="plan-metric-item">
                  <text class="plan-metric-label">{{ item.label }}</text>
                  <text class="plan-metric-value">{{ item.value }}</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <view class="plan-detail-section is-stats">
          <view class="plan-stats-title-row">
            <view class="plan-detail-section-title is-inline">
              <text class="plan-detail-section-icon">📈</text>
              <text>倍率选择统计</text>
            </view>
            <view class="plan-stats-summary">
              <view class="plan-stats-summary-item is-selection">
                <text class="plan-stats-summary-value">{{ oddsStatisticsSelectionCount }}</text>
                <text class="plan-stats-summary-label">条选择</text>
              </view>
              <view class="plan-stats-summary-item is-match">
                <text class="plan-stats-summary-value">{{ oddsStatisticsMatchCount }}</text>
                <text class="plan-stats-summary-label">场覆盖</text>
              </view>
              <view class="plan-stats-summary-item is-combination">
                <text class="plan-stats-summary-value">{{ oddsStatisticsCombinationCount }}</text>
                <text class="plan-stats-summary-label">个组合</text>
              </view>
            </view>
          </view>
          <text class="plan-stats-subtitle">同一比赛与相同倍率赛果合并为一张卡片，集中展示选择类型、倍率快照与来源组合</text>

          <view v-if="oddsStatisticsGroups.length" class="plan-stats-grid">
            <view v-for="(group, groupIndex) in oddsStatisticsGroups" :key="group.key" class="plan-stats-card"
              :style="{ animationDelay: `${Math.min(groupIndex, 8) * 45}ms` }">
              <view class="plan-stats-card-head">
                <text class="plan-stats-time">🕒 {{ normalizeDateTime(group.matchTime) }}</text>
                <text class="plan-stats-item-count">{{ group.selections.length }} 项</text>
              </view>
              <view class="plan-stats-match">
                <text class="plan-stats-team is-home">{{ group.homeTeamName || '主队' }}</text>
                <text class="plan-stats-versus">VS</text>
                <text class="plan-stats-team is-away">{{ group.awayTeamName || '客队' }}</text>
              </view>
              <text v-if="!group.homeTeamName && !group.awayTeamName" class="plan-stats-match-code">
                {{ group.matchCode || `比赛 ${group.matchId || '-'}` }}
              </text>
              <view class="plan-stats-selections">
                <view v-for="selection in group.selections" :key="selection.key" class="plan-stats-selection"
                  :class="selection._selectionClass" @click="showOddsSelectionDetail(selection)">
                  <text class="plan-stats-selection-label">{{ selectionLabel(selection.selectionType) }}</text>
                  <text class="plan-stats-selection-value">{{ selection.oddsValues.length
                    ? formatNumber(selection.oddsValues[0], 4) : '—' }}</text>
                  <text v-if="selection.oddsValues.length > 1" class="plan-stats-selection-more">
                    +{{ selection.oddsValues.length - 1 }}
                  </text>
                </view>
              </view>
              <view v-if="group.combinations.length" class="plan-stats-sources">
                <text class="plan-stats-sources-label">来源组合</text>
                <text v-for="combination in group.combinations" :key="combination.key" class="plan-stats-source">
                  {{ combination.title }}
                </text>
              </view>
            </view>
          </view>
          <view v-else class="plan-stats-empty">
            <text class="plan-stats-empty-icon">📉</text>
            <text>暂无已选择的倍率赛果记录</text>
          </view>
        </view>

        <view class="plan-detail-section">
          <view class="plan-detail-section-title">
            <text class="plan-detail-section-icon">📝</text>
            <text>方案正文</text>
          </view>
          <text class="plan-content-text">{{ detail.planContent || '暂无方案正文' }}</text>
          <view v-if="detail.planRemark" class="plan-remark-box">
            <text class="plan-remark-label">其他说明</text>
            <text class="plan-remark-text">{{ detail.planRemark }}</text>
          </view>
        </view>

        <view class="plan-detail-section">
          <view class="plan-detail-section-title">
            <text class="plan-detail-section-icon">⚽</text>
            <text>关联比赛</text>
            <text class="plan-detail-count">{{ matchRows.length }}</text>
          </view>
          <view v-if="matchRows.length" class="plan-linked-list">
            <view v-for="match in matchRows" :key="match._rowKey" class="plan-linked-card">
              <view class="plan-linked-head">
                <view class="plan-linked-title-wrap">
                  <text class="plan-linked-title">{{ match._matchup }}</text>
                  <text class="plan-linked-sub">🕒 {{ normalizeDateTime(match.matchTime) }}</text>
                </view>
                <text class="plan-status-tag" :class="match._resultClass">{{ match._resultText }}</text>
              </view>
              <view class="plan-linked-meta">
                <text class="plan-linked-meta-item">⚽ 常规赛果 {{ match._matchResultText }}</text>
                <text class="plan-linked-meta-item">🎚️ 倍率赛果 {{ match._oddsResultText }}</text>
                <text class="plan-linked-meta-item">🏟️ {{ match.matchVenue || '场地待定' }}</text>
              </view>
              <view class="plan-linked-actions">
                <button class="plan-action-btn is-ghost" @click="openMatchDetail(match)">查看</button>
                <button class="plan-action-btn is-primary" @click="openMatchResult(match)">
                  <uni-icons type="compose" size="14" color="#ffffff" />
                  <text>录入赛果</text>
                </button>
              </view>
            </view>
          </view>
          <view v-else class="plan-detail-empty-line">方案暂未关联比赛</view>
        </view>

        <view class="plan-detail-section">
          <view class="plan-detail-section-title">
            <text class="plan-detail-section-icon">🎯</text>
            <text>关联回报组合</text>
            <text class="plan-detail-count">{{ combinationRows.length }}</text>
          </view>
          <view v-if="combinationRows.length" class="plan-linked-list">
            <view v-for="combination in combinationRows" :key="combination._rowKey"
              class="plan-linked-card is-combination">
              <view class="plan-linked-head">
                <view class="plan-linked-title-wrap">
                  <text class="plan-linked-code">{{ combination.combinationCode || '回报组合' }}</text>
                  <text class="plan-linked-title">{{ combination.combinationTitle || '未命名回报组合' }}</text>
                </view>
                <text class="plan-status-tag" :class="combination._verificationClass">
                  {{ combination._verificationText }}
                </text>
              </view>
              <view class="plan-combination-stats">
                <view class="plan-combination-stat">
                  <text class="plan-combination-stat-label">场次</text>
                  <text class="plan-combination-stat-value">{{ combination.matchCount || 0 }}</text>
                </view>
                <view class="plan-combination-stat">
                  <text class="plan-combination-stat-label">预计回报</text>
                  <text class="plan-combination-stat-value">{{ formatNumber(combination.estimatedReturn) }}</text>
                </view>
                <view class="plan-combination-stat">
                  <text class="plan-combination-stat-label">偏差金额</text>
                  <text class="plan-combination-stat-value" :class="combination._deviationClass">
                    {{ formatSignedNumber(combination.deviationAmount) }}
                  </text>
                </view>
              </view>
              <view v-if="combination._loadFailed" class="plan-combination-error">组合详情暂时无法读取，可点击“查看”重试。</view>
              <view class="plan-linked-actions is-three">
                <button class="plan-action-btn is-ghost" @click="openCombinationDetail(combination)">查看</button>
                <button class="plan-action-btn is-verify" :disabled="combination._verifyDisabled"
                  @click="confirmVerify(combination)">
                  <uni-icons type="checkmarkempty" size="14" color="#ffffff" />
                  <text>{{ verifyingId === combination.combinationId ? '核验中' : '核验' }}</text>
                </button>
                <button class="plan-action-btn is-upload" :disabled="combination._uploadDisabled"
                  @click="openUploadPage(combination)">
                  <uni-icons type="camera" size="14" color="#ffffff" />
                  <text>上传</text>
                </button>
              </view>
            </view>
          </view>
          <view v-else class="plan-detail-empty-line">方案暂未关联回报组合</view>
        </view>

        <view class="plan-detail-section">
          <view class="plan-detail-section-title">
            <text class="plan-detail-section-icon">✨</text>
            <text>手动补充回报组合</text>
            <text class="plan-detail-count">{{ manualCombinationRows.length }}</text>
          </view>
          <view v-if="manualCombinationRows.length" class="plan-linked-list">
            <view v-for="(combination, index) in manualCombinationRows" :key="combination._rowKey"
              class="plan-linked-card is-manual" :style="combination._animationStyle">
              <view class="plan-linked-head">
                <view class="plan-linked-title-wrap">
                  <text class="plan-manual-badge">手动补充 · {{ combination.combinationCode || '方案组合' }}</text>
                  <text class="plan-linked-title">{{ combination.combinationTitle || '未命名手动补充组合' }}</text>
                </view>
                <text class="plan-status-tag is-success">已采用</text>
              </view>
              <view class="plan-combination-stats is-four">
                <view class="plan-combination-stat">
                  <text class="plan-combination-stat-label">组合倍率</text>
                  <text class="plan-combination-stat-value">{{ formatNumber(combination.combinedOdds, 4) }}</text>
                </view>
                <view class="plan-combination-stat">
                  <text class="plan-combination-stat-label">场次</text>
                  <text class="plan-combination-stat-value">{{ combination._matchCount }}</text>
                </view>
                <view class="plan-combination-stat">
                  <text class="plan-combination-stat-label">预计回报</text>
                  <text class="plan-combination-stat-value">{{ formatNumber(combination.estimatedReturn) }}</text>
                </view>
                <view class="plan-combination-stat">
                  <text class="plan-combination-stat-label">偏差金额</text>
                  <text class="plan-combination-stat-value" :class="combination._deviationClass">
                    {{ formatSignedNumber(combination.deviationAmount) }}
                  </text>
                </view>
              </view>
              <view class="plan-manual-actual">
                <text class="plan-manual-subtitle">实际口径</text>
                <view class="plan-manual-actual-grid">
                  <view class="plan-manual-actual-item">
                    <text>实际本金</text>
                    <text class="plan-manual-actual-value">{{ formatNumber(combination.actualPrincipal) }}</text>
                  </view>
                  <view class="plan-manual-actual-item">
                    <text>实际倍率</text>
                    <text class="plan-manual-actual-value">{{ formatNumber(combination.actualOdds, 4) }}</text>
                  </view>
                  <view class="plan-manual-actual-item">
                    <text>实际回报</text>
                    <text class="plan-manual-actual-value">{{ formatNumber(combination.actualReturn) }}</text>
                  </view>
                </view>
              </view>
              <view class="plan-manual-match-list">
                <view v-for="(match, matchIndex) in combination._matches" :key="match._rowKey"
                  class="plan-manual-match">
                  <view class="plan-manual-match-head">
                    <text class="plan-manual-match-index">{{ matchIndex + 1 }}</text>
                    <view class="plan-manual-match-copy">
                      <text class="plan-manual-match-title">{{ match._matchup }}</text>
                      <text class="plan-manual-match-time">🕒 {{ normalizeDateTime(match.matchTime) }}</text>
                    </view>
                    <text class="plan-manual-selection">{{ match._selectionText }}</text>
                  </view>
                  <view class="plan-manual-match-meta">
                    <text>倍率 {{ formatNumber(match.oddsValueSnapshot, 4) }}</text>
                    <text>{{ match.homeTeamName || '主队' }} VS {{ match.awayTeamName || '客队' }}</text>
                  </view>
                </view>
              </view>
              <view class="plan-manual-images-head">
                <text>组合凭证</text>
                <text>{{ combination._imageCount }}/{{ maxImages }}</text>
              </view>
              <view v-if="combination._images.length" class="plan-manual-images">
                <view v-for="image in combination._images" :key="image.imageId" class="plan-manual-image"
                  :class="{ 'is-removing': imageRemovingId === image.imageId }"
                  @click="previewManualImage(image.url, combination._imageUrls)">
                  <image class="plan-manual-image-thumb" :src="image.url" mode="aspectFill" />
                  <view class="plan-manual-image-remove"
                    @click.stop="confirmRemoveManualImage(combination, image)">
                    <uni-icons type="closeempty" size="11" color="#ffffff" />
                  </view>
                </view>
              </view>
              <text v-else class="plan-manual-no-image">暂无已购凭证，上传后会随本条组合一并展示</text>
              <button v-if="!combination._uploadDisabled" class="plan-action-btn is-upload plan-manual-upload-btn"
                @click="openManualUploadPage(combination)">
                <uni-icons type="camera" size="14" color="#ffffff" />
                <text>上传组合凭证</text>
              </button>
              <text v-else class="plan-manual-image-limit">已达到 {{ maxImages }} 张凭证上限</text>
            </view>
          </view>
          <view v-else class="plan-detail-empty-line">方案暂未手动补充回报组合</view>
        </view>

        <view class="plan-detail-bottom-space" />
      </template>
    </view>

    <view class="plan-detail-footer">
      <button class="plan-footer-back" @click="goBack">返回方案列表</button>
      <button class="plan-footer-edit" @click="openEditPage">
        <uni-icons type="compose" size="17" color="#ffffff" />
        <text>编辑方案</text>
      </button>
    </view>

    <!-- 关联比赛与回报组合详情共用赛果弹窗，保存后统一刷新方案执行事实 -->
    <match-result-popup ref="resultPopup" @saved="handleMatchResultSaved" />
  </view>
</template>

<script>
import config from '@/config';
import { getPlanInfo, removeManualCombinationImageForApp } from '@/api/fx67ll/dortmund/plan';
import {
  getReturnCombinationInfo,
  verifyReturnCombination,
} from '@/api/fx67ll/dortmund/return';
import {
  formatNumber,
  formatSignedNumber,
  matchResultLabel,
  normalizeDateTime,
  oddsResultLabels,
  selectionTypeLabel,
  verificationClass,
  verificationLabel,
} from '@/pages/dortmund/common/format';
import MatchResultPopup from '@/pages/dortmund/component/matchResultPopup/matchResultPopup.vue';

const ODDS_SELECTION_ORDER = Object.freeze(['HW', 'DR', 'AW', 'HH', 'HD', 'HA']);

function normalizeOddsSelectionType(value) {
  return String(value || '').trim().toUpperCase();
}

function resolveOddsSelectionClass(value) {
  const type = normalizeOddsSelectionType(value);
  return ODDS_SELECTION_ORDER.includes(type) ? `is-${type.toLowerCase()}` : 'is-unknown';
}

function normalizeOddsResultKey(value) {
  return String(value || '')
    .split(',')
    .map((item) => normalizeOddsSelectionType(item))
    .filter(Boolean)
    .sort()
    .join(',');
}

function resolveOddsStatMatchKey(row) {
  if (row.matchId !== null && row.matchId !== undefined) return `id:${row.matchId}`;
  if (row.matchCode) return `code:${row.matchCode}`;
  return `${row.homeTeamName || ''}|${row.awayTeamName || ''}|${row.matchTime || ''}`;
}

export default {
  name: 'PlanDetailPage',
  components: { MatchResultPopup },
  data() {
    return {
      planId: null,
      detail: {},
      combinationRows: [],
      loading: false,
      verifyingId: null,
      imageRemovingId: null,
      loadSerial: 0,
      // 与后端 DortmundModuleConfig.Return.MAX_RETURN_IMAGES 保持一致
      maxImages: 3,
    };
  },
  computed: {
    planTitle() {
      return String(this.detail.planContent || this.detail.planRemark || `方案 #${this.detail.planId || this.planId}`)
        .replace(/\s+/g, ' ')
        .slice(0, 48) || '未命名方案';
    },
    // 移动端只读展示 Web 端完成自动汇总或手工修正后保存的六项最终确认值。
    // 不提供六项输入，也不在本地执行“任意两项推第三项”。
    expectedMetrics() {
      const value = this.detail;
      return [
        { label: '预计本金', value: this.formatNumber(value.planExpectedPrincipal) },
        { label: '预计倍率', value: this.formatNumber(value.planExpectedOdds, 4) },
        { label: '预计回报', value: this.formatNumber(value.planExpectedReturn) },
      ];
    },
    actualMetrics() {
      return [
        { label: '实际本金', value: this.formatNumber(this.detail.planActualPrincipal) },
        { label: '实际倍率', value: this.formatNumber(this.detail.planActualOdds, 4) },
        { label: '实际回报', value: this.formatNumber(this.detail.planActualReturn) },
      ];
    },
    /**
     * 同一比赛且倍率赛果一致的统计行合并为一张卡片。
     * 选择类型按去重后的倍率快照展示，来源组合同步合并普通关联与手动补充组合。
     */
    oddsStatisticsGroups() {
      const rows = Array.isArray(this.detail.oddsStatistics) ? this.detail.oddsStatistics : [];
      const groupMap = new Map();
      rows.forEach((row) => {
        if (!row) return;
        const key = `${resolveOddsStatMatchKey(row)}|${normalizeOddsResultKey(row.oddsResult)}`;
        let group = groupMap.get(key);
        if (!group) {
          group = {
            key,
            matchId: row.matchId,
            matchCode: row.matchCode,
            homeTeamName: row.homeTeamName,
            awayTeamName: row.awayTeamName,
            matchTime: row.matchTime,
            selectionMap: new Map(),
            combinationMap: new Map(),
          };
          groupMap.set(key, group);
        }
        const selectionType = normalizeOddsSelectionType(row.selectionType) || '-';
        let selection = group.selectionMap.get(selectionType);
        if (!selection) {
          selection = {
            key: selectionType,
            selectionType,
            _selectionClass: resolveOddsSelectionClass(selectionType),
            oddsValues: [],
            oddsValueSet: new Set(),
            sourceCombinations: [],
          };
          group.selectionMap.set(selectionType, selection);
        }
        const oddsValue = Number(row.oddsValueSnapshot);
        if (Number.isFinite(oddsValue)) {
          const oddsKey = oddsValue.toFixed(4);
          if (!selection.oddsValueSet.has(oddsKey)) {
            selection.oddsValueSet.add(oddsKey);
            selection.oddsValues.push(oddsValue);
          }
        }
        const combinationKey = row.combinationId ?? row.combinationCode ?? row.combinationTitle;
        const combinationTitle = row.combinationTitle || row.combinationCode || '未命名组合';
        if (combinationKey !== null && combinationKey !== undefined
          && !group.combinationMap.has(combinationKey)) {
          group.combinationMap.set(combinationKey, { key: combinationKey, title: combinationTitle });
        }
        if (!selection.sourceCombinations.includes(combinationTitle)) {
          selection.sourceCombinations.push(combinationTitle);
        }
      });

      return Array.from(groupMap.values()).map((group) => ({
        ...group,
        selections: Array.from(group.selectionMap.values()).sort((left, right) => {
          const leftIndex = ODDS_SELECTION_ORDER.indexOf(left.selectionType);
          const rightIndex = ODDS_SELECTION_ORDER.indexOf(right.selectionType);
          return (leftIndex < 0 ? 99 : leftIndex) - (rightIndex < 0 ? 99 : rightIndex);
        }),
        combinations: Array.from(group.combinationMap.values()),
      })).sort((left, right) => {
        const leftTime = new Date(String(left.matchTime || '').replace(/-/g, '/')).getTime();
        const rightTime = new Date(String(right.matchTime || '').replace(/-/g, '/')).getTime();
        if (Number.isFinite(leftTime) && Number.isFinite(rightTime) && leftTime !== rightTime) {
          return leftTime - rightTime;
        }
        return String(left.homeTeamName || '').localeCompare(String(right.homeTeamName || ''), 'zh-CN');
      });
    },
    oddsStatisticsSelectionCount() {
      return this.oddsStatisticsGroups.reduce((total, group) => total + group.selections.length, 0);
    },
    oddsStatisticsMatchCount() {
      const ids = new Set(this.oddsStatisticsGroups.map((group) => group.matchId)
        .filter((id) => id !== null && id !== undefined));
      return ids.size || this.oddsStatisticsGroups.length;
    },
    oddsStatisticsCombinationCount() {
      const keys = new Set();
      this.oddsStatisticsGroups.forEach((group) => {
        group.combinations.forEach((combination) => keys.add(String(combination.key)));
      });
      return keys.size;
    },
    manualCombinationRows() {
      const combinations = Array.isArray(this.detail.manualCombinations) ? this.detail.manualCombinations : [];
      return combinations.map((combination, index) => {
        const matches = (Array.isArray(combination.matches) ? combination.matches : []).map((match, matchIndex) => {
          return {
            ...match,
            _rowKey: match.itemId || `${combination.combinationId || index}-${matchIndex}`,
            _matchup: `${match.homeTeamName || '未知主队'} VS ${match.awayTeamName || '未知客队'}`,
            _selectionText: selectionTypeLabel(match.selectionType),
          };
        });
        const images = (Array.isArray(combination.images) ? combination.images : [])
          .filter((image) => image && image.imageId)
          .map((image) => ({ ...image, url: this.resolveImageUrl(image.objectKey) }))
          .filter((image) => image.url);
        const deviation = Number(combination.deviationAmount || 0);
        return {
          ...combination,
          _rowKey: `manual-${combination.combinationId || index}`,
          _matchCount: matches.length,
          _deviationClass: deviation > 0 ? 'is-positive' : deviation < 0 ? 'is-negative' : 'is-zero',
          _animationStyle: `animation-delay: ${Math.min(index, 6) * 45}ms`,
          _matches: matches,
          _images: images,
          _imageUrls: images.map((image) => image.url),
          _imageCount: images.length,
          _uploadDisabled: images.length >= this.maxImages,
        };
      });
    },
    totalCombinationCount() {
      return this.combinationRows.length + this.manualCombinationRows.length;
    },
    // 小程序模板不支持在插值中调用方法，比赛卡片字段统一预计算
    matchRows() {
      const matches = Array.isArray(this.detail.matches) ? this.detail.matches : [];
      return matches.map((match, index) => {
        const matchRegistered = ['0', '1', '2'].includes(String(match.matchResult || ''));
        const oddsTokens = String(match.oddsResult || '').split(/[,，;；、\s]+/).filter(Boolean);
        const fullyRegistered = matchRegistered && oddsTokens.length > 0;
        return {
          ...match,
          _rowKey: match.matchId || `match-${index}`,
          _matchup: `${match.homeTeamName || '未知主队'} VS ${match.awayTeamName || '未知客队'}`,
          _resultClass: fullyRegistered ? 'is-success' : 'is-pending',
          _resultText: fullyRegistered ? '已登记' : '待补录',
          _matchResultText: matchResultLabel(match.matchResult),
          _oddsResultText: this.oddsResultText(match.oddsResult),
        };
      });
    },
    planVerificationClass() {
      return verificationClass(this.detail.combinationVerificationStatus || 'U');
    },
    planVerificationText() {
      const status = this.detail.combinationVerificationStatus;
      if (this.combinationRows.length) {
        const success = Number(this.detail.combinationSuccessCount || 0);
        const failed = Number(this.detail.combinationFailedCount || 0);
        const pending = Number(this.detail.combinationUnverifiedCount || 0);
        return verificationLabel(status || 'U') + ` · ${success}/${failed}/${pending}`;
      }
      return verificationLabel(status || 'U');
    },
  },
  onLoad(options) {
    const planId = this.normalizeId(options?.planId);
    if (!planId) {
      uni.showToast({ title: '方案主键缺失', icon: 'none' });
      setTimeout(() => uni.navigateBack(), 500);
      return;
    }
    this.planId = planId;
  },
  onShow() {
    // 从比赛、回报组合详情或上传页返回时刷新关联状态
    if (this.planId) {
      this.refreshAll(!this.detail.planId);
    }
  },
  onPullDownRefresh() {
    this.refreshAll(false).finally(() => uni.stopPullDownRefresh());
  },
  methods: {
    formatNumber,
    formatSignedNumber,
    normalizeDateTime,
    normalizeId(value) {
      const id = Number(value);
      return Number.isInteger(id) && id > 0 ? id : null;
    },
    selectionLabel(value) {
      const type = normalizeOddsSelectionType(value);
      return ODDS_SELECTION_ORDER.includes(type) ? selectionTypeLabel(type) : (value || '-');
    },
    showOddsSelectionDetail(selection) {
      if (!selection) return;
      const oddsText = selection.oddsValues.length
        ? selection.oddsValues.map((value) => this.formatNumber(value, 4)).join('、')
        : '未登记倍率快照';
      const sourceText = selection.sourceCombinations.length
        ? `\n来源：${selection.sourceCombinations.join('、')}` : '';
      uni.showModal({
        title: `${this.selectionLabel(selection.selectionType)} · 倍率快照`,
        content: `${oddsText}${sourceText}`,
        showCancel: false,
        confirmColor: '#2ecc71',
      });
    },
    resolveImageUrl(objectKey) {
      if (!objectKey) return '';
      if (/^(https?:)?\/\//i.test(objectKey) || String(objectKey).startsWith('data:')) {
        return objectKey;
      }
      return config.baseUrl + objectKey;
    },
    previewManualImage(current, urls) {
      if (!current) return;
      uni.previewImage({ current, urls: Array.isArray(urls) && urls.length ? urls : [current] });
    },
    confirmRemoveManualImage(combination, image) {
      if (!combination?.combinationId || !image?.imageId || this.imageRemovingId) return;
      uni.showModal({
        title: '删除组合凭证',
        content: '删除后该图片将从本条手动补充组合中移除，是否继续？',
        confirmColor: '#ef4147',
        success: (result) => {
          if (result.confirm) this.removeManualImage(combination.combinationId, image.imageId);
        },
      });
    },
    removeManualImage(combinationId, imageId) {
      if (!this.planId || !combinationId || !imageId || this.imageRemovingId) return;
      this.imageRemovingId = imageId;
      removeManualCombinationImageForApp(this.planId, combinationId, imageId).then((res) => {
        if (res?.code !== 200) return;
        uni.showToast({ title: '凭证已删除', icon: 'success' });
        return this.refreshAll(false);
      }).catch(() => {
        // request.js 已统一提示服务端语义错误
      }).finally(() => {
        this.imageRemovingId = null;
      });
    },
    oddsResultText(value) {
      const labels = oddsResultLabels(value);
      return labels.length ? labels.join('、') : '未登记';
    },
    refreshAll(showLoading = false) {
      const planId = this.normalizeId(this.detail.planId || this.planId);
      if (!planId) return Promise.resolve();
      const serial = ++this.loadSerial;
      if (showLoading) this.loading = true;
      return getPlanInfo(planId).then((res) => {
        if (serial !== this.loadSerial || res?.code !== 200) return null;
        this.detail = { ...(this.detail || {}), ...(res.data || {}) };
        const ids = (Array.isArray(this.detail.combinationIds) ? this.detail.combinationIds : [])
          .map((id) => this.normalizeId(id))
          .filter(Boolean);
        this.combinationRows = ids.map((id) => this.buildCombinationPlaceholder(id));
        return this.loadCombinations(ids, serial);
      }).catch(() => {
        // request.js 已统一提示业务错误，保留当前已加载详情避免闪空
      }).finally(() => {
        if (serial === this.loadSerial) this.loading = false;
      });
    },
    buildCombinationPlaceholder(id) {
      return {
        combinationId: id,
        _rowKey: id,
        combinationTitle: `组合 #${id}`,
        matchCount: 0,
        estimatedReturn: null,
        deviationAmount: null,
        verificationStatus: 'U',
        adoptedFlag: '',
        imageCount: 0,
        _verificationClass: verificationClass('U'),
        _verificationText: verificationLabel('U'),
        _deviationClass: 'is-zero',
        _verifyDisabled: true,
        _uploadDisabled: true,
        _loadFailed: false,
      };
    },
    // 方案接口只返回组合主键，展示字段按 APP 回报组合详情接口并行补齐
    loadCombinations(ids, serial) {
      if (!ids.length) return Promise.resolve();
      return Promise.all(ids.map((id) => getReturnCombinationInfo(id)
        .then((res) => (res?.code === 200 ? this.decorateCombination(res.data || {}) : null))
        .catch(() => null)))
        .then((rows) => {
          if (serial !== this.loadSerial) return;
          this.combinationRows = rows.map((row, index) => row || {
            ...this.buildCombinationPlaceholder(ids[index]),
            _loadFailed: true,
          });
        });
    },
    decorateCombination(source) {
      const value = Number(source.deviationAmount || 0);
      const imageCount = Array.isArray(source.images)
        ? source.images.filter((image) => image && image.imageId).length
        : Number(source.imageCount || 0);
      return {
        ...source,
        imageCount,
        _rowKey: source.combinationId,
        _verificationClass: verificationClass(source.verificationStatus),
        _verificationText: verificationLabel(source.verificationStatus),
        _deviationClass: value > 0 ? 'is-positive' : value < 0 ? 'is-negative' : 'is-zero',
        _verifyDisabled: this.verifyingId === source.combinationId || source.adoptedFlag !== 'Y',
        _uploadDisabled: source.adoptedFlag !== 'Y' || imageCount >= this.maxImages,
        _loadFailed: false,
      };
    },
    openMatchDetail(match) {
      if (!match?.matchId) return;
      uni.navigateTo({ url: `/pages/dortmund/match/detail/detail?matchId=${match.matchId}` });
    },
    openMatchResult(match) {
      if (!match?.matchId) return;
      this.$refs.resultPopup && this.$refs.resultPopup.open(match);
    },
    handleMatchResultSaved() {
      this.refreshAll(false);
    },
    openCombinationDetail(combination) {
      if (!combination?.combinationId) return;
      uni.navigateTo({
        url: `/pages/dortmund/return/detail/detail?combinationId=${combination.combinationId}`,
      });
    },
    openUploadPage(combination) {
      if (!combination?.combinationId) return;
      if (combination.adoptedFlag !== 'Y') {
        uni.showToast({ title: '仅已采用组合可上传图片', icon: 'none' });
        return;
      }
      if (Number(combination.imageCount || 0) >= this.maxImages) {
        uni.showToast({ title: '组合图片已达到上限', icon: 'none' });
        return;
      }
      uni.navigateTo({
        url: `/pages/dortmund/return/upload/upload?combinationId=${combination.combinationId}`,
      });
    },
    openManualUploadPage(combination) {
      if (!combination?.combinationId || !this.planId) return;
      if (combination._uploadDisabled) {
        uni.showToast({ title: '组合凭证已达到上限', icon: 'none' });
        return;
      }
      uni.navigateTo({
        url: `/pages/dortmund/return/upload/upload?manual=1&planId=${this.planId}&combinationId=${combination.combinationId}`,
      });
    },
    confirmVerify(combination) {
      if (!combination?.combinationId || this.verifyingId) return;
      if (combination.adoptedFlag !== 'Y') {
        uni.showToast({ title: '仅已采用组合可以执行核验', icon: 'none' });
        return;
      }
      const content = combination.verificationStatus
        ? '该记录已经核验，是否重新核验？'
        : '将按组合内每场比赛已登记的倍率赛果执行核验。';
      uni.showModal({
        title: '赛果核验',
        content,
        confirmColor: '#2ecc71',
        success: (result) => {
          if (result.confirm) this.doVerify(combination.combinationId);
        },
      });
    },
    doVerify(combinationId) {
      this.verifyingId = combinationId;
      const current = this.combinationRows.find(
        (item) => String(item.combinationId) === String(combinationId),
      );
      if (current) current._verifyDisabled = true;
      verifyReturnCombination(combinationId).then((res) => {
        if (res?.code === 200) {
          uni.showToast({ title: `核验完成：${verificationLabel(res.data?.verificationStatus)}`, icon: 'none' });
          return getReturnCombinationInfo(combinationId);
        }
        return null;
      }).then((res) => {
        if (res?.code === 200) {
          const latest = this.decorateCombination(res.data || {});
          const index = this.combinationRows.findIndex(
            (item) => String(item.combinationId) === String(combinationId),
          );
          if (index >= 0) this.$set(this.combinationRows, index, latest);
        }
      }).catch(() => {
        // request.js 已统一提示服务端语义错误
      }).finally(() => {
        this.verifyingId = null;
        const row = this.combinationRows.find(
          (item) => String(item.combinationId) === String(combinationId),
        );
        if (row) row._verifyDisabled = row.adoptedFlag !== 'Y';
      });
    },
    goBack() {
      uni.navigateBack();
    },
    openEditPage() {
      const id = this.planId || this.detail.planId;
      if (!id) return;
      uni.navigateTo({ url: `/pages/dortmund/plan/edit/edit?planId=${id}` });
    },
  },
};
</script>

<style lang="less">
@import url('./detail.less');
</style>
