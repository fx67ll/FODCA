<template>
  <page-meta :page-style="pageMetaStyle"></page-meta>
  <view class="fx67ll-return-analysis-page">
    <view class="return-analysis-body">
      <view class="return-analysis-hero">
        <view class="return-analysis-hero-glow return-analysis-hero-glow-one" />
        <view class="return-analysis-hero-glow return-analysis-hero-glow-two" />
        <view class="return-analysis-hero-content">
          <text class="return-analysis-hero-kicker">ANALYSIS WORKBENCH</text>
          <view class="return-analysis-hero-title">
            <text class="return-analysis-hero-emoji">✨</text>
            <text>发起回报组合分析</text>
          </view>
          <text class="return-analysis-hero-desc">选择比赛与业务目标，提交后由后台异步分析并生成候选组合</text>
          <view class="return-analysis-hero-actions">
            <view class="return-analysis-hero-flow">
              <text>选择比赛</text>
              <text class="return-analysis-hero-arrow">→</text>
              <text>后台分析</text>
              <text class="return-analysis-hero-arrow">→</text>
              <text>批次结果</text>
            </view>
            <button class="return-analysis-hero-guide" @click="openBusinessConfig('rules')">
              <text class="return-analysis-hero-guide-icon">📘</text>
              <text>业务配置说明</text>
            </button>
          </view>
        </view>
        <view class="return-analysis-hero-mark">
          <uni-icons type="compose" color="#ffffff" size="34" />
          <view class="return-analysis-hero-pulse" />
        </view>
      </view>

      <view class="return-analysis-card return-analysis-reveal" style="animation-delay: 30ms">
        <view class="return-analysis-section-head">
          <text class="return-analysis-step">01</text>
          <view class="return-analysis-section-copy">
            <text class="return-analysis-section-title">分析模式</text>
            <text class="return-analysis-section-desc">AI 模式会结合检索证据分析，主观模式沿用当前有效倍率的人工权重</text>
          </view>
        </view>
        <view class="return-analysis-mode-grid">
          <view v-for="option in modeOptions" :key="option.value" class="return-analysis-mode-card"
            :class="[option.tone, { 'is-active': form.generationMode === option.value }]"
            @click="selectGenerationMode(option.value)">
            <view class="return-analysis-mode-icon">{{ option.icon }}</view>
            <view class="return-analysis-mode-copy">
              <text class="return-analysis-mode-title">{{ option.label }}</text>
              <text class="return-analysis-mode-desc">{{ option.description }}</text>
            </view>
            <view class="return-analysis-mode-check">
              <uni-icons v-if="form.generationMode === option.value" type="checkmarkempty" size="13" color="#ffffff" />
            </view>
          </view>
        </view>
      </view>

      <view class="return-analysis-card return-analysis-reveal" style="animation-delay: 80ms">
        <view class="return-analysis-section-head">
          <text class="return-analysis-step">02</text>
          <view class="return-analysis-section-copy">
            <text class="return-analysis-section-title">金额目标</text>
            <text class="return-analysis-section-desc">基础金额与目标金额均为必填，最多保留两位小数</text>
          </view>
          <text class="return-analysis-section-tag">必填</text>
        </view>
        <view class="return-analysis-amount-grid">
          <view class="return-analysis-field">
            <view class="return-analysis-label-row">
              <text class="return-analysis-label">基础金额</text>
              <text class="return-analysis-label-hint">本次投入</text>
            </view>
            <view class="return-analysis-input-shell">
              <text class="return-analysis-currency">¥</text>
              <input class="return-analysis-input" type="digit" :value="form.inputAmount" maxlength="15"
                placeholder="如 100.00" @input="handleAmountInput('inputAmount', $event)" />
              <text class="return-analysis-unit">元</text>
            </view>
          </view>
          <view class="return-analysis-amount-link">
            <uni-icons type="right" size="13" color="#76a488" />
          </view>
          <view class="return-analysis-field">
            <view class="return-analysis-label-row">
              <text class="return-analysis-label">目标金额</text>
              <text class="return-analysis-label-hint">期望达成</text>
            </view>
            <view class="return-analysis-input-shell">
              <text class="return-analysis-currency">¥</text>
              <input class="return-analysis-input" type="digit" :value="form.targetAmount" maxlength="15"
                placeholder="如 300.00" @input="handleAmountInput('targetAmount', $event)" />
              <text class="return-analysis-unit">元</text>
            </view>
          </view>
        </view>
        <view class="return-analysis-amount-preview" :class="{ 'is-ready': amountPreviewReady }">
          <text class="return-analysis-preview-icon">📈</text>
          <text>{{ amountPreviewText }}</text>
        </view>
      </view>

      <view class="return-analysis-card return-analysis-reveal" style="animation-delay: 130ms">
        <view class="return-analysis-section-head">
          <text class="return-analysis-step">03</text>
          <view class="return-analysis-section-copy">
            <text class="return-analysis-section-title">比赛池</text>
            <text class="return-analysis-section-desc">仅可选择状态正常且存在当前有效倍率的比赛，最多 23 场</text>
          </view>
          <text class="return-analysis-section-tag" :class="{ 'is-ready': selectedMatches.length > 0 }">
            {{ selectedMatches.length }}/23
          </text>
        </view>
        <button class="return-analysis-select-btn" @click="openMatchPicker">
          <uni-icons type="plusempty" size="15" color="#ffffff" />
          <text>{{ selectedMatches.length ? '继续选择比赛' : '选择比赛' }}</text>
        </button>
        <view v-if="selectedMatches.length" class="return-analysis-selected-list">
          <view v-for="(match, index) in selectedMatchViews" :key="match.matchId" class="return-analysis-selected-item"
            :style="{ animationDelay: `${index * 35}ms` }">
            <view class="return-analysis-selected-index">{{ index + 1 }}</view>
            <view class="return-analysis-selected-copy">
              <text class="return-analysis-selected-title">{{ match._title }}</text>
              <text class="return-analysis-selected-meta">{{ match._meta }}</text>
            </view>
            <button class="return-analysis-selected-remove" @click="removeSelectedMatch(match.matchId)">
              <uni-icons type="closeempty" size="15" color="#7f9187" />
            </button>
          </view>
        </view>
        <view v-else class="return-analysis-empty">
          <text class="return-analysis-empty-icon">⚽</text>
          <text class="return-analysis-empty-title">尚未选择比赛</text>
          <text class="return-analysis-empty-desc">至少选择 1 场，系统才会建立本次分析任务</text>
        </view>
      </view>

      <view class="return-analysis-card return-analysis-reveal" style="animation-delay: 180ms">
        <view class="return-analysis-section-head">
          <text class="return-analysis-step">04</text>
          <view class="return-analysis-section-copy">
            <text class="return-analysis-section-title">组合偏好</text>
            <text class="return-analysis-section-desc">偏好仅作为组合策略提示，不改变金额、倍率与回报计算</text>
          </view>
        </view>
        <view class="return-analysis-preference-grid">
          <view v-for="option in preferenceOptions" :key="option.value" class="return-analysis-preference-card"
            :class="[option.toneClass, { 'is-active': form.preferenceCode === option.value }]"
            @click="selectPreference(option.value)">
            <text class="return-analysis-preference-icon">{{ option.icon }}</text>
            <view class="return-analysis-preference-copy">
              <text class="return-analysis-preference-title">{{ option.label }}</text>
              <text class="return-analysis-preference-desc">{{ option.description }}</text>
            </view>
            <uni-icons v-if="form.preferenceCode === option.value" type="checkmarkempty" size="15" color="#1e8f57" />
          </view>
        </view>

        <view class="return-analysis-dimension-panel">
          <view class="return-analysis-dimension-head">
            <view class="return-analysis-dimension-heading">
              <text class="return-analysis-dimension-title">高级组合维度</text>
              <text class="return-analysis-dimension-desc">逐项组合风险、结构、投入与回报意图；调整任一项后自动切换为自定义</text>
            </view>
            <text class="return-analysis-preference-badge" :class="preferenceBadgeToneClass">{{ preferenceLabel
              }}</text>
          </view>
          <view v-for="group in preferenceDimensionViews" :key="group.key" class="return-analysis-dimension-group">
            <view class="return-analysis-dimension-label-row">
              <text class="return-analysis-dimension-label">{{ group.label }}</text>
              <text class="return-analysis-dimension-selected">{{ group.selectedDescription }}</text>
            </view>
            <view class="return-analysis-dimension-options" :class="group.optionGridClass">
              <view v-for="option in group.options" :key="option.value" class="return-analysis-dimension-option"
                :class="[option.toneClass, { 'is-active': group.selectedValue === option.value }]"
                @click="selectPreferenceDimension(group.key, option.value)">
                <text>{{ option.label }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="return-analysis-card return-analysis-reveal" style="animation-delay: 230ms">
        <view class="return-analysis-section-head">
          <text class="return-analysis-step">05</text>
          <view class="return-analysis-section-copy">
            <text class="return-analysis-section-title">分析配置</text>
            <text class="return-analysis-section-desc">控制候选规模、倍率输入口径与多模型交叉复核方式</text>
          </view>
          <text class="return-analysis-section-tag">内部系统</text>
        </view>
        <view class="return-analysis-advanced return-analysis-analysis-config">
          <view class="return-analysis-config-row">
            <view class="return-analysis-config-copy">
              <text class="return-analysis-config-title">候选数量</text>
              <text class="return-analysis-config-desc">{{ candidateModeDescription }}</text>
            </view>
            <view class="return-analysis-segment">
              <view class="return-analysis-segment-item" :class="{ 'is-active': candidateMode === 'auto' }"
                @click="selectCandidateMode('auto')">弹性</view>
              <view class="return-analysis-segment-item" :class="{ 'is-active': candidateMode === 'fixed' }"
                @click="selectCandidateMode('fixed')">固定</view>
            </view>
          </view>
          <view v-if="candidateMode === 'fixed'" class="return-analysis-stepper">
            <button class="return-analysis-stepper-btn" :disabled="candidateCount <= 1"
              @click="changeCandidateCount(-1)">
              <text>−</text>
            </button>
            <view class="return-analysis-stepper-value">
              <text class="return-analysis-stepper-number">{{ candidateCount }}</text>
              <text class="return-analysis-stepper-label">条候选</text>
            </view>
            <button class="return-analysis-stepper-btn" :disabled="candidateCount >= 10"
              @click="changeCandidateCount(1)">
              <text>＋</text>
            </button>
          </view>
          <view class="return-analysis-config-row is-switch-row">
            <view class="return-analysis-config-copy">
              <text class="return-analysis-config-title">隐藏真实倍率</text>
              <text class="return-analysis-config-desc">默认隐藏；开启后向分析链路发送占位倍率，后端仍使用真实倍率复算</text>
            </view>
            <view class="return-analysis-switch" :class="{ 'is-on': form.hideOdds }" @click="toggleHideOdds">
              <view class="return-analysis-switch-thumb" />
            </view>
          </view>
          <view class="return-analysis-cross-card"
            :class="{ 'is-active': form.crossVerificationEnabled, 'is-unavailable': !crossVerificationCapability.available }">
            <view class="return-analysis-cross-head">
              <view class="return-analysis-cross-mark">🧠</view>
              <view class="return-analysis-config-copy">
                <text class="return-analysis-config-title">多模型交叉复核</text>
                <text class="return-analysis-config-desc">{{ crossVerificationDescription }}</text>
              </view>
              <view class="return-analysis-switch"
                :class="{ 'is-on': form.crossVerificationEnabled, 'is-disabled': !crossVerificationCapability.available || submitting }"
                @click="toggleCrossVerification">
                <view class="return-analysis-switch-thumb" />
              </view>
            </view>
            <view v-if="form.crossVerificationEnabled && crossVerificationCapability.available"
              class="return-analysis-cross-stepper">
              <text class="return-analysis-cross-stepper-label">参与模型数</text>
              <view class="return-analysis-cross-stepper-control">
                <button class="return-analysis-cross-step-btn"
                  :disabled="form.verificationModelCount <= crossVerificationCapability.minModels"
                  @click="changeVerificationModelCount(-1)">−</button>
                <text class="return-analysis-cross-step-number">{{ form.verificationModelCount }}</text>
                <button class="return-analysis-cross-step-btn"
                  :disabled="form.verificationModelCount >= crossVerificationCapability.maxModels"
                  @click="changeVerificationModelCount(1)">＋</button>
              </view>
              <text class="return-analysis-cross-stepper-hint">{{ crossVerificationRangeText }}</text>
            </view>
            <view v-else class="return-analysis-cross-hint-row">
              <text class="return-analysis-cross-hint-icon">{{ crossVerificationCapability.available ? 'ℹ️' : '⚠️'
                }}</text>
              <text class="return-analysis-cross-hint">{{ crossVerificationHint }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="return-analysis-card return-analysis-reveal" style="animation-delay: 280ms">
        <view class="return-analysis-section-head">
          <text class="return-analysis-step">06</text>
          <view class="return-analysis-section-copy">
            <text class="return-analysis-section-title">补充业务目标</text>
            <text class="return-analysis-section-desc">只追加本次分析意图，不覆盖系统固定约束</text>
          </view>
          <view class="return-analysis-guide-link" @click="openBusinessConfig('presets')">
            <text class="return-analysis-guide-link-icon">💡</text>
            <text>常用说明</text>
          </view>
        </view>

        <view class="return-analysis-objective-summary">
          <view class="return-analysis-objective-summary-copy">
            <text class="return-analysis-objective-summary-title">
              已选 {{ filledSupplementaryObjectiveCount }} / {{ supplementaryObjectiveLimit }} 条补充目标
            </text>
            <text class="return-analysis-objective-summary-desc">{{ objectiveSummaryHint }}</text>
          </view>
          <view class="return-analysis-objective-meter">
            <view class="return-analysis-objective-meter-fill" :style="{ width: objectiveUsagePercent + '%' }" />
          </view>
        </view>

        <view class="return-analysis-preset-heading-row">
          <text class="return-analysis-preset-heading">常用补充目标</text>
          <text class="return-analysis-preset-heading-hint">点击快捷填入，再次点击撤销</text>
        </view>
        <scroll-view scroll-x class="return-analysis-preset-scroll" :show-scrollbar="false">
          <view class="return-analysis-preset-track">
            <view v-for="preset in quickObjectivePresetViews" :key="preset.id" class="return-analysis-preset-chip"
              :class="{ 'is-active': preset._active, 'is-gpt': preset.isGpt, 'is-pulse': presetPulseId === preset.id }"
              @click="toggleQuickObjectivePreset(preset)">
              <text class="return-analysis-preset-chip-icon">{{ preset.icon }}</text>
              <text class="return-analysis-preset-chip-label">{{ preset.label }}</text>
              <text class="return-analysis-preset-chip-action">{{ preset._active ? '✓' : '+' }}</text>
            </view>
          </view>
        </scroll-view>

        <view class="return-analysis-objective-list">
          <view v-for="(item, index) in form.supplementaryObjectives" :key="index"
            class="return-analysis-objective-item">
            <view class="return-analysis-objective-item-head">
              <text class="return-analysis-objective-index">自定义目标 {{ index + 1 }}</text>
              <text class="return-analysis-objective-length">{{ item.length }}/{{ objectiveMaxSingleLength }}</text>
            </view>
            <view class="return-analysis-objective-input-wrap">
              <textarea class="return-analysis-objective-input" auto-height :maxlength="objectiveMaxSingleLength"
                :value="item" :placeholder="objectivePlaceholder" @input="handleObjectiveInput(index, $event)" />
              <view class="return-analysis-objective-remove" @click="removeSupplementaryObjective(index)">
                <uni-icons type="trash" size="16" color="#b45a63" />
              </view>
            </view>
          </view>
          <view v-if="!form.supplementaryObjectives.length" class="return-analysis-objective-empty">
            <text>尚未添加自定义业务目标，可直接选择上方常用目标或点击下方按钮添加。</text>
          </view>
          <button class="return-analysis-objective-add"
            :disabled="form.supplementaryObjectives.length >= supplementaryObjectiveLimit"
            @click="addSupplementaryObjective">
            <uni-icons type="plusempty" size="14" color="#1f9359" />
            <text>添加自定义业务目标（{{ form.supplementaryObjectives.length }}/{{ supplementaryObjectiveLimit }}）</text>
          </button>
        </view>

        <view v-if="supplementaryObjectiveConflict" class="return-analysis-objective-conflict">
          <text class="return-analysis-objective-conflict-icon">⚠️</text>
          <text>{{ supplementaryObjectiveConflict }}</text>
        </view>
        <view class="return-analysis-objective-footnote">
          <text class="return-analysis-objective-footnote-text">当前同时执行 {{ displayedPredefinedObjectives.length }}
            条系统固定业务目标，补充目标不会覆盖固定约束。</text>
          <text class="return-analysis-objective-footnote-link" @click="openBusinessConfig('rules')">查看固定配置 →</text>
        </view>
      </view>

      <view class="return-analysis-tip-card">
        <text class="return-analysis-tip-icon">💡</text>
        <view class="return-analysis-tip-copy">
          <text class="return-analysis-tip-title">提交后无需停留</text>
          <text>批次会在后台排队执行。返回历史批次可查看处理状态；完成后可查看候选组合数量与指标摘要。</text>
        </view>
      </view>
      <view class="return-analysis-bottom-space" />
    </view>

    <view class="return-analysis-footer">
      <button class="return-analysis-footer-btn is-cancel" :disabled="submitting" @click="goBack">取消</button>
      <button class="return-analysis-footer-btn is-submit" :disabled="submitting || matchesLoading" @click="submitForm">
        <uni-icons :type="submitting ? 'loop' : 'checkmarkempty'" size="17" color="#ffffff"
          :class="{ 'return-analysis-spin': submitting }" />
        <text>{{ submitting ? '正在提交…' : '提交内部系统分析' }}</text>
      </button>
    </view>

    <view v-if="matchPickerOpen" class="return-match-picker-mask" @click="closeMatchPicker">
      <view class="return-match-picker-sheet" @click.stop>
        <view class="return-match-picker-head">
          <view class="return-match-picker-heading">
            <text class="return-match-picker-kicker">MATCH POOL</text>
            <text class="return-match-picker-title">选择分析比赛</text>
            <text class="return-match-picker-desc">已选 {{ pickerSelection.length }} 场，点击卡片切换选择</text>
          </view>
          <button class="return-match-picker-close" @click="closeMatchPicker">
            <uni-icons type="closeempty" size="19" color="#60756a" />
          </button>
        </view>
        <view class="return-match-picker-filter">
          <view class="return-match-picker-filter-top">
            <view class="return-match-picker-modes">
              <view v-for="mode in pickerFilterModes" :key="mode.value" class="return-match-picker-mode"
                :class="{ 'is-active': pickerFilterMode === mode.value }" @click="selectPickerFilterMode(mode.value)">
                <text class="return-match-picker-mode-icon">{{ mode.icon }}</text>
                <text>{{ mode.label }}</text>
              </view>
            </view>
            <button class="return-match-picker-all" :class="{ 'is-disabled': !filteredPickerMatches.length }"
              @click="toggleSelectAllVisible">
              {{ pickerAllVisibleSelected ? '取消全选' : '全选可见' }}
            </button>
          </view>
          <view v-if="pickerFilterMode === 'keyword'" class="return-match-picker-search-box is-full">
            <uni-icons type="search" size="16" color="#7f9487" />
            <input :value="matchKeyword" class="return-match-picker-search-input" placeholder="搜索比赛编号或球队"
              confirm-type="search" @input="handlePickerKeywordInput" @confirm="triggerPickerKeywordSearch" />
            <view v-if="matchKeyword" class="return-match-picker-search-clear" @click.stop="clearPickerKeyword">
              <uni-icons type="clear" size="14" color="#7f9487" />
            </view>
          </view>
          <view v-else class="return-match-picker-time-panel">
            <view class="return-match-picker-range-row">
              <text class="return-match-picker-range-label">开始</text>
              <picker class="return-match-picker-range-picker is-date" mode="date" :value="pickerBeginDate"
                @change="onPickerBeginDateChange">
                <view class="return-match-picker-range-pill" :class="{ 'is-error': pickerTimeRangeError }">
                  <uni-icons type="calendar" size="14" color="#2ecc71" />
                  <text class="return-match-picker-range-value">{{ pickerBeginDate || '开始日期' }}</text>
                </view>
              </picker>
              <picker class="return-match-picker-range-picker is-clock" mode="multiSelector" :range="pickerClockColumns"
                :value="pickerBeginClockIndexes" @change="onPickerBeginClockChange">
                <view class="return-match-picker-range-pill is-clock" :class="{ 'is-error': pickerTimeRangeError }">
                  <uni-icons type="clock" size="14" color="#2ecc71" />
                  <text class="return-match-picker-range-value">{{ pickerBeginClock }}</text>
                </view>
              </picker>
            </view>
            <view class="return-match-picker-range-row">
              <text class="return-match-picker-range-label">结束</text>
              <picker class="return-match-picker-range-picker is-date" mode="date" :value="pickerEndDate"
                @change="onPickerEndDateChange">
                <view class="return-match-picker-range-pill" :class="{ 'is-error': pickerTimeRangeError }">
                  <uni-icons type="calendar" size="14" color="#2ecc71" />
                  <text class="return-match-picker-range-value">{{ pickerEndDate || '结束日期' }}</text>
                </view>
              </picker>
              <picker class="return-match-picker-range-picker is-clock" mode="multiSelector" :range="pickerClockColumns"
                :value="pickerEndClockIndexes" @change="onPickerEndClockChange">
                <view class="return-match-picker-range-pill is-clock" :class="{ 'is-error': pickerTimeRangeError }">
                  <uni-icons type="clock" size="14" color="#2ecc71" />
                  <text class="return-match-picker-range-value">{{ pickerEndClock }}</text>
                </view>
              </picker>
            </view>
            <view class="return-match-picker-range-meta">
              <text v-if="pickerTimeRangeError" class="return-match-picker-range-error">
                ⚠️ {{ pickerTimeRangeError }}
              </text>
              <text v-else class="return-match-picker-range-hint">
                默认当前时刻至未来 {{ matchSelectionWindowDays }} 天 · 仅未开赛可选
              </text>
              <button class="return-match-picker-range-reset" @click="resetPickerTimeRange">恢复默认</button>
            </view>
          </view>
        </view>
        <scroll-view scroll-y class="return-match-picker-body" :style="{ height: pickerBodyHeight }"
          lower-threshold="100" @scrolltolower="loadMorePickerMatches">
          <view v-if="matchesLoading" class="return-match-picker-state">
            <view class="return-match-picker-loading" />
            <text>{{ pickerFilterMode === 'time' ? '正在按时间范围读取比赛…' : '正在读取可用比赛…' }}</text>
          </view>
          <view v-else-if="!filteredPickerMatches.length" class="return-match-picker-state">
            <text class="return-match-picker-state-icon">{{ pickerFilterMode === 'time' ? '🗓️' : '🔎' }}</text>
            <text>{{ pickerEmptyTitle }}</text>
            <text class="return-match-picker-state-desc">{{ pickerEmptyDescription }}</text>
          </view>
          <view v-else class="return-match-picker-list">
            <view v-for="(match, index) in filteredPickerMatches" :key="match.matchId" class="return-match-picker-item"
              :class="{ 'is-selected': match._selected }" :style="{ animationDelay: `${Math.min(index, 8) * 28}ms` }"
              @click="togglePickerMatch(match)">
              <view class="return-match-picker-main">
                <view class="return-match-picker-item-head">
                  <view class="return-match-picker-item-tags">
                    <text class="return-match-picker-code">{{ match.matchCode || '比赛' }}</text>
                  </view>
                  <text class="return-match-picker-time">{{ match._time }}</text>
                </view>
                <text class="return-match-picker-title">{{ match._title }}</text>
                <text class="return-match-picker-meta">{{ match._meta }}</text>
              </view>
              <view class="return-match-picker-check">
                <uni-icons v-if="match._selected" type="checkmarkempty" size="13" color="#ffffff" />
              </view>
            </view>
          </view>
          <view v-if="!matchesLoading && filteredPickerMatches.length" class="return-match-picker-more"
            :class="{ 'is-action': pickerMatchesHasMore && !pickerMatchesLoadingMore }"
            @click="loadMorePickerMatches">
            <view v-if="pickerMatchesLoadingMore" class="return-match-picker-more-spinner" />
            <text v-if="pickerMatchesLoadingMore">正在加载更多比赛…</text>
            <text v-else-if="pickerMatchesHasMore">上滑或点击加载更多</text>
            <text v-else>已加载全部可用比赛</text>
          </view>
        </scroll-view>
        <view class="return-match-picker-footer">
          <button class="return-match-picker-cancel" @click="closeMatchPicker">取消</button>
          <button class="return-match-picker-confirm" :class="{ 'is-disabled': matchesLoading }"
            :disabled="matchesLoading" @click="confirmMatchPicker">
            确定选择（{{ pickerSelection.length }}）
          </button>
        </view>
      </view>
    </view>

    <view v-if="configSheetOpen" class="return-match-picker-mask return-config-mask" @click="closeBusinessConfig">
      <view class="return-match-picker-sheet return-config-sheet" @click.stop>
        <view class="return-config-head">
          <view class="return-config-heading">
            <text class="return-config-kicker">BUSINESS GUIDE</text>
            <text class="return-config-title">业务配置说明</text>
            <text class="return-config-desc">固定业务边界与常用业务说明，点击预设可直接加入本次分析</text>
          </view>
          <button class="return-match-picker-close" @click="closeBusinessConfig">
            <uni-icons type="closeempty" size="19" color="#60756a" />
          </button>
        </view>
        <view class="return-config-tabs">
          <view v-for="tab in businessConfigTabs" :key="tab.key" class="return-config-tab"
            :class="{ 'is-active': businessConfigTab === tab.key }" @click="selectBusinessConfigTab(tab.key)">
            <text class="return-config-tab-icon">{{ tab.icon }}</text>
            <text class="return-config-tab-label">{{ tab.label }}</text>
          </view>
        </view>
        <scroll-view scroll-y class="return-config-body" :style="{ height: configBodyHeight }">
          <view v-if="businessConfigTab === 'rules'" class="return-config-panel">
            <view class="return-config-banner">
              <text class="return-config-banner-icon">📘</text>
              <view class="return-config-banner-copy">
                <text class="return-config-banner-title">硬编码业务配置说明</text>
                <text class="return-config-banner-desc">以下边界由前端约束与后端校验共同执行，移动端仅开放内部系统分析。</text>
              </view>
            </view>
            <view v-for="(guide, index) in businessConfigGuides" :key="guide.key" class="return-config-guide"
              :style="{ animationDelay: `${Math.min(index, 7) * 35}ms` }">
              <view class="return-config-guide-head">
                <view class="return-config-guide-icon" :class="guide.toneClass">{{ guide.icon }}</view>
                <text class="return-config-guide-title">{{ guide.title }}</text>
                <text class="return-config-guide-tag">{{ guide.tag }}</text>
              </view>
              <text class="return-config-guide-desc">{{ guide.description }}</text>
              <view v-for="hint in guide.hints" :key="hint" class="return-config-guide-hint-row">
                <text class="return-config-guide-dot">•</text>
                <text class="return-config-guide-hint">{{ hint }}</text>
              </view>
            </view>
            <view class="return-config-objectives">
              <view class="return-config-objectives-head">
                <view class="return-config-objectives-heading">
                  <text class="return-config-objectives-title">系统固定业务目标</text>
                  <text class="return-config-objectives-desc">由后端下发的只读强制约束，始终优先于补充目标</text>
                </view>
                <text class="return-config-objectives-count">{{ displayedPredefinedObjectives.length }} 条</text>
              </view>
              <view v-for="(objective, index) in displayedPredefinedObjectives" :key="index"
                class="return-config-objective-item">
                <text class="return-config-objective-index">{{ index + 1 }}</text>
                <text class="return-config-objective-text">{{ objective }}</text>
              </view>
            </view>
          </view>

          <view v-else class="return-config-panel">
            <view class="return-config-banner is-preset">
              <text class="return-config-banner-icon">🤖</text>
              <view class="return-config-banner-copy">
                <text class="return-config-banner-title">常用业务说明 · GPT 优先</text>
                <text class="return-config-banner-desc">首项预设优先使用 OpenAI GPT-5 及更新模型完成证据检索与分析；点击加入或移除后会同步到页面补充目标。</text>
              </view>
            </view>
            <view class="return-config-preset-list">
              <view v-for="(preset, index) in quickObjectivePresetViews" :key="preset.id"
                class="return-config-preset-card"
                :class="{ 'is-active': preset._active, 'is-gpt': preset.isGpt, 'is-pulse': presetPulseId === preset.id }"
                :style="{ animationDelay: `${Math.min(index, 7) * 35}ms` }">
                <view class="return-config-preset-head">
                  <view class="return-config-preset-icon">{{ preset.icon }}</view>
                  <view class="return-config-preset-heading">
                    <view class="return-config-preset-title-row">
                      <text class="return-config-preset-title">{{ preset.label }}</text>
                      <text v-if="preset.badge" class="return-config-preset-badge">{{ preset.badge }}</text>
                    </view>
                    <text class="return-config-preset-category">{{ preset.category }}</text>
                  </view>
                  <view class="return-config-preset-action" :class="{ 'is-active': preset._active }"
                    @click="toggleQuickObjectivePreset(preset)">
                    <text>{{ preset._active ? '已加入' : '加入' }}</text>
                  </view>
                </view>
                <text class="return-config-preset-text">{{ preset.text }}</text>
              </view>
            </view>
          </view>
        </scroll-view>
        <view class="return-config-footer">
          <view class="return-config-footer-copy">
            <text class="return-config-footer-value">{{ filledSupplementaryObjectiveCount }}/{{
              supplementaryObjectiveLimit }}</text>
            <text class="return-config-footer-label">已选补充目标</text>
          </view>
          <button class="return-config-footer-btn" @click="closeBusinessConfig">完成</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getMatchList } from '@/api/fx67ll/dortmund/match';
import {
  getReturnAnalysisBusinessObjectives,
  getReturnAnalysisCrossVerificationCapability,
  startReturnAnalysis,
} from '@/api/fx67ll/dortmund/return';
import {
  AMOUNT_PATTERN,
  BUSINESS_CONFIG_GUIDES,
  DEFAULT_PREFERENCE_CODE,
  DEFAULT_PREFERENCE_DIMENSIONS,
  PREFERENCE_CUSTOM_CODE,
  PREDEFINED_BUSINESS_OBJECTIVES,
  PREFERENCE_DIMENSION_GROUPS,
  PREFERENCE_OPTIONS,
  RETURN_ANALYSIS_LIMITS,
  SUPPLEMENTARY_OBJECTIVE_PRESETS,
  buildPredefinedBusinessObjectives,
  cleanObjectiveText,
  getPreferenceDimensions,
  getPreferenceLabel,
  isCandidateCountObjective,
  normalizeObjectiveKey,
  resolvePreferenceCode,
} from '@/pages/dortmund/common/returnAnalysis';

const MAX_ANALYSIS_MATCHES = RETURN_ANALYSIS_LIMITS.maxAnalysisMatches;
const MAX_BUSINESS_AMOUNT = RETURN_ANALYSIS_LIMITS.maxBusinessAmount;
const MAX_CANDIDATE_COUNT = RETURN_ANALYSIS_LIMITS.maxCandidateCount;
const MAX_SUPPLEMENTARY_OBJECTIVES = RETURN_ANALYSIS_LIMITS.maxSupplementaryObjectives;
const MAX_SUPPLEMENTARY_LENGTH = RETURN_ANALYSIS_LIMITS.maxSupplementaryLength;
const MAX_SUPPLEMENTARY_TOTAL_LENGTH = RETURN_ANALYSIS_LIMITS.maxSupplementaryTotalLength;
const MATCH_SELECTION_WINDOW_DAYS = RETURN_ANALYSIS_LIMITS.matchSelectionWindowDays;
const PICKER_MATCH_PAGE_SIZE = 30;
const PICKER_SEARCH_DEBOUNCE_MS = 300;

const MODE_OPTIONS = [
  {
    value: 'A',
    label: 'AI 模式',
    description: '由模型结合比赛信息与检索证据独立评估',
    icon: '🤖',
    tone: 'is-ai',
  },
  {
    value: 'S',
    label: '主观模式',
    description: '沿用当前有效倍率的人工权重，不执行平台检索',
    icon: '🧭',
    tone: 'is-subjective',
  },
];

const PICKER_FILTER_MODES = [
  { value: 'keyword', label: '关键词', icon: '🔎' },
  { value: 'time', label: '时间范围', icon: '🗓️' },
];

function normalizeMatchTime(value) {
  if (!value) return '时间待定';
  return String(value).replace('T', ' ').slice(0, 16);
}

function padDateTimePart(value) {
  return String(value).padStart(2, '0');
}

function formatLocalDateTime(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${padDateTimePart(date.getMonth() + 1)}-${padDateTimePart(date.getDate())} ${padDateTimePart(date.getHours())}:${padDateTimePart(date.getMinutes())}:${padDateTimePart(date.getSeconds())}`;
}

function parseMatchTimestamp(value) {
  const normalized = String(value || '').trim().replace('T', ' ').replace(/-/g, '/');
  if (!normalized) return NaN;
  return new Date(normalized).getTime();
}

function normalizeClockIndexes(indexes, fallback) {
  const values = Array.isArray(indexes) && indexes.length >= 3 ? indexes : fallback;
  return [
    Math.min(23, Math.max(0, Number(values[0]) || 0)),
    Math.min(59, Math.max(0, Number(values[1]) || 0)),
    Math.min(59, Math.max(0, Number(values[2]) || 0)),
  ];
}

function clockTextToIndexes(clock) {
  return normalizeClockIndexes(String(clock || '00:00:00').split(':'), [0, 0, 0]);
}

function formatClockIndexes(indexes) {
  return normalizeClockIndexes(indexes, [0, 0, 0]).map(padDateTimePart).join(':');
}

function createClientRequestId() {
  return `app-ret-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default {
  data() {
    return {
      modeOptions: MODE_OPTIONS,
      preferenceOptions: PREFERENCE_OPTIONS,
      businessConfigGuides: BUSINESS_CONFIG_GUIDES,
      quickObjectivePresets: SUPPLEMENTARY_OBJECTIVE_PRESETS,
      businessConfigTabs: [
        { key: 'rules', label: '固定配置说明', icon: '📘' },
        { key: 'presets', label: '常用业务说明', icon: '💡' },
      ],
      form: {
        generationMode: 'A',
        inputAmount: '',
        targetAmount: '',
        preferenceCode: DEFAULT_PREFERENCE_CODE,
        preferenceDimensions: { ...DEFAULT_PREFERENCE_DIMENSIONS },
        hideOdds: true,
        crossVerificationEnabled: false,
        verificationModelCount: RETURN_ANALYSIS_LIMITS.defaultVerificationModels,
        supplementaryObjectives: [''],
      },
      candidateMode: 'auto',
      candidateCount: RETURN_ANALYSIS_LIMITS.defaultCandidateCount,
      predefinedObjectives: [...PREDEFINED_BUSINESS_OBJECTIVES],
      predefinedRequestId: 0,
      crossVerificationCapability: {
        available: false,
        minModels: RETURN_ANALYSIS_LIMITS.minVerificationModels,
        maxModels: RETURN_ANALYSIS_LIMITS.maxVerificationModels,
        configuredModels: 0,
      },
      objectiveMaxSingleLength: MAX_SUPPLEMENTARY_LENGTH,
      objectiveMaxTotalLength: MAX_SUPPLEMENTARY_TOTAL_LENGTH,
      objectivePlaceholder: '例如：优先选择主场优势明显的比赛',
      availableMatches: [],
      selectedMatches: [],
      keywordMatchesLoading: false,
      keywordMatchesLoadingMore: false,
      keywordMatchPageNum: 0,
      keywordMatchTotal: 0,
      keywordMatchHasMore: false,
      timeRangeMatchesLoading: false,
      timeRangeMatchesLoadingMore: false,
      timeRangeMatchPageNum: 0,
      timeRangeMatchTotal: 0,
      timeRangeMatchHasMore: false,
      keywordMatchRequestId: 0,
      timeRangeMatchRequestId: 0,
      timeRangeQueryBegin: '',
      timeRangeQueryEnd: '',
      pickerKeywordTimer: null,
      matchPickerOpen: false,
      pickerFilterModes: PICKER_FILTER_MODES,
      pickerFilterMode: 'keyword',
      matchKeyword: '',
      matchSelectionWindowDays: MATCH_SELECTION_WINDOW_DAYS,
      timeRangeMatches: [],
      pickerMatchPool: [],
      pickerBeginDate: '',
      pickerBeginClock: '00:00:00',
      pickerEndDate: '',
      pickerEndClock: '23:59:59',
      pickerBeginClockIndexes: [0, 0, 0],
      pickerEndClockIndexes: [23, 59, 59],
      pickerTimeRangeError: '',
      pickerSelection: [],
      pickerBodyHeight: '',
      configSheetOpen: false,
      configBodyHeight: '',
      businessConfigTab: 'rules',
      sheetScrollLock: null,
      presetPulseId: '',
      presetPulseTimer: null,
      submitting: false,
      requestFingerprint: '',
      clientRequestId: '',
    };
  },
  computed: {
    pageMetaStyle() {
      return this.matchPickerOpen || this.configSheetOpen ? 'overflow: hidden;' : '';
    },
    matchesLoading() {
      return this.pickerFilterMode === 'time' ? this.timeRangeMatchesLoading : this.keywordMatchesLoading;
    },
    pickerMatchesLoadingMore() {
      return this.pickerFilterMode === 'time'
        ? this.timeRangeMatchesLoadingMore : this.keywordMatchesLoadingMore;
    },
    pickerMatchesHasMore() {
      return this.pickerFilterMode === 'time' ? this.timeRangeMatchHasMore : this.keywordMatchHasMore;
    },
    pickerMatchesTotal() {
      return this.pickerFilterMode === 'time' ? this.timeRangeMatchTotal : this.keywordMatchTotal;
    },
    selectedMatchViews() {
      return this.selectedMatches.map((match) => this.buildMatchView(match));
    },
    filteredPickerMatches() {
      const rawSource = this.pickerFilterMode === 'time' ? this.timeRangeMatches : this.availableMatches;
      const source = Array.isArray(rawSource) ? rawSource : [];
      return source
        .filter((match) => match && match.matchId && this.isPickerMatchSelectable(match))
        .map((match) => ({
          ...this.buildMatchView(match),
          _selected: this.pickerSelection.includes(match.matchId),
        }));
    },
    pickerAllVisibleSelected() {
      const rows = this.filteredPickerMatches;
      return rows.length > 0 && rows.every((match) => match._selected);
    },
    pickerClockColumns() {
      return [
        Array.from({ length: 24 }, (_, index) => padDateTimePart(index)),
        Array.from({ length: 60 }, (_, index) => padDateTimePart(index)),
        Array.from({ length: 60 }, (_, index) => padDateTimePart(index)),
      ];
    },
    pickerEmptyTitle() {
      return this.pickerFilterMode === 'time' ? '当前时间范围没有可用比赛' : '没有匹配的比赛';
    },
    pickerEmptyDescription() {
      return this.pickerFilterMode === 'time'
        ? '请调整时间范围或恢复默认窗口，仅展示尚未开赛且存在当前有效倍率的比赛'
        : '请调整关键字，或先在比赛记录中维护有效倍率';
    },
    amountPreviewReady() {
      const input = Number(this.form.inputAmount);
      const target = Number(this.form.targetAmount);
      return Number.isFinite(input) && input > 0 && Number.isFinite(target) && target > 0;
    },
    amountPreviewText() {
      if (!this.amountPreviewReady) {
        return '填写两项金额后，这里会显示目标相对基础金额的倍率参考。';
      }
      return `目标约为基础金额的 ${(Number(this.form.targetAmount) / Number(this.form.inputAmount)).toFixed(2)} 倍`;
    },
    candidateModeDescription() {
      if (this.candidateMode === 'fixed') {
        return `本次要求生成 ${this.candidateCount} 条候选组合`;
      }
      return `沿用 1–${MAX_CANDIDATE_COUNT} 条弹性候选，由分析结果质量决定`;
    },
    preferenceLabel() {
      return getPreferenceLabel(this.form.preferenceCode);
    },
    preferenceBadgeToneClass() {
      const option = PREFERENCE_OPTIONS.find((item) => item.value === this.form.preferenceCode);
      if (option) {
        if (option.toneClass === 'is-warm') return 'is-success';
        if (option.toneClass === 'is-sky') return 'is-primary';
        if (option.toneClass === 'is-rose') return 'is-danger';
        return 'is-success';
      }
      const riskLevel = (this.form.preferenceDimensions || {}).riskLevel;
      if (riskLevel === 'HIGH') return 'is-danger';
      if (riskLevel === 'LOW') return 'is-primary';
      return 'is-success';
    },
    preferenceDimensionViews() {
      const dimensions = this.form.preferenceDimensions || {};
      return PREFERENCE_DIMENSION_GROUPS.map((group) => {
        const selectedValue = dimensions[group.key];
        const selectedOption = group.options.find((item) => item.value === selectedValue) || group.options[0];
        return {
          ...group,
          selectedValue,
          selectedDescription: selectedOption ? selectedOption.description : '',
          optionGridClass: group.options.length >= 4 ? 'is-four' : 'is-three',
        };
      });
    },
    displayedPredefinedObjectives() {
      const candidateCount = this.candidateMode === 'fixed' ? Number(this.candidateCount) : null;
      return buildPredefinedBusinessObjectives(this.predefinedObjectives, candidateCount);
    },
    supplementaryObjectiveLimit() {
      return MAX_SUPPLEMENTARY_OBJECTIVES;
    },
    objectiveUsageLength() {
      return this.form.supplementaryObjectives.reduce(
        (total, item) => total + cleanObjectiveText(item).length,
        0,
      );
    },
    objectiveUsagePercent() {
      const percent = Math.round((this.objectiveUsageLength / MAX_SUPPLEMENTARY_TOTAL_LENGTH) * 100);
      return Math.max(0, Math.min(100, percent));
    },
    filledSupplementaryObjectiveCount() {
      return this.form.supplementaryObjectives.filter((item) => cleanObjectiveText(item)).length;
    },
    quickObjectiveAtLimit() {
      return this.filledSupplementaryObjectiveCount >= MAX_SUPPLEMENTARY_OBJECTIVES;
    },
    quickObjectivePresetViews() {
      const activeKeys = {};
      this.form.supplementaryObjectives.forEach((item) => {
        const key = normalizeObjectiveKey(item);
        if (key) activeKeys[key] = true;
      });
      return this.quickObjectivePresets.map((preset) => ({
        ...preset,
        _active: Boolean(activeKeys[normalizeObjectiveKey(preset.text)]),
      }));
    },
    supplementaryObjectiveConflict() {
      const predefinedKeys = new Set(
        this.displayedPredefinedObjectives.map((item) => normalizeObjectiveKey(item)),
      );
      const seen = new Map();
      const objectives = Array.isArray(this.form.supplementaryObjectives)
        ? this.form.supplementaryObjectives : [];
      let totalLength = 0;
      let filledCount = 0;
      for (let index = 0; index < objectives.length; index += 1) {
        const text = cleanObjectiveText(objectives[index]);
        if (!text) continue;
        filledCount += 1;
        if (text.length > MAX_SUPPLEMENTARY_LENGTH) {
          return `第 ${index + 1} 条补充目标不能超过 ${MAX_SUPPLEMENTARY_LENGTH} 个字符。`;
        }
        totalLength += text.length;
        const key = normalizeObjectiveKey(text);
        if (predefinedKeys.has(key) || isCandidateCountObjective(text)) {
          return `第 ${index + 1} 条与系统固定业务约束重复，请改为填写本次分析特有的补充要求。`;
        }
        if (seen.has(key)) {
          return `第 ${index + 1} 条与第 ${seen.get(key) + 1} 条补充目标重复，请合并或删除。`;
        }
        seen.set(key, index);
      }
      if (filledCount > MAX_SUPPLEMENTARY_OBJECTIVES) {
        return `补充业务目标最多填写 ${MAX_SUPPLEMENTARY_OBJECTIVES} 条。`;
      }
      if (totalLength > MAX_SUPPLEMENTARY_TOTAL_LENGTH) {
        return `补充业务目标合计不能超过 ${MAX_SUPPLEMENTARY_TOTAL_LENGTH} 个字符。`;
      }
      return '';
    },
    objectiveSummaryHint() {
      if (this.supplementaryObjectiveConflict) return '请先处理下方冲突提示';
      if (this.quickObjectiveAtLimit) return '已达到补充目标条数上限';
      return `合计 ${this.objectiveUsageLength}/${MAX_SUPPLEMENTARY_TOTAL_LENGTH} 字 · 每次点击预设立即生效`;
    },
    crossVerificationDescription() {
      if (!this.crossVerificationCapability.available) {
        return '当前可用模型不足，暂时无法开启交叉复核';
      }
      if (this.form.crossVerificationEnabled) {
        return `已启用，将由 ${this.form.verificationModelCount} 种模型分别检索与独立分析`;
      }
      return '同一批次由多个模型分别检索证据并独立分析，统一校验与去重';
    },
    crossVerificationHint() {
      if (!this.crossVerificationCapability.available) {
        return `已配置 ${this.crossVerificationCapability.configuredModels} 种可用模型，至少需要 2 种才能开启交叉复核`;
      }
      return '关闭时沿用主模型；任一参与模型失败时整批失败，避免结果失真';
    },
    crossVerificationRangeText() {
      const min = this.crossVerificationCapability.minModels || 2;
      const max = this.crossVerificationCapability.maxModels || 3;
      return `已配置 ${this.crossVerificationCapability.configuredModels} 种模型 · 可选 ${min}–${max} 种，数量越多耗时越长`;
    },
  },
  watch: {
    candidateMode() {
      this.loadPredefinedObjectives();
    },
    candidateCount() {
      if (this.candidateMode === 'fixed') {
        this.loadPredefinedObjectives();
      }
    },
  },
  onLoad() {
    this.loadAvailableMatches();
    this.loadPredefinedObjectives();
    this.loadCrossVerificationCapability();
  },
  onResize() {
    this.$nextTick(() => {
      if (this.matchPickerOpen) this.measureMatchPickerBodyHeight();
      if (this.configSheetOpen) this.measureConfigSheetBodyHeight();
    });
  },
  onUnload() {
    clearTimeout(this.presetPulseTimer);
    this.presetPulseTimer = null;
    if (this.pickerKeywordTimer) {
      clearTimeout(this.pickerKeywordTimer);
      this.pickerKeywordTimer = null;
    }
    this.keywordMatchRequestId += 1;
    this.timeRangeMatchRequestId += 1;
    this.unlockPageScroll();
  },
  methods: {
    buildMatchView(match) {
      const home = match.homeTeamName || '主队';
      const away = match.awayTeamName || '客队';
      return {
        ...match,
        _title: `${home} vs ${away}`,
        _time: normalizeMatchTime(match.matchTime),
        _meta: [match.matchCode, match.leagueName || match.seasonName].filter(Boolean).join(' · '),
      };
    },
    loadMorePickerMatches() {
      if (this.pickerFilterMode === 'time') {
        this.loadTimeRangeMatches(false);
      } else {
        this.loadAvailableMatches(false);
      }
    },
    handlePickerKeywordInput(event) {
      const value = event && event.detail ? event.detail.value : (event && event.target ? event.target.value : '');
      this.matchKeyword = String(value == null ? '' : value);
      if (this.pickerKeywordTimer) {
        clearTimeout(this.pickerKeywordTimer);
      }
      this.pickerKeywordTimer = setTimeout(() => {
        this.pickerKeywordTimer = null;
        if (this.matchPickerOpen && this.pickerFilterMode === 'keyword') {
          this.loadAvailableMatches(true);
        }
      }, PICKER_SEARCH_DEBOUNCE_MS);
    },
    triggerPickerKeywordSearch() {
      if (this.pickerKeywordTimer) {
        clearTimeout(this.pickerKeywordTimer);
        this.pickerKeywordTimer = null;
      }
      if (this.matchPickerOpen && this.pickerFilterMode === 'keyword') {
        this.loadAvailableMatches(true);
      }
    },
    clearPickerKeyword() {
      this.matchKeyword = '';
      this.triggerPickerKeywordSearch();
    },
    cancelPickerModeRequest(mode) {
      if (mode === 'time') {
        this.timeRangeMatchRequestId += 1;
        this.timeRangeMatchesLoading = false;
        this.timeRangeMatchesLoadingMore = false;
      } else {
        this.keywordMatchRequestId += 1;
        this.keywordMatchesLoading = false;
        this.keywordMatchesLoadingMore = false;
      }
    },
    loadAvailableMatches(reset = true) {
      if (!reset) {
        if (this.keywordMatchesLoading || this.keywordMatchesLoadingMore || !this.keywordMatchHasMore) {
          return Promise.resolve();
        }
        this.keywordMatchesLoadingMore = true;
        return this.fetchAvailableMatches({
          requestId: this.keywordMatchRequestId,
          pageNum: this.keywordMatchPageNum + 1,
          reset: false,
        });
      }
      const requestId = this.keywordMatchRequestId + 1;
      this.keywordMatchRequestId = requestId;
      this.availableMatches = [];
      this.keywordMatchPageNum = 0;
      this.keywordMatchTotal = 0;
      this.keywordMatchHasMore = false;
      this.keywordMatchesLoading = true;
      this.keywordMatchesLoadingMore = false;
      return this.fetchAvailableMatches({ requestId, pageNum: 1, reset: true });
    },
    fetchAvailableMatches({ requestId, pageNum, reset }) {
      const keyword = String(this.matchKeyword || '').trim();
      const query = {
        pageNum,
        pageSize: PICKER_MATCH_PAGE_SIZE,
        matchStatus: '0',
        hasActiveOdds: 'Y',
        beginMatchTime: formatLocalDateTime(new Date()),
      };
      if (keyword) query.keyword = keyword;
      return getMatchList(query).then((res) => {
        if (requestId !== this.keywordMatchRequestId) return;
        const rawRows = res && res.code === 200 && Array.isArray(res.rows) ? res.rows : [];
        const rows = rawRows.filter((match) => match && match.matchId);
        const existing = reset ? [] : this.availableMatches;
        const next = [...existing];
        const seen = new Set(existing.map((match) => String(match.matchId)));
        rows.forEach((match) => {
          const key = String(match.matchId);
          if (!seen.has(key)) {
            seen.add(key);
            next.push(match);
          }
        });
        this.availableMatches = next;
        this.mergePickerMatchPool(rows);
        this.keywordMatchPageNum = pageNum;
        const total = Number(res && res.total);
        if (Number.isFinite(total) && total >= 0) {
          this.keywordMatchTotal = total;
          this.keywordMatchHasMore = rawRows.length > 0 && pageNum * PICKER_MATCH_PAGE_SIZE < total;
        } else {
          this.keywordMatchTotal = next.length;
          this.keywordMatchHasMore = rawRows.length >= PICKER_MATCH_PAGE_SIZE;
        }
      }).catch(() => {
        if (requestId !== this.keywordMatchRequestId) return;
        if (reset) {
          this.availableMatches = [];
          this.keywordMatchTotal = 0;
          this.keywordMatchHasMore = false;
        } else {
          uni.showToast({ title: '更多比赛加载失败，请稍后重试', icon: 'none' });
        }
      }).finally(() => {
        if (requestId !== this.keywordMatchRequestId) return;
        if (reset) this.keywordMatchesLoading = false;
        else this.keywordMatchesLoadingMore = false;
      });
    },
    loadTimeRangeMatches(reset = true) {
      if (!reset) {
        if (this.timeRangeMatchesLoading || this.timeRangeMatchesLoadingMore || !this.timeRangeMatchHasMore
          || !this.timeRangeQueryBegin || !this.timeRangeQueryEnd) {
          return Promise.resolve();
        }
        this.timeRangeMatchesLoadingMore = true;
        return this.fetchTimeRangeMatches({
          requestId: this.timeRangeMatchRequestId,
          pageNum: this.timeRangeMatchPageNum + 1,
          beginMatchTime: this.timeRangeQueryBegin,
          endMatchTime: this.timeRangeQueryEnd,
          reset: false,
        });
      }
      const range = this.resolvePickerTimeRange();
      if (!range.valid) {
        this.timeRangeMatchRequestId += 1;
        this.timeRangeMatchesLoading = false;
        this.timeRangeMatchesLoadingMore = false;
        this.timeRangeMatches = [];
        this.timeRangeMatchPageNum = 0;
        this.timeRangeMatchTotal = 0;
        this.timeRangeMatchHasMore = false;
        this.timeRangeQueryBegin = '';
        this.timeRangeQueryEnd = '';
        this.pickerTimeRangeError = range.error;
        return Promise.resolve();
      }
      this.pickerTimeRangeError = '';
      const now = Date.now();
      const startTimestamp = parseMatchTimestamp(range.start);
      const endTimestamp = parseMatchTimestamp(range.end);
      const effectiveBegin = !Number.isFinite(startTimestamp) || startTimestamp < now
        ? formatLocalDateTime(new Date(now)) : range.start;
      if (!Number.isFinite(endTimestamp) || endTimestamp < now
        || parseMatchTimestamp(effectiveBegin) > endTimestamp) {
        this.timeRangeMatchRequestId += 1;
        this.timeRangeMatchesLoading = false;
        this.timeRangeMatchesLoadingMore = false;
        this.timeRangeMatches = [];
        this.timeRangeMatchPageNum = 0;
        this.timeRangeMatchTotal = 0;
        this.timeRangeMatchHasMore = false;
        this.timeRangeQueryBegin = '';
        this.timeRangeQueryEnd = '';
        return Promise.resolve();
      }
      const requestId = this.timeRangeMatchRequestId + 1;
      this.timeRangeMatchRequestId = requestId;
      this.timeRangeMatches = [];
      this.timeRangeMatchPageNum = 0;
      this.timeRangeMatchTotal = 0;
      this.timeRangeMatchHasMore = false;
      this.timeRangeMatchesLoading = true;
      this.timeRangeMatchesLoadingMore = false;
      this.timeRangeQueryBegin = effectiveBegin;
      this.timeRangeQueryEnd = range.end;
      return this.fetchTimeRangeMatches({
        requestId,
        pageNum: 1,
        beginMatchTime: effectiveBegin,
        endMatchTime: range.end,
        reset: true,
      });
    },
    fetchTimeRangeMatches({ requestId, pageNum, beginMatchTime, endMatchTime, reset }) {
      return getMatchList({
        pageNum,
        pageSize: PICKER_MATCH_PAGE_SIZE,
        matchStatus: '0',
        hasActiveOdds: 'Y',
        beginMatchTime,
        endMatchTime,
      }).then((res) => {
        if (requestId !== this.timeRangeMatchRequestId) return;
        const rawRows = res && res.code === 200 && Array.isArray(res.rows) ? res.rows : [];
        const rows = rawRows.filter((match) => match && match.matchId);
        const existing = reset ? [] : this.timeRangeMatches;
        const next = [...existing];
        const seen = new Set(existing.map((match) => String(match.matchId)));
        rows.forEach((match) => {
          const key = String(match.matchId);
          if (!seen.has(key)) {
            seen.add(key);
            next.push(match);
          }
        });
        this.timeRangeMatches = next;
        this.mergePickerMatchPool(rows);
        this.timeRangeMatchPageNum = pageNum;
        const total = Number(res && res.total);
        if (Number.isFinite(total) && total >= 0) {
          this.timeRangeMatchTotal = total;
          this.timeRangeMatchHasMore = rawRows.length > 0 && pageNum * PICKER_MATCH_PAGE_SIZE < total;
        } else {
          this.timeRangeMatchTotal = next.length;
          this.timeRangeMatchHasMore = rawRows.length >= PICKER_MATCH_PAGE_SIZE;
        }
      }).catch(() => {
        if (requestId !== this.timeRangeMatchRequestId) return;
        if (reset) {
          this.timeRangeMatches = [];
          this.timeRangeMatchTotal = 0;
          this.timeRangeMatchHasMore = false;
          uni.showToast({ title: '比赛列表加载失败，请稍后重试', icon: 'none' });
        } else {
          uni.showToast({ title: '更多比赛加载失败，请稍后重试', icon: 'none' });
        }
      }).finally(() => {
        if (requestId !== this.timeRangeMatchRequestId) return;
        if (reset) this.timeRangeMatchesLoading = false;
        else this.timeRangeMatchesLoadingMore = false;
      });
    },
    mergePickerMatchPool(rows) {
      const next = [...this.pickerMatchPool];
      (Array.isArray(rows) ? rows : []).forEach((match) => {
        if (!match || !match.matchId) return;
        const index = next.findIndex((item) => item.matchId === match.matchId);
        if (index >= 0) {
          next.splice(index, 1, match);
        } else {
          next.push(match);
        }
      });
      this.pickerMatchPool = next;
    },
    loadPredefinedObjectives() {
      const requestId = this.predefinedRequestId + 1;
      this.predefinedRequestId = requestId;
      const candidateCount = this.candidateMode === 'fixed' ? Number(this.candidateCount) : null;
      getReturnAnalysisBusinessObjectives(candidateCount).then((res) => {
        if (requestId !== this.predefinedRequestId) return;
        const payload = res && res.data;
        const result = Array.isArray(payload) ? payload : payload && payload.objectives;
        const objectives = (Array.isArray(result) ? result : [])
          .map((item) => String(item == null ? '' : item).trim())
          .filter(Boolean);
        this.predefinedObjectives = objectives.length ? objectives : [...PREDEFINED_BUSINESS_OBJECTIVES];
      }).catch(() => {
        if (requestId !== this.predefinedRequestId) return;
        this.predefinedObjectives = [...PREDEFINED_BUSINESS_OBJECTIVES];
      });
    },
    loadCrossVerificationCapability() {
      getReturnAnalysisCrossVerificationCapability().then((res) => {
        if (!res || res.code !== 200) return;
        const capability = res.data || {};
        const minModels = Math.max(2, Number(capability.minModels) || RETURN_ANALYSIS_LIMITS.minVerificationModels);
        const maxModels = Math.max(minModels, Number(capability.maxModels) || RETURN_ANALYSIS_LIMITS.maxVerificationModels);
        this.crossVerificationCapability = {
          available: Boolean(capability.available),
          minModels,
          maxModels,
          configuredModels: Number(capability.configuredModels) || 0,
        };
        if (!this.crossVerificationCapability.available) {
          this.form.crossVerificationEnabled = false;
        }
        this.form.verificationModelCount = Math.min(
          Math.max(Number(this.form.verificationModelCount) || minModels, minModels),
          maxModels,
        );
      }).catch(() => {
        this.crossVerificationCapability = {
          available: false,
          minModels: RETURN_ANALYSIS_LIMITS.minVerificationModels,
          maxModels: RETURN_ANALYSIS_LIMITS.maxVerificationModels,
          configuredModels: 0,
        };
        this.form.crossVerificationEnabled = false;
      });
    },
    selectGenerationMode(value) {
      if (value === 'A' || value === 'S') this.form.generationMode = value;
    },
    selectPreference(value) {
      const option = PREFERENCE_OPTIONS.find((item) => item.value === value);
      if (!option) return;
      this.form.preferenceCode = value;
      this.form.preferenceDimensions = getPreferenceDimensions(value);
    },
    selectPreferenceDimension(groupKey, value) {
      const group = PREFERENCE_DIMENSION_GROUPS.find((item) => item.key === groupKey);
      if (!group || !group.options.some((option) => option.value === value)) return;
      const dimensions = {
        ...this.form.preferenceDimensions,
        [groupKey]: value,
      };
      // 低风险与长串互斥：保持两个选项都可点击，并将另一维度归一化为合法组合。
      if (dimensions.riskLevel === 'LOW' && dimensions.structure === 'LONG') {
        if (groupKey === 'riskLevel') dimensions.structure = 'BALANCED';
        else dimensions.riskLevel = 'BALANCED';
      }
      this.form.preferenceDimensions = dimensions;
      this.form.preferenceCode = resolvePreferenceCode(dimensions);
    },
    handleAmountInput(key, event) {
      if (key !== 'inputAmount' && key !== 'targetAmount') return;
      const value = event?.detail?.value ?? '';
      this.$set(this.form, key, value);
    },
    selectCandidateMode(value) {
      if (value === 'auto' || value === 'fixed') this.candidateMode = value;
    },
    changeCandidateCount(step) {
      const next = Number(this.candidateCount) + Number(step);
      this.candidateCount = Math.max(1, Math.min(MAX_CANDIDATE_COUNT, next));
    },
    toggleHideOdds() {
      if (this.submitting) return;
      this.form.hideOdds = !this.form.hideOdds;
    },
    toggleCrossVerification() {
      if (this.submitting) return;
      if (!this.crossVerificationCapability.available) {
        uni.showToast({ title: '当前可用模型不足，无法开启交叉复核', icon: 'none' });
        this.form.crossVerificationEnabled = false;
        return;
      }
      this.form.crossVerificationEnabled = !this.form.crossVerificationEnabled;
      if (this.form.crossVerificationEnabled) {
        this.form.verificationModelCount = Math.min(
          Math.max(Number(this.form.verificationModelCount), this.crossVerificationCapability.minModels),
          this.crossVerificationCapability.maxModels,
        );
      }
    },
    changeVerificationModelCount(step) {
      if (!this.form.crossVerificationEnabled) return;
      const min = this.crossVerificationCapability.minModels;
      const max = this.crossVerificationCapability.maxModels;
      const next = Number(this.form.verificationModelCount) + Number(step);
      this.form.verificationModelCount = Math.max(min, Math.min(max, next));
    },
    addSupplementaryObjective() {
      if (this.submitting) return;
      if (this.form.supplementaryObjectives.length >= MAX_SUPPLEMENTARY_OBJECTIVES) {
        uni.showToast({ title: `最多添加 ${MAX_SUPPLEMENTARY_OBJECTIVES} 条补充目标`, icon: 'none' });
        return;
      }
      this.form.supplementaryObjectives.push('');
    },
    handleObjectiveInput(index, event) {
      if (this.submitting) return;
      const raw = event?.detail?.value ?? '';
      const value = String(raw == null ? '' : raw).slice(0, MAX_SUPPLEMENTARY_LENGTH);
      this.$set(this.form.supplementaryObjectives, index, value);
    },
    removeSupplementaryObjective(index) {
      if (this.submitting) return;
      this.form.supplementaryObjectives.splice(index, 1);
    },
    pulsePreset(id) {
      if (this.presetPulseTimer) {
        clearTimeout(this.presetPulseTimer);
        this.presetPulseTimer = null;
      }
      this.presetPulseId = id;
      this.presetPulseTimer = setTimeout(() => {
        this.presetPulseId = '';
        this.presetPulseTimer = null;
      }, 520);
    },
    toggleQuickObjectivePreset(preset) {
      if (this.submitting || !preset || !preset.text) return;
      const targetKey = normalizeObjectiveKey(preset.text);
      const objectives = Array.isArray(this.form.supplementaryObjectives)
        ? this.form.supplementaryObjectives : [];
      const existingIndex = objectives.findIndex((item) => normalizeObjectiveKey(item) === targetKey);
      if (existingIndex >= 0) {
        objectives.splice(existingIndex, 1);
        this.pulsePreset(preset.id);
        return;
      }
      const filledCount = objectives.filter((item) => cleanObjectiveText(item)).length;
      if (filledCount >= MAX_SUPPLEMENTARY_OBJECTIVES) {
        uni.showToast({ title: `最多添加 ${MAX_SUPPLEMENTARY_OBJECTIVES} 条补充目标`, icon: 'none' });
        return;
      }
      const totalLength = objectives.reduce((total, item) => total + cleanObjectiveText(item).length, 0);
      const presetText = cleanObjectiveText(preset.text);
      if (totalLength + presetText.length > MAX_SUPPLEMENTARY_TOTAL_LENGTH) {
        uni.showToast({ title: `补充目标合计不能超过 ${MAX_SUPPLEMENTARY_TOTAL_LENGTH} 字`, icon: 'none' });
        return;
      }
      const blankIndex = objectives.findIndex((item) => !cleanObjectiveText(item));
      if (blankIndex >= 0) {
        this.$set(this.form.supplementaryObjectives, blankIndex, presetText);
      } else {
        this.form.supplementaryObjectives.push(presetText);
      }
      this.pulsePreset(preset.id);
    },
    initPickerTimeRange() {
      const start = new Date();
      const end = new Date(start.getTime() + MATCH_SELECTION_WINDOW_DAYS * 24 * 60 * 60 * 1000);
      const startText = formatLocalDateTime(start);
      const endText = formatLocalDateTime(end);
      this.pickerBeginDate = startText.slice(0, 10);
      this.pickerBeginClock = startText.slice(11, 19);
      this.pickerEndDate = endText.slice(0, 10);
      this.pickerEndClock = endText.slice(11, 19);
      this.pickerBeginClockIndexes = clockTextToIndexes(this.pickerBeginClock);
      this.pickerEndClockIndexes = clockTextToIndexes(this.pickerEndClock);
      this.pickerTimeRangeError = '';
      this.timeRangeMatches = [];
    },
    resolvePickerTimeRange() {
      if (!this.pickerBeginDate || !this.pickerEndDate) {
        return { valid: false, error: '请选择完整的比赛开始与结束时间' };
      }
      const start = `${this.pickerBeginDate} ${this.pickerBeginClock || '00:00:00'}`;
      const end = `${this.pickerEndDate} ${this.pickerEndClock || '23:59:59'}`;
      const startTime = parseMatchTimestamp(start);
      const endTime = parseMatchTimestamp(end);
      if (!Number.isFinite(startTime) || !Number.isFinite(endTime)) {
        return { valid: false, error: '比赛时间范围无效，请重新选择' };
      }
      if (startTime > endTime) {
        return { valid: false, error: '开始时间不能晚于结束时间' };
      }
      return { valid: true, start, end };
    },
    isPickerMatchSelectable(match) {
      const timestamp = parseMatchTimestamp(match && match.matchTime);
      return Number.isFinite(timestamp) && timestamp >= Date.now();
    },
    openMatchPicker() {
      const selectableSelected = this.selectedMatches.filter((match) => this.isPickerMatchSelectable(match));
      if (selectableSelected.length !== this.selectedMatches.length) {
        this.selectedMatches = selectableSelected;
        uni.showToast({ title: '部分已选比赛已开赛，已自动移除', icon: 'none' });
      }
      if (this.pickerKeywordTimer) {
        clearTimeout(this.pickerKeywordTimer);
        this.pickerKeywordTimer = null;
      }
      this.pickerSelection = selectableSelected.map((match) => match.matchId);
      this.pickerMatchPool = [];
      this.mergePickerMatchPool(selectableSelected);
      this.matchKeyword = '';
      this.pickerFilterMode = 'keyword';
      this.pickerTimeRangeError = '';
      this.initPickerTimeRange();
      this.matchPickerOpen = true;
      this.pickerBodyHeight = '';
      this.lockPageScroll();
      this.$nextTick(() => this.measureMatchPickerBodyHeight());
      this.loadAvailableMatches(true);
    },
    closeMatchPicker() {
      if (this.pickerKeywordTimer) {
        clearTimeout(this.pickerKeywordTimer);
        this.pickerKeywordTimer = null;
      }
      this.matchPickerOpen = false;
      this.pickerBodyHeight = '';
      this.unlockPageScroll();
      uni.hideKeyboard();
    },
    selectPickerFilterMode(mode) {
      if (mode !== 'keyword' && mode !== 'time') return;
      if (this.pickerFilterMode === mode) return;
      uni.hideKeyboard();
      if (this.pickerKeywordTimer) {
        clearTimeout(this.pickerKeywordTimer);
        this.pickerKeywordTimer = null;
      }
      this.cancelPickerModeRequest(mode === 'time' ? 'keyword' : 'time');
      this.pickerFilterMode = mode;
      this.pickerTimeRangeError = '';
      if (mode === 'time' && (!this.pickerBeginDate || !this.pickerEndDate)) {
        this.initPickerTimeRange();
      }
      if (mode === 'time') {
        this.loadTimeRangeMatches(true);
      } else {
        this.loadAvailableMatches(true);
      }
      this.$nextTick(() => this.measureMatchPickerBodyHeight());
    },
    onPickerBeginDateChange(event) {
      this.pickerBeginDate = (event && event.detail && event.detail.value) || '';
      this.applyPickerTimeRangeChange();
    },
    onPickerEndDateChange(event) {
      this.pickerEndDate = (event && event.detail && event.detail.value) || '';
      this.applyPickerTimeRangeChange();
    },
    onPickerBeginClockChange(event) {
      const indexes = normalizeClockIndexes(event && event.detail ? event.detail.value : [], [0, 0, 0]);
      this.pickerBeginClockIndexes = indexes;
      this.pickerBeginClock = formatClockIndexes(indexes);
      this.applyPickerTimeRangeChange();
    },
    onPickerEndClockChange(event) {
      const indexes = normalizeClockIndexes(event && event.detail ? event.detail.value : [], [23, 59, 59]);
      this.pickerEndClockIndexes = indexes;
      this.pickerEndClock = formatClockIndexes(indexes);
      this.applyPickerTimeRangeChange();
    },
    applyPickerTimeRangeChange() {
      const range = this.resolvePickerTimeRange();
      if (!range.valid) {
        this.timeRangeMatchRequestId += 1;
        this.timeRangeMatchesLoading = false;
        this.timeRangeMatchesLoadingMore = false;
        this.timeRangeMatches = [];
        this.timeRangeMatchPageNum = 0;
        this.timeRangeMatchTotal = 0;
        this.timeRangeMatchHasMore = false;
        this.timeRangeQueryBegin = '';
        this.timeRangeQueryEnd = '';
        this.pickerTimeRangeError = range.error;
        uni.showToast({ title: range.error, icon: 'none' });
        this.$nextTick(() => this.measureMatchPickerBodyHeight());
        return;
      }
      this.pickerTimeRangeError = '';
      this.$nextTick(() => this.measureMatchPickerBodyHeight());
      this.loadTimeRangeMatches();
    },
    resetPickerTimeRange() {
      this.initPickerTimeRange();
      if (this.pickerFilterMode === 'time') {
        this.loadTimeRangeMatches();
      }
      this.$nextTick(() => this.measureMatchPickerBodyHeight());
    },
    togglePickerMatch(match) {
      if (!match || !match.matchId) return;
      const index = this.pickerSelection.indexOf(match.matchId);
      if (index >= 0) {
        this.pickerSelection.splice(index, 1);
        return;
      }
      if (!this.isPickerMatchSelectable(match)) {
        uni.showToast({ title: '该比赛已开赛或开赛时间无效，不能用于回报组合分析', icon: 'none' });
        return;
      }
      if (this.pickerSelection.length >= MAX_ANALYSIS_MATCHES) {
        uni.showToast({ title: `最多选择 ${MAX_ANALYSIS_MATCHES} 场比赛`, icon: 'none' });
        return;
      }
      this.pickerSelection.push(match.matchId);
    },
    toggleSelectAllVisible() {
      const visibleRows = this.filteredPickerMatches;
      if (!visibleRows.length) return;
      if (this.pickerAllVisibleSelected) {
        const visibleIds = new Set(visibleRows.map((match) => match.matchId));
        this.pickerSelection = this.pickerSelection.filter((id) => !visibleIds.has(id));
        return;
      }
      const next = [...this.pickerSelection];
      visibleRows.forEach((match) => {
        if (next.length >= MAX_ANALYSIS_MATCHES) return;
        if (!next.includes(match.matchId)) next.push(match.matchId);
      });
      this.pickerSelection = next;
      if (visibleRows.some((match) => !next.includes(match.matchId))) {
        uni.showToast({ title: `最多选择 ${MAX_ANALYSIS_MATCHES} 场比赛`, icon: 'none' });
      }
    },
    confirmMatchPicker() {
      const selected = [];
      this.pickerSelection.forEach((matchId) => {
        const match = this.pickerMatchPool.find((item) => item.matchId === matchId);
        if (match && this.isPickerMatchSelectable(match)) {
          selected.push(match);
        }
      });
      this.selectedMatches = selected;
      this.closeMatchPicker();
    },
    removeSelectedMatch(matchId) {
      if (this.submitting) return;
      this.selectedMatches = this.selectedMatches.filter((match) => match.matchId !== matchId);
    },
    measureMatchPickerBodyHeight() {
      if (!this.matchPickerOpen) return;
      const query = uni.createSelectorQuery().in(this);
      query.select('.return-match-picker-sheet').boundingClientRect();
      query.select('.return-match-picker-head').boundingClientRect();
      query.select('.return-match-picker-filter').boundingClientRect();
      query.select('.return-match-picker-footer').boundingClientRect();
      query.exec((rects) => {
        if (!this.matchPickerOpen) return;
        const [sheet, head, filter, footer] = rects || [];
        if (!sheet || !head) return;
        const availableHeight = Math.floor(
          sheet.height - head.height - (filter ? filter.height : 0) - (footer ? footer.height : 0),
        );
        if (availableHeight > 0) {
          this.pickerBodyHeight = `${availableHeight}px`;
        }
      });
    },
    openBusinessConfig(tab) {
      if (tab === 'rules' || tab === 'presets') {
        this.businessConfigTab = tab;
      }
      this.configBodyHeight = '';
      this.configSheetOpen = true;
      this.lockPageScroll();
      this.$nextTick(() => this.measureConfigSheetBodyHeight());
    },
    closeBusinessConfig() {
      this.configSheetOpen = false;
      this.configBodyHeight = '';
      this.unlockPageScroll();
    },
    selectBusinessConfigTab(tab) {
      if (tab !== 'rules' && tab !== 'presets') return;
      if (this.businessConfigTab === tab) return;
      this.businessConfigTab = tab;
      this.configBodyHeight = '';
      this.$nextTick(() => this.measureConfigSheetBodyHeight());
    },
    measureConfigSheetBodyHeight() {
      if (!this.configSheetOpen) return;
      const query = uni.createSelectorQuery().in(this);
      query.select('.return-config-sheet').boundingClientRect();
      query.select('.return-config-head').boundingClientRect();
      query.select('.return-config-tabs').boundingClientRect();
      query.select('.return-config-footer').boundingClientRect();
      query.exec((rects) => {
        if (!this.configSheetOpen) return;
        const [sheet, head, tabs, footer] = rects || [];
        if (!sheet || !head) return;
        const availableHeight = Math.floor(
          sheet.height - head.height - (tabs ? tabs.height : 0) - (footer ? footer.height : 0),
        );
        if (availableHeight > 0) {
          this.configBodyHeight = `${availableHeight}px`;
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
    collectSupplementaryObjectives() {
      const objectives = Array.isArray(this.form.supplementaryObjectives)
        ? this.form.supplementaryObjectives : [];
      return objectives
        .map((item) => cleanObjectiveText(item))
        .filter(Boolean);
    },
    validateAmount(label, value) {
      const text = String(value == null ? '' : value).trim();
      if (!text) {
        uni.showToast({ title: `请输入${label}`, icon: 'none' });
        return false;
      }
      if (!AMOUNT_PATTERN.test(text) || Number(text) <= 0) {
        uni.showToast({ title: `${label}必须大于 0，且最多两位小数`, icon: 'none' });
        return false;
      }
      if (Number(text) > MAX_BUSINESS_AMOUNT) {
        uni.showToast({ title: `${label}不能超过 ${MAX_BUSINESS_AMOUNT}`, icon: 'none' });
        return false;
      }
      return true;
    },
    validateForm() {
      if (this.submitting) return false;
      if (!this.validateAmount('基础金额', this.form.inputAmount)) return false;
      if (!this.validateAmount('目标金额', this.form.targetAmount)) return false;
      if (!this.selectedMatches.length) {
        uni.showToast({ title: '请至少选择 1 场比赛', icon: 'none' });
        return false;
      }
      if (this.selectedMatches.length > MAX_ANALYSIS_MATCHES) {
        uni.showToast({ title: `最多选择 ${MAX_ANALYSIS_MATCHES} 场比赛`, icon: 'none' });
        return false;
      }
      if (!['A', 'S'].includes(this.form.generationMode)) {
        uni.showToast({ title: '请选择分析模式', icon: 'none' });
        return false;
      }
      const dimensions = this.form.preferenceDimensions || {};
      const missingGroup = PREFERENCE_DIMENSION_GROUPS.find((group) =>
        !group.options.some((option) => option.value === dimensions[group.key]),
      );
      if (missingGroup) {
        uni.showToast({ title: `请选择${missingGroup.label}`, icon: 'none' });
        return false;
      }
      if (dimensions.riskLevel === 'LOW' && dimensions.structure === 'LONG') {
        uni.showToast({ title: '低风险与长串不能同时选择', icon: 'none' });
        return false;
      }
      const validPreferenceCodes = PREFERENCE_OPTIONS.map((item) => item.value);
      validPreferenceCodes.push(PREFERENCE_CUSTOM_CODE);
      if (!validPreferenceCodes.includes(this.form.preferenceCode)) {
        uni.showToast({ title: '请选择组合偏好', icon: 'none' });
        return false;
      }
      if (this.candidateMode === 'fixed') {
        const count = Number(this.candidateCount);
        if (!Number.isInteger(count) || count < 1 || count > MAX_CANDIDATE_COUNT) {
          uni.showToast({ title: `固定候选数量需为 1–${MAX_CANDIDATE_COUNT} 条`, icon: 'none' });
          return false;
        }
      }
      if (this.form.crossVerificationEnabled) {
        const capability = this.crossVerificationCapability;
        const count = Number(this.form.verificationModelCount);
        if (!capability.available) {
          uni.showToast({ title: '当前可用模型不足，无法开启交叉复核', icon: 'none' });
          return false;
        }
        if (!Number.isInteger(count) || count < capability.minModels || count > capability.maxModels) {
          uni.showToast({ title: `参与模型数需为 ${capability.minModels}–${capability.maxModels} 种`, icon: 'none' });
          return false;
        }
      }
      if (this.supplementaryObjectiveConflict) {
        uni.showModal({
          title: '补充业务目标校验',
          content: this.supplementaryObjectiveConflict,
          showCancel: false,
          confirmText: '知道了',
          confirmColor: '#2ecc71',
        });
        return false;
      }
      const objectives = this.collectSupplementaryObjectives();
      if (objectives.length > MAX_SUPPLEMENTARY_OBJECTIVES) {
        uni.showToast({ title: `最多填写 ${MAX_SUPPLEMENTARY_OBJECTIVES} 条补充目标`, icon: 'none' });
        return false;
      }
      if (objectives.some((item) => item.length > MAX_SUPPLEMENTARY_LENGTH)) {
        uni.showToast({ title: `单条补充目标不能超过 ${MAX_SUPPLEMENTARY_LENGTH} 字`, icon: 'none' });
        return false;
      }
      if (objectives.reduce((total, item) => total + item.length, 0) > MAX_SUPPLEMENTARY_TOTAL_LENGTH) {
        uni.showToast({ title: `补充目标合计不能超过 ${MAX_SUPPLEMENTARY_TOTAL_LENGTH} 字`, icon: 'none' });
        return false;
      }
      return true;
    },
    buildPayload() {
      const crossVerificationEnabled = Boolean(
        this.form.crossVerificationEnabled && this.crossVerificationCapability.available,
      );
      return {
        generationMode: this.form.generationMode,
        hideOdds: this.form.hideOdds,
        preferenceCode: this.form.preferenceCode,
        preferenceDimensions: { ...this.form.preferenceDimensions },
        inputAmount: String(this.form.inputAmount).trim(),
        targetAmount: String(this.form.targetAmount).trim(),
        matchIds: this.selectedMatches.map((match) => match.matchId),
        supplementaryObjectives: this.collectSupplementaryObjectives(),
        candidateCount: this.candidateMode === 'fixed' ? Number(this.candidateCount) : null,
        crossVerificationEnabled,
        verificationModelCount: crossVerificationEnabled ? Number(this.form.verificationModelCount) : 1,
        clientRequestId: this.getClientRequestId(),
      };
    },
    getClientRequestId() {
      const crossVerificationEnabled = Boolean(
        this.form.crossVerificationEnabled && this.crossVerificationCapability.available,
      );
      const fingerprint = JSON.stringify({
        generationMode: this.form.generationMode,
        hideOdds: this.form.hideOdds,
        preferenceCode: this.form.preferenceCode,
        preferenceDimensions: { ...this.form.preferenceDimensions },
        inputAmount: String(this.form.inputAmount).trim(),
        targetAmount: String(this.form.targetAmount).trim(),
        matchIds: this.selectedMatches.map((match) => match.matchId).sort((left, right) => left - right),
        supplementaryObjectives: this.collectSupplementaryObjectives(),
        candidateCount: this.candidateMode === 'fixed' ? Number(this.candidateCount) : null,
        crossVerificationEnabled,
        verificationModelCount: crossVerificationEnabled ? Number(this.form.verificationModelCount) : 1,
      });
      if (this.requestFingerprint === fingerprint && this.clientRequestId) {
        return this.clientRequestId;
      }
      this.requestFingerprint = fingerprint;
      this.clientRequestId = createClientRequestId();
      return this.clientRequestId;
    },
    submitForm() {
      if (this.submitting) return;
      if (!this.validateForm()) return;
      const modeLabel = this.form.generationMode === 'A' ? 'AI 模式' : '主观模式';
      const candidateText = this.candidateMode === 'fixed'
        ? `固定生成 ${this.candidateCount} 条候选` : '弹性生成候选';
      const crossText = this.form.crossVerificationEnabled && this.crossVerificationCapability.available
        ? `，启用 ${this.form.verificationModelCount} 种模型交叉复核` : '';
      const objectiveCount = this.collectSupplementaryObjectives().length;
      const objectiveText = objectiveCount ? `，追加 ${objectiveCount} 条补充业务目标` : '';
      uni.showModal({
        title: '提交内部系统分析',
        content: `将以${modeLabel}分析 ${this.selectedMatches.length} 场比赛，基础金额 ${String(this.form.inputAmount).trim()} 元，目标金额 ${String(this.form.targetAmount).trim()} 元，组合偏好为“${this.preferenceLabel}”，${candidateText}${crossText}${objectiveText}。提交后可在历史批次查看进度。`,
        confirmText: '确认提交',
        confirmColor: '#2ecc71',
        success: (result) => {
          if (result.confirm) this.doSubmit();
        },
      });
    },
    doSubmit() {
      if (this.submitting) return;
      this.submitting = true;
      const payload = this.buildPayload();
      startReturnAnalysis(payload).then((res) => {
        if (res?.code !== 200) return;
        const generation = res.data || {};
        const generationId = Number(generation.generationId);
        if (!Number.isInteger(generationId) || generationId <= 0) {
          uni.showToast({ title: '批次已提交，请到历史批次确认', icon: 'none' });
          return;
        }
        this.clientRequestId = '';
        this.requestFingerprint = '';
        uni.showToast({ title: '分析批次已受理', icon: 'success' });
        setTimeout(() => {
          uni.redirectTo({
            url: `/pages/dortmund/return/history/index?generationId=${generationId}&submitted=1`,
          });
        }, 420);
      }).catch(() => {
        // request.js 已统一提示服务端校验结果；保留幂等请求号以便原样重试
      }).finally(() => {
        this.submitting = false;
      });
    },
    goBack() {
      if (this.submitting) return;
      uni.navigateBack();
    },
  },
};
</script>

<style lang="less">
@import url('./analysis.less');
</style>
