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
              <view class="plan-stats-summary-item is-selection" @click="openStatsOverview('selection')">
                <text class="plan-stats-summary-value">{{ oddsStatisticsSelectionCount }}</text>
                <text class="plan-stats-summary-label">条选择</text>
              </view>
              <view class="plan-stats-summary-item is-match" @click="openStatsOverview('match')">
                <text class="plan-stats-summary-value">{{ oddsStatisticsMatchCount }}</text>
                <text class="plan-stats-summary-label">场覆盖</text>
              </view>
              <view class="plan-stats-summary-item is-combination" @click="openStatsOverview('combination')">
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
              <view class="plan-stats-match" :class="{ 'is-clickable': group._matchClickable }"
                @click="openStatsMatchDetail(group)">
                <text class="plan-stats-team is-home">{{ group.homeTeamName || '主队' }}</text>
                <text class="plan-stats-versus">VS</text>
                <text class="plan-stats-team is-away">{{ group.awayTeamName || '客队' }}</text>
                <text v-if="group._matchClickable" class="plan-stats-match-arrow">›</text>
              </view>
              <view v-if="!group.homeTeamName && !group.awayTeamName" class="plan-stats-match-code-row"
                :class="{ 'is-clickable': group._matchClickable }" @click="openStatsMatchDetail(group)">
                <text class="plan-stats-match-code">
                  {{ group.matchCode || `比赛 ${group.matchId || '-'}` }}
                </text>
                <text v-if="group._matchClickable" class="plan-stats-match-arrow">›</text>
              </view>
              <view class="plan-stats-selections">
                <view v-for="selection in group.selections" :key="selection.key" class="plan-stats-selection"
                  :class="selection._selectionClass" @click="openOddsSelectionDetail(selection)">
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
                <view v-for="combination in group.combinations" :key="combination.key" class="plan-stats-source"
                  :class="{ 'is-clickable': combination._clickable, 'is-manual': combination.isManual }"
                  @click.stop="openStatsCombinationDetail(combination)">
                  <text class="plan-stats-source-title">{{ combination.title }}</text>
                  <text v-if="combination._clickable" class="plan-stats-source-arrow">›</text>
                </view>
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

    <!-- 倍率统计下钻：概览、选择明细和手动补充组合只读详情共用底部弹窗 -->
    <view v-if="statsSheetOpen" class="plan-stats-sheet-mask" @click="closeStatsSheet">
      <view class="plan-stats-sheet" @click.stop>
        <view class="plan-stats-sheet-head">
          <view class="plan-stats-sheet-heading">
            <text class="plan-stats-sheet-kicker">{{ statsSheetMeta.kicker }}</text>
            <text class="plan-stats-sheet-title">{{ statsSheetMeta.title }}</text>
            <text class="plan-stats-sheet-desc">{{ statsSheetMeta.description }}</text>
          </view>
          <button class="plan-stats-sheet-close" @click="closeStatsSheet">
            <uni-icons type="closeempty" size="19" color="#60756a" />
          </button>
        </view>

        <scroll-view scroll-y class="plan-stats-sheet-body" :style="{ height: statsSheetBodyHeight || '58vh' }">
          <view v-if="statsSheetType === 'selection' && statsSelection" class="plan-sheet-panel">
            <view class="plan-sheet-hero">
              <text class="plan-sheet-hero-kicker">🕒 {{ statsSelection._timeText }}</text>
              <text class="plan-sheet-hero-title">{{ statsSelection._matchup }}</text>
              <text v-if="statsSelection.matchCode" class="plan-sheet-hero-sub">
                比赛编码 {{ statsSelection.matchCode }}
              </text>
              <view class="plan-sheet-hero-tags">
                <text class="plan-stats-selection plan-sheet-selection-chip"
                  :class="statsSelection._selectionClass">{{ statsSelection._selectionLabel }}</text>
                <text class="plan-sheet-tag">{{ statsSelection.oddsValues.length || 0 }} 个倍率快照</text>
              </view>
            </view>

            <view class="plan-sheet-block">
              <text class="plan-sheet-block-title">倍率快照</text>
              <view v-if="statsSelection.oddsValues.length" class="plan-sheet-odds-list">
                <text v-for="(value, index) in statsSelection.oddsValues" :key="index"
                  class="plan-sheet-odds-chip">{{ formatNumber(value, 4) }}</text>
              </view>
              <text v-else class="plan-sheet-empty-inline">暂未记录倍率快照</text>
            </view>

            <view class="plan-sheet-block">
              <view class="plan-sheet-block-head">
                <text class="plan-sheet-block-title">来源组合</text>
                <text class="plan-sheet-block-count">{{ statsSelection.sourceCombinations.length }} 个</text>
              </view>
              <view v-if="statsSelection.sourceCombinations.length" class="plan-sheet-link-list">
                <view v-for="(combination, index) in statsSelection.sourceCombinations"
                  :key="combination.key" class="plan-sheet-link-row"
                  :class="{ 'is-manual': combination.isManual, 'is-clickable': combination._clickable }"
                  :style="{ animationDelay: `${Math.min(index, 8) * 35}ms` }"
                  @click="openStatsCombinationDetail(combination)">
                  <view class="plan-sheet-link-icon">{{ combination.isManual ? '✍️' : '🎯' }}</view>
                  <view class="plan-sheet-link-copy">
                    <text class="plan-sheet-link-title">{{ combination.title }}</text>
                    <text class="plan-sheet-link-sub">
                      {{ combination.isManual ? '手动补充组合 · 只读详情' : '关联回报组合 · 查看详情' }}
                    </text>
                  </view>
                  <text v-if="combination._clickable" class="plan-sheet-link-arrow">›</text>
                </view>
              </view>
              <text v-else class="plan-sheet-empty-inline">暂无可追溯的来源组合</text>
            </view>
          </view>

          <view v-else-if="statsSheetType === 'manual' && statsManualCombination" class="plan-sheet-panel">
            <view class="plan-sheet-hero is-manual">
              <text class="plan-sheet-hero-kicker">
                只读快照 · {{ statsManualCombination.combinationCode || '方案组合' }}
              </text>
              <text class="plan-sheet-hero-title">
                {{ statsManualCombination.combinationTitle || '未命名手动补充组合' }}
              </text>
              <view class="plan-sheet-hero-tags">
                <text class="plan-sheet-tag is-manual">手动补充</text>
                <text class="plan-sheet-tag">{{ statsManualCombination._matchCount }} 场</text>
                <text class="plan-sheet-tag">{{ statsManualCombination._imageCount }}/{{ maxImages }} 张凭证</text>
              </view>
            </view>

            <view class="plan-sheet-metric-grid is-four">
              <view class="plan-sheet-metric">
                <text class="plan-sheet-metric-label">组合倍率</text>
                <text class="plan-sheet-metric-value">{{ formatNumber(statsManualCombination.combinedOdds, 4) }}</text>
              </view>
              <view class="plan-sheet-metric">
                <text class="plan-sheet-metric-label">场次</text>
                <text class="plan-sheet-metric-value">{{ statsManualCombination._matchCount }}</text>
              </view>
              <view class="plan-sheet-metric">
                <text class="plan-sheet-metric-label">预计回报</text>
                <text class="plan-sheet-metric-value">{{ formatNumber(statsManualCombination.estimatedReturn) }}</text>
              </view>
              <view class="plan-sheet-metric">
                <text class="plan-sheet-metric-label">偏差金额</text>
                <text class="plan-sheet-metric-value" :class="statsManualCombination._deviationClass">
                  {{ formatSignedNumber(statsManualCombination.deviationAmount) }}
                </text>
              </view>
            </view>

            <view class="plan-sheet-block is-actual">
              <text class="plan-sheet-block-title">实际口径</text>
              <view class="plan-sheet-metric-grid is-three">
                <view class="plan-sheet-metric">
                  <text class="plan-sheet-metric-label">实际本金</text>
                  <text class="plan-sheet-metric-value">{{ formatNumber(statsManualCombination.actualPrincipal) }}</text>
                </view>
                <view class="plan-sheet-metric">
                  <text class="plan-sheet-metric-label">实际倍率</text>
                  <text class="plan-sheet-metric-value">{{ formatNumber(statsManualCombination.actualOdds, 4) }}</text>
                </view>
                <view class="plan-sheet-metric">
                  <text class="plan-sheet-metric-label">实际回报</text>
                  <text class="plan-sheet-metric-value">{{ formatNumber(statsManualCombination.actualReturn) }}</text>
                </view>
              </view>
            </view>

            <view class="plan-sheet-block">
              <view class="plan-sheet-block-head">
                <text class="plan-sheet-block-title">关联比赛</text>
                <text class="plan-sheet-block-count">{{ statsManualCombination._matchCount }} 场</text>
              </view>
              <view v-if="statsManualCombination._matches.length" class="plan-sheet-match-list">
                <view v-for="(match, index) in statsManualCombination._matches" :key="match._rowKey"
                  class="plan-sheet-match-card"
                  :class="{ 'is-clickable': match._clickable }"
                  :style="{ animationDelay: `${Math.min(index, 8) * 35}ms` }"
                  @click="openStatsMatchDetail(match)">
                  <view class="plan-sheet-match-head">
                    <text class="plan-sheet-match-index">{{ index + 1 }}</text>
                    <view class="plan-sheet-match-copy">
                      <text class="plan-sheet-match-title">{{ match._matchup }}</text>
                      <text class="plan-sheet-match-time">🕒 {{ match._timeText }}</text>
                    </view>
                    <text class="plan-stats-selection plan-sheet-selection-chip" :class="match._selectionClass">
                      {{ match._selectionLabel }}
                    </text>
                  </view>
                  <view class="plan-sheet-match-meta">
                    <text>倍率 {{ formatNumber(match.oddsValueSnapshot, 4) }}</text>
                    <text v-if="match.matchCode">{{ match.matchCode }}</text>
                  </view>
                  <view v-if="match._clickable" class="plan-sheet-match-hint">
                    <text>查看比赛详情</text>
                    <text class="plan-sheet-link-arrow">›</text>
                  </view>
                </view>
              </view>
              <text v-else class="plan-sheet-empty-inline">该组合没有关联比赛</text>
            </view>

            <view class="plan-sheet-block">
              <view class="plan-sheet-block-head">
                <text class="plan-sheet-block-title">组合凭证</text>
                <text class="plan-sheet-block-count">{{ statsManualCombination._imageCount }}/{{ maxImages }}</text>
              </view>
              <view v-if="statsManualCombination._images.length" class="plan-sheet-images">
                <view v-for="image in statsManualCombination._images" :key="image.imageId"
                  class="plan-sheet-image" @click="previewManualImage(image.url, statsManualCombination._imageUrls)">
                  <image class="plan-sheet-image-thumb" :src="image.url" mode="aspectFill" />
                </view>
              </view>
              <text v-else class="plan-sheet-empty-inline">暂无已上传凭证</text>
            </view>

            <text class="plan-sheet-readonly-tip">
              该视图仅展示方案内手动补充组合快照；如需编辑组合、上传或删除凭证，请关闭后在方案详情或方案编辑页操作。
            </text>
          </view>

          <view v-else-if="statsSheetType === 'overview'" class="plan-sheet-panel">
            <view v-if="statsOverviewMode === 'selection' && statsOverviewSelections.length"
              class="plan-sheet-overview-list">
              <view v-for="(item, index) in statsOverviewSelections" :key="item._rowKey"
                class="plan-sheet-overview-card is-selection"
                :style="{ animationDelay: `${Math.min(index, 8) * 35}ms` }"
                @click="openOddsSelectionDetail(item)">
                <view class="plan-sheet-overview-head">
                  <text class="plan-sheet-overview-time">🕒 {{ item._timeText }}</text>
                  <text class="plan-stats-selection plan-sheet-selection-chip" :class="item._selectionClass">
                    {{ item._selectionLabel }}
                  </text>
                </view>
                <text class="plan-sheet-overview-title">{{ item._matchup }}</text>
                <view class="plan-sheet-overview-odds">
                  <text v-for="(value, valueIndex) in item.oddsValues" :key="valueIndex"
                    class="plan-sheet-odds-chip">{{ formatNumber(value, 4) }}</text>
                  <text v-if="!item.oddsValues.length" class="plan-sheet-empty-inline">未登记倍率快照</text>
                </view>
                <view class="plan-sheet-overview-foot">
                  <text class="plan-sheet-overview-source">来源：{{ item._sourceSummary }}</text>
                  <text class="plan-sheet-link-arrow">›</text>
                </view>
              </view>
            </view>

            <view v-else-if="statsOverviewMode === 'match' && statsOverviewMatches.length"
              class="plan-sheet-overview-list">
              <view v-for="(item, index) in statsOverviewMatches" :key="item._rowKey"
                class="plan-sheet-overview-card is-match"
                :style="{ animationDelay: `${Math.min(index, 8) * 35}ms` }"
                @click="openStatsMatchDetail(item)">
                <view class="plan-sheet-overview-head">
                  <text class="plan-sheet-overview-time">🕒 {{ item._timeText }}</text>
                  <text class="plan-sheet-tag">{{ item._selectionCount }} 项选择</text>
                </view>
                <text class="plan-sheet-overview-title">{{ item._matchup }}</text>
                <view class="plan-sheet-overview-foot">
                  <text class="plan-sheet-overview-source">
                    {{ item.matchCode || '比赛信息' }} · 来源 {{ item._combinationCount }} 个组合
                  </text>
                  <text v-if="item._matchClickable" class="plan-sheet-link-arrow">›</text>
                </view>
              </view>
            </view>

            <view v-else-if="statsOverviewMode === 'combination' && statsOverviewCombinations.length"
              class="plan-sheet-overview-list">
              <view v-for="(item, index) in statsOverviewCombinations" :key="item._rowKey"
                class="plan-sheet-overview-card is-combination"
                :class="{ 'is-manual': item.isManual }"
                :style="{ animationDelay: `${Math.min(index, 8) * 35}ms` }"
                @click="openStatsCombinationDetail(item)">
                <view class="plan-sheet-overview-head">
                  <text class="plan-sheet-overview-kicker">{{ item.combinationCode || '回报组合' }}</text>
                  <text class="plan-sheet-tag" :class="{ 'is-manual': item.isManual }">
                    {{ item.isManual ? '手动补充' : '关联组合' }}
                  </text>
                </view>
                <text class="plan-sheet-overview-title">{{ item.title || '未命名组合' }}</text>
                <view class="plan-sheet-overview-foot">
                  <text class="plan-sheet-overview-source">
                    {{ item.isManual ? '方案内手动补充组合 · 只读详情' : '已关联回报组合 · 查看详情' }}
                  </text>
                  <text v-if="item._clickable" class="plan-sheet-link-arrow">›</text>
                </view>
              </view>
            </view>

            <view v-else class="plan-sheet-empty-state">
              <text class="plan-sheet-empty-icon">📭</text>
              <text class="plan-sheet-empty-title">暂无可下钻记录</text>
              <text class="plan-sheet-empty-desc">当前方案还没有对应的倍率选择或来源组合。</text>
            </view>
          </view>
        </scroll-view>

        <view class="plan-stats-sheet-footer">
          <text class="plan-stats-sheet-footnote">{{ statsSheetFootnote }}</text>
          <view class="plan-stats-sheet-actions">
            <button v-if="statsSheetType === 'selection' && statsSelection && statsSelection._matchClickable"
              class="plan-sheet-btn is-ghost" @click="closeStatsSheet">关闭</button>
            <button v-if="statsSheetType === 'selection' && statsSelection && statsSelection._matchClickable"
              class="plan-sheet-btn is-primary" @click="openStatsMatchDetail(statsSelection)">
              查看比赛详情
            </button>
            <button v-else class="plan-sheet-btn is-primary" @click="closeStatsSheet">关闭</button>
          </view>
        </view>
      </view>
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

function hasIdentifier(value) {
  if (value === null || value === undefined || value === '') return false;
  const id = Number(value);
  return Number.isInteger(id) && id > 0;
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
      statsSheetOpen: false,
      statsSheetType: '',
      statsSheetBodyHeight: '',
      statsOverviewMode: '',
      statsSelection: null,
      statsManualCombination: null,
      sheetScrollLock: null,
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
      const manualCombinationIdSet = new Set(
        (Array.isArray(this.detail.manualCombinations) ? this.detail.manualCombinations : [])
          .filter((combination) => combination && hasIdentifier(combination.combinationId))
          .map((combination) => String(Number(combination.combinationId))),
      );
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
            _selectionLabel: ODDS_SELECTION_ORDER.includes(selectionType)
              ? selectionTypeLabel(selectionType)
              : (selectionType === '-' ? '未知选择' : selectionType),
            matchId: row.matchId,
            matchCode: row.matchCode,
            homeTeamName: row.homeTeamName,
            awayTeamName: row.awayTeamName,
            matchTime: row.matchTime,
            _matchup: `${row.homeTeamName || '未知主队'} VS ${row.awayTeamName || '未知客队'}`,
            _timeText: normalizeDateTime(row.matchTime),
            _matchClickable: hasIdentifier(row.matchId),
            oddsValues: [],
            oddsValueSet: new Set(),
            sourceCombinations: [],
            sourceCombinationKeys: [],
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
        const rawCombinationKey = row.combinationId ?? row.combinationCode ?? row.combinationTitle;
        const combinationKey = rawCombinationKey === null || rawCombinationKey === undefined
          ? '' : String(rawCombinationKey);
        const combinationTitle = row.combinationTitle || row.combinationCode || '未命名组合';
        const combinationId = hasIdentifier(row.combinationId) ? Number(row.combinationId) : null;
        if (combinationKey && !group.combinationMap.has(combinationKey)) {
          const isManual = combinationId !== null
            && manualCombinationIdSet.has(String(combinationId));
          group.combinationMap.set(combinationKey, {
            key: combinationKey,
            title: combinationTitle,
            combinationId,
            combinationCode: row.combinationCode || '',
            isManual,
            _clickable: combinationId !== null,
            _rowKey: `combination-${combinationKey}`,
          });
        }
        if (combinationKey && !selection.sourceCombinationKeys.includes(combinationKey)) {
          const combination = group.combinationMap.get(combinationKey);
          if (combination) {
            selection.sourceCombinationKeys.push(combinationKey);
            selection.sourceCombinations.push(combination);
          }
        }
      });

      return Array.from(groupMap.values()).map((group) => ({
        key: group.key,
        matchId: group.matchId,
        matchCode: group.matchCode,
        homeTeamName: group.homeTeamName,
        awayTeamName: group.awayTeamName,
        matchTime: group.matchTime,
        _matchClickable: hasIdentifier(group.matchId),
        _matchup: `${group.homeTeamName || '未知主队'} VS ${group.awayTeamName || '未知客队'}`,
        _timeText: normalizeDateTime(group.matchTime),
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
    oddsStatisticsMatchRows() {
      const matchMap = new Map();
      this.oddsStatisticsGroups.forEach((group) => {
        const matchKey = resolveOddsStatMatchKey(group);
        let item = matchMap.get(matchKey);
        if (!item) {
          item = {
            _rowKey: `stats-match-${matchKey}`,
            matchId: group.matchId,
            matchCode: group.matchCode,
            homeTeamName: group.homeTeamName,
            awayTeamName: group.awayTeamName,
            matchTime: group.matchTime,
            _matchup: group._matchup,
            _timeText: group._timeText,
            _matchClickable: hasIdentifier(group.matchId),
            selectionTypeSet: new Set(),
            combinationKeySet: new Set(),
          };
          matchMap.set(matchKey, item);
        }
        group.selections.forEach((selection) => item.selectionTypeSet.add(selection.selectionType));
        group.combinations.forEach((combination) => item.combinationKeySet.add(String(combination.key)));
      });
      return Array.from(matchMap.values()).map((item) => ({
        _rowKey: item._rowKey,
        matchId: item.matchId,
        matchCode: item.matchCode,
        homeTeamName: item.homeTeamName,
        awayTeamName: item.awayTeamName,
        matchTime: item.matchTime,
        _matchup: item._matchup,
        _timeText: item._timeText,
        _matchClickable: item._matchClickable,
        _selectionCount: item.selectionTypeSet.size,
        _combinationCount: item.combinationKeySet.size,
      }));
    },
    oddsStatisticsCombinationRows() {
      const combinationMap = new Map();
      this.oddsStatisticsGroups.forEach((group) => {
        group.combinations.forEach((combination) => {
          const key = String(combination.key);
          if (!combinationMap.has(key)) {
            combinationMap.set(key, {
              ...combination,
              _rowKey: combination._rowKey || `combination-${key}`,
              _clickable: combination._clickable !== false
                && hasIdentifier(combination.combinationId),
            });
          }
        });
      });
      return Array.from(combinationMap.values());
    },
    statsOverviewSelections() {
      return this.oddsStatisticsGroups.reduce((rows, group) => {
        group.selections.forEach((selection) => {
          rows.push({
            ...selection,
            _rowKey: `${group.key}|${selection.key}`,
            _sourceSummary: selection.sourceCombinations.length
              ? selection.sourceCombinations.map((item) => item.title).join('、')
              : '未关联来源组合',
          });
        });
        return rows;
      }, []);
    },
    statsOverviewMatches() {
      return this.oddsStatisticsMatchRows;
    },
    statsOverviewCombinations() {
      return this.oddsStatisticsCombinationRows;
    },
    statsSheetMeta() {
      if (this.statsSheetType === 'selection') {
        return {
          kicker: 'SELECTION DETAIL',
          title: '倍率选择详情',
          description: '查看完整倍率快照与来源组合，并继续进入比赛或组合详情',
        };
      }
      if (this.statsSheetType === 'manual') {
        return {
          kicker: 'MANUAL COMBINATION',
          title: '手动补充组合详情',
          description: '方案内手动补充组合的只读快照，不进入通用回报组合列表',
        };
      }
      if (this.statsOverviewMode === 'selection') {
        return {
          kicker: 'ALL SELECTIONS',
          title: '全部倍率选择',
          description: '当前方案统计区合并后的全部选择项，点击查看倍率快照与来源',
        };
      }
      if (this.statsOverviewMode === 'match') {
        return {
          kicker: 'COVERED MATCHES',
          title: '覆盖比赛',
          description: '按比赛去重展示，点击进入对应比赛详情',
        };
      }
      if (this.statsOverviewMode === 'combination') {
        return {
          kicker: 'SOURCE COMBINATIONS',
          title: '来源组合',
          description: '合并普通关联与手动补充组合，点击查看对应详情',
        };
      }
      return {
        kicker: 'STATISTICS',
        title: '倍率选择统计',
        description: '当前方案倍率选择统计详情',
      };
    },
    statsSheetFootnote() {
      if (this.statsSheetType === 'selection') {
        return '可继续查看比赛或来源组合详情';
      }
      if (this.statsSheetType === 'manual') {
        return '只读视图 · 不可在此修改';
      }
      if (this.statsOverviewMode === 'selection') {
        return `共 ${this.statsOverviewSelections.length} 条选择`;
      }
      if (this.statsOverviewMode === 'match') {
        return `覆盖 ${this.statsOverviewMatches.length} 场`;
      }
      if (this.statsOverviewMode === 'combination') {
        return `共 ${this.statsOverviewCombinations.length} 个组合`;
      }
      return '';
    },
    oddsStatisticsSelectionCount() {
      return this.oddsStatisticsGroups.reduce((total, group) => total + group.selections.length, 0);
    },
    oddsStatisticsMatchCount() {
      return this.oddsStatisticsMatchRows.length;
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
            _selectionLabel: selectionTypeLabel(match.selectionType),
            _selectionClass: resolveOddsSelectionClass(match.selectionType),
            _timeText: normalizeDateTime(match.matchTime),
            _clickable: hasIdentifier(match.matchId),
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
  onResize() {
    if (this.statsSheetOpen) {
      this.$nextTick(() => this.measureStatsSheetBodyHeight());
    }
  },
  onBackPress() {
    if (this.statsSheetOpen) {
      this.closeStatsSheet();
      return true;
    }
    return false;
  },
  onUnload() {
    this.unlockPageScroll();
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
    openStatsOverview(mode) {
      const countMap = {
        selection: this.oddsStatisticsSelectionCount,
        match: this.oddsStatisticsMatchCount,
        combination: this.oddsStatisticsCombinationCount,
      };
      if (!Object.prototype.hasOwnProperty.call(countMap, mode)) return;
      if (!countMap[mode]) {
        uni.showToast({ title: '暂无可下钻记录', icon: 'none' });
        return;
      }
      this.statsOverviewMode = mode;
      this.statsSelection = null;
      this.statsManualCombination = null;
      this.openStatsSheet('overview');
    },
    openOddsSelectionDetail(selection) {
      if (!selection) return;
      this.statsSelection = { ...selection };
      this.statsManualCombination = null;
      this.statsOverviewMode = '';
      if (!this.statsSheetOpen) {
        this.openStatsSheet('selection');
        return;
      }
      this.statsSheetType = 'selection';
      this.refreshStatsSheetBodyHeight();
    },
    openStatsCombinationDetail(combination) {
      const combinationId = this.normalizeId(combination?.combinationId);
      if (!combinationId) {
        uni.showToast({ title: '该来源组合缺少详情主键', icon: 'none' });
        return;
      }
      if (combination.isManual) {
        this.openStatsManualCombinationDetail({ ...combination, combinationId });
        return;
      }
      this.openCombinationDetail({ ...combination, combinationId });
    },
    openStatsManualCombinationDetail(combination) {
      const combinationId = this.normalizeId(combination?.combinationId);
      if (!combinationId) {
        uni.showToast({ title: '手动补充组合详情暂不可用', icon: 'none' });
        return;
      }
      const manual = this.manualCombinationRows.find(
        (row) => this.normalizeId(row?.combinationId) === combinationId,
      );
      if (!manual) {
        uni.showToast({ title: '手动补充组合详情暂不可用', icon: 'none' });
        return;
      }
      this.statsManualCombination = { ...manual };
      this.statsSelection = null;
      this.statsOverviewMode = '';
      if (!this.statsSheetOpen) {
        this.openStatsSheet('manual');
        return;
      }
      this.statsSheetType = 'manual';
      this.refreshStatsSheetBodyHeight();
    },
    openStatsMatchDetail(match) {
      const matchId = this.normalizeId(match?.matchId);
      if (!matchId) {
        if (match && match._matchClickable === false) return;
        uni.showToast({ title: '比赛信息缺少主键', icon: 'none' });
        return;
      }
      this.openMatchDetail(match);
    },
    openStatsSheet(type) {
      this.statsSheetType = type;
      this.statsSheetBodyHeight = '';
      this.statsSheetOpen = true;
      this.lockPageScroll();
      this.$nextTick(() => this.measureStatsSheetBodyHeight());
    },
    closeStatsSheet() {
      this.statsSheetOpen = false;
      this.statsSheetType = '';
      this.statsOverviewMode = '';
      this.statsSelection = null;
      this.statsManualCombination = null;
      this.statsSheetBodyHeight = '';
      this.unlockPageScroll();
    },
    refreshStatsSheetBodyHeight() {
      this.statsSheetBodyHeight = '';
      this.$nextTick(() => this.measureStatsSheetBodyHeight());
    },
    measureStatsSheetBodyHeight() {
      if (!this.statsSheetOpen) return;
      const query = uni.createSelectorQuery().in(this);
      query.select('.plan-stats-sheet').boundingClientRect();
      query.select('.plan-stats-sheet-head').boundingClientRect();
      query.select('.plan-stats-sheet-footer').boundingClientRect();
      query.exec((rects) => {
        if (!this.statsSheetOpen) return;
        const [sheet, head, footer] = rects || [];
        if (!sheet || !head) return;
        const availableHeight = Math.floor(
          sheet.height - head.height - (footer ? footer.height : 0),
        );
        if (availableHeight > 0) {
          this.statsSheetBodyHeight = `${availableHeight}px`;
        }
      });
    },
    lockPageScroll() {
      // #ifdef H5
      if (this.sheetScrollLock) return;
      const pages = getCurrentPages();
      const current = pages && pages.length ? pages[pages.length - 1] : null;
      const page = current && current.$vm && current.$vm.$el && current.$vm.$el.closest
        ? current.$vm.$el.closest('uni-page') : null;
      const wrapper = page ? page.querySelector('uni-page-wrapper') : null;
      this.sheetScrollLock = {
        bodyOverflow: document.body.style.overflow,
        wrapperOverflow: wrapper ? wrapper.style.overflow : '',
        wrapperOverscroll: wrapper ? wrapper.style.overscrollBehavior : '',
      };
      document.body.style.overflow = 'hidden';
      if (wrapper) {
        wrapper.style.overflow = 'hidden';
        wrapper.style.overscrollBehavior = 'contain';
      }
      // #endif
    },
    unlockPageScroll() {
      // #ifdef H5
      const lock = this.sheetScrollLock;
      if (!lock) return;
      const pages = getCurrentPages();
      const current = pages && pages.length ? pages[pages.length - 1] : null;
      const page = current && current.$vm && current.$vm.$el && current.$vm.$el.closest
        ? current.$vm.$el.closest('uni-page') : null;
      const wrapper = page ? page.querySelector('uni-page-wrapper') : null;
      document.body.style.overflow = lock.bodyOverflow;
      if (wrapper) {
        wrapper.style.overflow = lock.wrapperOverflow;
        wrapper.style.overscrollBehavior = lock.wrapperOverscroll;
      }
      this.sheetScrollLock = null;
      // #endif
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
      const matchId = this.normalizeId(match?.matchId);
      if (!matchId) return;
      if (this.statsSheetOpen) this.closeStatsSheet();
      uni.navigateTo({ url: `/pages/dortmund/match/detail/detail?matchId=${matchId}` });
    },
    openMatchResult(match) {
      if (!match?.matchId) return;
      this.$refs.resultPopup && this.$refs.resultPopup.open(match);
    },
    handleMatchResultSaved() {
      this.refreshAll(false);
    },
    openCombinationDetail(combination) {
      const combinationId = this.normalizeId(combination?.combinationId);
      if (!combinationId) return;
      if (this.statsSheetOpen) this.closeStatsSheet();
      uni.navigateTo({
        url: `/pages/dortmund/return/detail/detail?combinationId=${combinationId}`,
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
