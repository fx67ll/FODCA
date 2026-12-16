<template>
  <page-meta :page-style="pageMetaStyle"></page-meta>
  <view class="fx67ll-plan-edit-page">
    <view v-if="loading" class="plan-edit-loading">
      <view class="plan-edit-loading-ring" />
      <text>{{ isUpdate ? '正在读取方案…' : '正在准备编写环境…' }}</text>
    </view>

    <template v-else>
      <view class="plan-edit-hero">
        <view class="plan-edit-hero-glow" />
        <view class="plan-edit-hero-main">
          <view class="plan-edit-hero-icon">
            <uni-icons :type="isUpdate ? 'compose' : 'plusempty'" size="24" color="#ffffff" />
          </view>
          <view class="plan-edit-hero-copy">
            <text class="plan-edit-hero-kicker">{{ isUpdate ? 'EDIT PLAN' : 'NEW PLAN' }}</text>
            <text class="plan-edit-hero-title">{{ isUpdate ? '修改方案计划' : '新建方案计划' }}</text>
            <text class="plan-edit-hero-desc">关联已采用回报组合后自动汇总口径，也可手工修正任意两项推出第三项</text>
          </view>
        </view>
      </view>

      <view class="plan-edit-card">
        <view class="plan-edit-section-head">
          <view class="plan-edit-section-icon">📝</view>
          <view class="plan-edit-section-copy">
            <text class="plan-edit-section-title">方案内容</text>
            <text class="plan-edit-section-desc">正文必填，其他说明用于记录补充背景</text>
          </view>
        </view>
        <view class="plan-edit-field">
          <view class="plan-edit-label-row">
            <text class="plan-edit-label">方案计划</text>
            <text class="plan-edit-required">必填</text>
          </view>
          <textarea v-model="form.planContent" class="plan-edit-textarea" :maxlength="limits.content"
            placeholder="请输入方案计划正文" auto-height />
          <text class="plan-edit-counter">{{ form.planContent.length }}/{{ limits.content }}</text>
        </view>
        <view class="plan-edit-field">
          <view class="plan-edit-label-row">
            <text class="plan-edit-label">其他说明</text>
            <text class="plan-edit-optional">选填</text>
          </view>
          <textarea v-model="form.planRemark" class="plan-edit-textarea is-short" :maxlength="limits.remark"
            placeholder="补充记录执行背景或注意事项" auto-height />
          <text class="plan-edit-counter">{{ form.planRemark.length }}/{{ limits.remark }}</text>
        </view>
      </view>

      <view class="plan-edit-card">
        <view class="plan-edit-section-head">
          <view class="plan-edit-section-icon">🎯</view>
          <view class="plan-edit-section-copy">
            <text class="plan-edit-section-title">关联回报组合</text>
            <text class="plan-edit-section-desc">仅可选择当前用户已采用且未被其他方案引用的组合</text>
          </view>
          <text class="plan-edit-field-tag">{{ selectedCombinationViews.length }} 条</text>
        </view>
        <view class="plan-edit-combination-actions">
          <button class="plan-edit-action-btn is-ghost" :disabled="combinationsLoading" @click="refreshAggregate">
            <uni-icons type="refreshempty" size="14" color="#2ecc71" />
            <text>{{ combinationsLoading ? '汇总中' : '重新汇总' }}</text>
          </button>
          <button class="plan-edit-action-btn is-primary" @click="openCombinationSelector">
            <uni-icons type="plusempty" size="14" color="#ffffff" />
            <text>选择组合</text>
          </button>
        </view>
        <view v-if="selectedCombinationViews.length" class="plan-edit-combination-list">
          <view v-for="(combination, index) in selectedCombinationViews" :key="combination.combinationId"
            class="plan-edit-combination-item" :style="{ animationDelay: `${index * 45}ms` }">
            <view class="plan-edit-combination-head">
              <view class="plan-edit-combination-copy">
                <text class="plan-edit-combination-code">{{ combination.combinationCode || '回报组合' }}</text>
                <text class="plan-edit-combination-title">{{ combination.combinationTitle || '未命名回报组合' }}</text>
              </view>
              <button class="plan-edit-combination-remove" title="移除组合"
                @click="removeSelectedCombination(combination.combinationId)">
                <uni-icons type="closeempty" size="14" color="#c45656" />
              </button>
            </view>
            <view class="plan-edit-combination-meta">
              <text>⚽ {{ combination.matchCount || 0 }} 场</text>
              <text>🧮 {{ formatNumber(combination.combinedOdds, 4) }}</text>
              <text>预计 {{ formatNumber(combination.estimatedReturn) }}</text>
            </view>
          </view>
        </view>
        <view v-else class="plan-edit-inline-empty">
          <text class="plan-edit-inline-empty-icon">🧩</text>
          <text>暂未关联回报组合，可先保存后再补充</text>
        </view>
        <view v-if="combinationsLoading" class="plan-edit-loading-line">
          <view class="plan-edit-loading-dot" />
          <text>正在读取组合明细并汇总六项指标…</text>
        </view>
      </view>

      <view class="plan-edit-card is-manual">
        <view class="plan-edit-section-head">
          <view class="plan-edit-section-icon">✨</view>
          <view class="plan-edit-section-copy">
            <text class="plan-edit-section-title">手动补充回报组合</text>
            <text class="plan-edit-section-desc">可新增、编辑、删除与查看；随当前方案一并保存</text>
          </view>
          <text class="plan-edit-field-tag">{{ manualCombinationViews.length }} 条</text>
        </view>
        <button class="plan-edit-manual-add" @click="openManualEditor(null, -1)">
          <uni-icons type="plusempty" size="15" color="#238c55" />
          <text>新增手动补充组合</text>
        </button>
        <view v-if="manualCombinationViews.length" class="plan-edit-manual-list">
          <view v-for="combination in manualCombinationViews" :key="combination._key" class="plan-edit-manual-item">
            <view class="plan-edit-manual-title-row">
              <text class="plan-edit-manual-kind">轻量补充</text>
              <text class="plan-edit-manual-title">{{ combination.combinationTitle || '未命名手动补充组合' }}</text>
            </view>
            <view class="plan-edit-manual-meta">
              <text>预计本金 {{ formatNumber(combination._expectedPrincipal) }}</text>
              <text>组合倍率 {{ formatNumber(combination.combinedOdds, 4) }}</text>
              <text>预计回报 {{ formatNumber(combination.estimatedReturn) }}</text>
              <text>{{ combination._matchCount }} 场</text>
              <text>{{ combination._imageCount }} 张凭证</text>
            </view>
            <view class="plan-edit-manual-actual">
              <text class="plan-edit-manual-actual-label">实际口径</text>
              <text class="plan-edit-manual-actual-value">{{ combination._actualText }}</text>
            </view>
            <view class="plan-edit-manual-actions">
              <button class="plan-edit-manual-action is-view" @click="openManualEditor(combination, $index, 'view')">
                <uni-icons type="eye" size="13" color="#5d7e69" />
                <text>查看</text>
              </button>
              <button class="plan-edit-manual-action is-edit" @click="openManualEditor(combination, $index, 'edit')">
                <uni-icons type="compose" size="13" color="#2d9561" />
                <text>编辑</text>
              </button>
              <button class="plan-edit-manual-action is-delete" @click="removeManualCombination($index)">
                <uni-icons type="trash" size="13" color="#bd5959" />
                <text>删除</text>
              </button>
            </view>
          </view>
        </view>
        <view v-else class="plan-edit-inline-empty">
          <text class="plan-edit-inline-empty-icon">🧩</text>
          <text>暂未手动补充组合，点击上方按钮开始登记</text>
        </view>
      </view>

      <view class="plan-edit-finance-grid">
        <view class="plan-edit-card is-expected">
          <view class="plan-edit-section-head">
            <view class="plan-edit-section-icon">🎯</view>
            <view class="plan-edit-section-copy">
              <text class="plan-edit-section-title">预计口径</text>
              <text class="plan-edit-section-desc">关联预计口径 + 手动补充实际口径</text>
            </view>
            <text class="plan-edit-field-tag is-optional">选填</text>
          </view>
          <view v-for="field in expectedFields" :key="field.key" class="plan-edit-field is-compact">
            <text class="plan-edit-label">{{ field.label }}</text>
            <view class="plan-edit-input-shell">
              <input class="plan-edit-input" type="digit" :value="form[field.key]"
                :disabled="combinationsLoading || submitting" :placeholder="field.placeholder"
                @input="handleFinanceInput('expected', field.kind, $event)" />
              <text class="plan-edit-unit">{{ field.unit }}</text>
            </view>
          </view>
        </view>

        <view class="plan-edit-card is-actual">
          <view class="plan-edit-section-head">
            <view class="plan-edit-section-icon">📊</view>
            <view class="plan-edit-section-copy">
              <text class="plan-edit-section-title">实际口径</text>
              <text class="plan-edit-section-desc">全部组合已登记实际值合计</text>
            </view>
            <text class="plan-edit-field-tag is-required">必填</text>
          </view>
          <view v-for="field in actualFields" :key="field.key" class="plan-edit-field is-compact">
            <text class="plan-edit-label">{{ field.label }}</text>
            <view class="plan-edit-input-shell">
              <input class="plan-edit-input" type="digit" :value="form[field.key]"
                :disabled="combinationsLoading || submitting" :placeholder="field.placeholder"
                @input="handleFinanceInput('actual', field.kind, $event)" />
              <text class="plan-edit-unit">{{ field.unit }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="plan-edit-formula-tip">
        <text class="plan-edit-formula-icon">🧮</text>
        <view class="plan-edit-formula-copy">
          <text class="plan-edit-formula-title">自动汇总口径</text>
          <text>实际数据：全部关联组合与手动补充组合已登记的实际本金合计、实际回报合计，实际倍率 = 实际回报 ÷ 实际本金。</text>
          <text>预计数据：关联组合的预计本金与预计回报，加手动补充组合的实际本金与实际回报，预计倍率 = 预计回报 ÷ 预计本金。</text>
          <text>首次打开自动汇总；手工修正后保留当前值，组合增删改或点击“重新计算”时恢复自动汇总。</text>
          <text>任意一组内仍支持两项联动：本金 × 倍率 = 回报。</text>
        </view>
      </view>

      <view class="plan-edit-bottom-space" />
    </template>

    <view class="plan-edit-footer">
      <button class="plan-edit-footer-btn is-cancel" :disabled="submitting" @click="goBack">取消</button>
      <button class="plan-edit-footer-btn is-submit" :disabled="submitting || loading" @click="submitForm">
        <uni-icons :type="submitting ? 'loop' : 'checkmarkempty'" size="17" color="#ffffff" />
        <text>{{ submitting ? '保存中…' : (isUpdate ? '保存修改' : '创建方案') }}</text>
      </button>
    </view>

    <view v-if="manualEditorOpen" class="plan-manual-editor-mask" @click="closeManualEditor">
      <view class="plan-manual-editor-sheet" @click.stop>
        <view class="plan-manual-editor-head">
          <view class="plan-manual-editor-heading">
            <text class="plan-manual-editor-kicker">MANUAL ANNEX</text>
            <text class="plan-manual-editor-title">{{ manualEditorTitle }}</text>
            <text class="plan-manual-editor-desc">组合身份、关联比赛、预计与实际口径随当前方案保存</text>
          </view>
          <button class="plan-selector-close" @click="closeManualEditor">
            <uni-icons type="closeempty" size="18" color="#6f8178" />
          </button>
        </view>

        <scroll-view scroll-y class="plan-manual-editor-body" :style="{ height: manualEditorBodyHeight }">
          <view class="plan-manual-editor-card">
            <view class="plan-manual-editor-card-head">
              <text class="plan-manual-editor-step">01</text>
              <view class="plan-manual-editor-card-copy">
                <text class="plan-manual-editor-card-title">组合身份</text>
                <text class="plan-manual-editor-card-desc">用于在方案内快速识别这条轻量补充</text>
              </view>
            </view>
            <view class="plan-edit-label-row">
              <text class="plan-edit-label">组合名称</text>
              <text class="plan-edit-required">必填</text>
              <text class="plan-manual-counter">{{ manualEditorForm.combinationTitle.length }}/{{ combinationTitleLimit
              }}</text>
            </view>
            <input v-model="manualEditorForm.combinationTitle" class="plan-manual-input" type="text"
              :maxlength="combinationTitleLimit" :disabled="manualEditorReadOnly" placeholder="例如：临场轻量补充组合" />
          </view>

          <view class="plan-manual-editor-card">
            <view class="plan-manual-editor-card-head">
              <text class="plan-manual-editor-step">02</text>
              <view class="plan-manual-editor-card-copy">
                <text class="plan-manual-editor-card-title">关联比赛</text>
                <text class="plan-manual-editor-card-desc">至少 1 场、最多 {{ manualMatchLimit }} 场，使用当前有效倍率</text>
              </view>
              <button v-if="!manualEditorReadOnly" class="plan-manual-mini-btn" @click="openManualMatchPicker">
                <uni-icons type="plusempty" size="13" color="#268c58" />
                选择
              </button>
            </view>
            <view v-if="manualEditorForm.matches.length" class="plan-manual-match-list">
              <view v-for="(match, index) in manualEditorForm.matches" :key="match.matchId" class="plan-manual-match"
                :style="{ animationDelay: `${Math.min(index, 6) * 40}ms` }">
                <view class="plan-manual-match-head">
                  <text class="plan-manual-match-index">{{ formatManualMatchIndex(index) }}</text>
                  <view class="plan-manual-match-copy">
                    <text class="plan-manual-match-title">{{ manualMatchName(match) }}</text>
                    <text class="plan-manual-match-time">🕒 {{ normalizeDateTime(match.matchTime) }}</text>
                  </view>
                  <button v-if="!manualEditorReadOnly" class="plan-manual-match-remove"
                    @click="removeManualEditorMatch(index)">
                    <uni-icons type="trash" size="14" color="#bd5959" />
                  </button>
                </view>
                <view v-if="match._oddsLoading" class="plan-manual-odds-state">
                  <view class="plan-edit-loading-dot" />
                  <text>正在读取当前有效倍率…</text>
                </view>
                <view v-else-if="match._oddsLoadFailed" class="plan-manual-odds-state is-error">
                  <uni-icons type="info" size="14" color="#b67b36" />
                  <text>该比赛暂无可用有效倍率，请移除后重新选择</text>
                </view>
                <view v-else class="plan-manual-odds-grid">
                  <button v-for="option in manualOddsOptionsFor(match)" :key="option.type"
                    class="plan-manual-odds-option" :class="[`is-${option.type.toLowerCase()}`,
                    { 'is-active': match.selectionType === option.type, 'is-unavailable': !option.available }]"
                    :disabled="manualEditorReadOnly || !option.available"
                    @click="selectManualOddsType(match, option.type)">
                    <text class="plan-manual-odds-code">{{ option.type }}</text>
                    <text class="plan-manual-odds-value">{{ option.displayValue }}</text>
                    <text class="plan-manual-odds-label">{{ option.label }}</text>
                  </button>
                </view>
              </view>
            </view>
            <view v-else class="plan-manual-match-empty">
              <text>还没有关联比赛，至少选择一场后继续填写预计口径</text>
            </view>
          </view>

          <view class="plan-manual-editor-card is-expected">
            <view class="plan-manual-editor-card-head">
              <text class="plan-manual-editor-step">03</text>
              <view class="plan-manual-editor-card-copy">
                <text class="plan-manual-editor-card-title">预计口径</text>
                <text class="plan-manual-editor-card-desc">预计回报或偏差金额任填一项，另一项自动推算</text>
              </view>
            </view>
            <view class="plan-manual-live-grid">
              <view class="plan-manual-live-item">
                <text>组合倍率</text>
                <text class="plan-manual-live-value">{{ manualEditorCombinedOdds === null ? '—' :
                  formatNumber(manualEditorCombinedOdds, 4) }}</text>
              </view>
              <view class="plan-manual-live-item is-accent">
                <text>推算本金</text>
                <text class="plan-manual-live-value">{{ manualEditorExpectedPrincipal === null ? '—' :
                  formatNumber(manualEditorExpectedPrincipal) }}</text>
              </view>
            </view>
            <view class="plan-manual-field-grid">
              <view class="plan-manual-field">
                <text class="plan-edit-label">预计回报（元）</text>
                <input class="plan-manual-input" type="digit" :value="manualEditorForm.estimatedReturn"
                  :disabled="manualEditorReadOnly" placeholder="例如 225.00"
                  @input="handleManualExpectedInput('estimatedReturn', $event)" />
              </view>
              <view class="plan-manual-field">
                <text class="plan-edit-label">偏差金额（元）</text>
                <input class="plan-manual-input" type="digit" :value="manualEditorForm.deviationAmount"
                  :disabled="manualEditorReadOnly" placeholder="例如 125.00"
                  @input="handleManualExpectedInput('deviationAmount', $event)" />
              </view>
            </view>
          </view>

          <view class="plan-manual-editor-card is-actual">
            <view class="plan-manual-editor-card-head">
              <text class="plan-manual-editor-step">04</text>
              <view class="plan-manual-editor-card-copy">
                <text class="plan-manual-editor-card-title">实际执行</text>
                <text class="plan-manual-editor-card-desc">选填；任填两项自动推算第三项，全部留空表示暂不贡献实际汇总</text>
              </view>
            </view>
            <view class="plan-manual-field-grid">
              <view v-for="field in manualActualFields" :key="field.key" class="plan-manual-field">
                <text class="plan-edit-label">{{ field.label }}（{{ field.unit }}）</text>
                <input class="plan-manual-input" type="digit" :value="manualEditorForm[field.key]"
                  :disabled="manualEditorReadOnly" :placeholder="field.placeholder"
                  @input="handleManualActualInput(field.key, field.kind, $event)" />
              </view>
            </view>
            <text v-if="manualActualNote" class="plan-manual-calc-note">🧮 {{ manualActualNote }}</text>
          </view>

          <view class="plan-manual-editor-card is-images">
            <view class="plan-manual-editor-card-head">
              <text class="plan-manual-editor-step">05</text>
              <view class="plan-manual-editor-card-copy">
                <text class="plan-manual-editor-card-title">组合凭证</text>
                <text class="plan-manual-editor-card-desc">整条组合共用，最多 {{ manualImageLimit }} 张，可先上传暂存</text>
              </view>
              <text class="plan-manual-counter">{{ manualEditorImageViews.length }}/{{ manualImageLimit }}</text>
            </view>
            <view v-if="manualEditorImageViews.length" class="plan-manual-image-grid">
              <view v-for="image in manualEditorImageViews" :key="image.imageId" class="plan-manual-image-item">
                <image class="plan-manual-image-thumb" :src="image.url" mode="aspectFill"
                  @click="previewManualEditorImage(image)" />
                <button v-if="!manualEditorReadOnly" class="plan-manual-image-remove"
                  @click="removeManualEditorImage(image)">
                  <uni-icons type="closeempty" size="12" color="#ffffff" />
                </button>
              </view>
              <button v-if="!manualEditorReadOnly && manualEditorImageViews.length < manualImageLimit"
                class="plan-manual-image-add" :disabled="manualImageUploading" @click="chooseManualEditorImages">
                <uni-icons :type="manualImageUploading ? 'loop' : 'camera'" size="19" color="#2a9c62" />
                <text>{{ manualImageUploading ? '上传中' : '添加' }}</text>
              </button>
            </view>
            <button v-else-if="!manualEditorReadOnly" class="plan-manual-image-empty" :disabled="manualImageUploading"
              @click="chooseManualEditorImages">
              <uni-icons :type="manualImageUploading ? 'loop' : 'camera'" size="20" color="#2a9c62" />
              <text>{{ manualImageUploading ? '正在上传凭证…' : '添加组合凭证' }}</text>
            </button>
            <view v-else class="plan-manual-match-empty"><text>该组合暂未上传凭证图片</text></view>
          </view>
          <view class="plan-manual-editor-bottom-space" />
        </scroll-view>

        <view class="plan-manual-editor-footer">
          <button class="plan-edit-footer-btn is-cancel" @click="closeManualEditor">
            {{ manualEditorReadOnly ? '关闭' : '取消' }}
          </button>
          <button v-if="!manualEditorReadOnly" class="plan-edit-footer-btn is-submit"
            :disabled="manualEditorSaving || manualImageUploading" @click="saveManualEditor">
            <uni-icons type="checkmarkempty" size="16" color="#ffffff" />
            <text>{{ manualEditorSaving ? '保存中…' : '保存组合' }}</text>
          </button>
        </view>
      </view>
    </view>

    <view v-if="manualMatchPickerOpen" class="plan-manual-picker-mask" @click="closeManualMatchPicker">
      <view class="plan-selector-sheet" @click.stop>
        <view class="plan-selector-head">
          <view>
            <text class="plan-selector-title">选择关联比赛</text>
            <text class="plan-selector-desc">已选 {{ manualMatchSelection.length }} 场，最多 {{ manualMatchLimit }} 场</text>
          </view>
          <button class="plan-selector-close" @click="closeManualMatchPicker">
            <uni-icons type="closeempty" size="18" color="#6f8178" />
          </button>
        </view>
        <view class="plan-selector-search">
          <uni-easyinput v-model="manualMatchKeyword" prefixIcon="search" placeholder="搜索球队或比赛编码"
            :inputBorder="false" />
        </view>
        <scroll-view scroll-y class="plan-selector-list">
          <view v-if="manualMatchLoading" class="plan-selector-empty">
            <view class="plan-edit-loading-dot" />
            <text>正在读取可选比赛…</text>
          </view>
          <view v-for="match in filteredManualMatchOptions" :key="match.matchId" class="plan-selector-item"
            :class="{ 'is-selected': isManualMatchSelected(match.matchId) }" @click="toggleManualMatchSelection(match)">
            <view class="plan-selector-check">
              <uni-icons v-if="isManualMatchSelected(match.matchId)" type="checkmarkempty" size="14" color="#ffffff" />
            </view>
            <view class="plan-selector-copy">
              <text class="plan-selector-name">{{ manualMatchName(match) }}</text>
              <text class="plan-selector-meta">🕒 {{ normalizeDateTime(match.matchTime) }}</text>
              <text v-if="match.matchCode" class="plan-selector-code">{{ match.matchCode }}</text>
            </view>
          </view>
          <view v-if="!manualMatchLoading && !filteredManualMatchOptions.length" class="plan-selector-empty">
            <text>没有符合条件的正常比赛</text>
          </view>
        </scroll-view>
        <view class="plan-selector-footer">
          <button class="plan-edit-footer-btn is-cancel" @click="closeManualMatchPicker">取消</button>
          <button class="plan-edit-footer-btn is-submit" @click="confirmManualMatchSelection">
            确认选择（{{ manualMatchSelection.length }}）
          </button>
        </view>
      </view>
    </view>

    <view v-if="selectorOpen" class="plan-selector-mask" @click="closeCombinationSelector">
      <view class="plan-selector-sheet" @click.stop>
        <view class="plan-selector-head">
          <view>
            <text class="plan-selector-title">选择回报组合</text>
            <text class="plan-selector-desc">已选 {{ selectorSelection.length }} 条，方案汇总将在确认后刷新</text>
          </view>
          <button class="plan-selector-close" @click="closeCombinationSelector">
            <uni-icons type="closeempty" size="18" color="#6f8178" />
          </button>
        </view>
        <view class="plan-selector-search">
          <uni-easyinput v-model="selectorKeyword" prefixIcon="search" placeholder="搜索组合编码或标题" :inputBorder="false" />
        </view>
        <scroll-view scroll-y class="plan-selector-list">
          <view v-for="combination in filteredAvailableCombinations" :key="combination.combinationId"
            class="plan-selector-item"
            :class="{ 'is-selected': isSelectorSelected(combination.combinationId), 'is-disabled': combination._disabled }"
            @click="toggleSelectorCombination(combination)">
            <view class="plan-selector-check">
              <uni-icons v-if="isSelectorSelected(combination.combinationId)" type="checkmarkempty" size="14"
                color="#ffffff" />
            </view>
            <view class="plan-selector-copy">
              <text class="plan-selector-code">{{ combination.combinationCode || '回报组合' }}</text>
              <text class="plan-selector-name">{{ combination.combinationTitle || '未命名回报组合' }}</text>
              <text class="plan-selector-meta">{{ combination.matchCount || 0 }} 场 · 预计回报
                {{ formatNumber(combination.estimatedReturn) }}</text>
              <text v-if="combination._disabled" class="plan-selector-lock">已被其他方案引用，暂不可选</text>
            </view>
          </view>
          <view v-if="!filteredAvailableCombinations.length" class="plan-selector-empty">
            <text>没有符合条件的已采用回报组合</text>
          </view>
        </scroll-view>
        <view class="plan-selector-footer">
          <button class="plan-edit-footer-btn is-cancel" @click="closeCombinationSelector">取消</button>
          <button class="plan-edit-footer-btn is-submit" @click="confirmCombinationSelection">
            确认选择（{{ selectorSelection.length }}）
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import config from '@/config';
import { getToken } from '@/utils/auth';
import {
  addPlan,
  getPlanInfo,
  MANUAL_COMBINATION_TEMP_IMAGE_UPLOAD_URL,
  removeManualCombinationImageForApp,
  removeManualCombinationTempImage,
  updatePlan,
} from '@/api/fx67ll/dortmund/plan';
import {
  getReturnCombinationInfo,
  getReturnCombinationList,
  getReturnGenerationInfo,
} from '@/api/fx67ll/dortmund/return';
import { getActiveOdds, getMatchList } from '@/api/fx67ll/dortmund/match';
import { formatNumber, normalizeDateTime, selectionTypeLabel } from '@/pages/dortmund/common/format';

const CONTENT_LIMIT = 1023;
const REMARK_LIMIT = 1023;
const MANUAL_MATCH_LIMIT = 8;
const COMBINATION_TITLE_LIMIT = 233;
// 与后端 DortmundModuleConfig.Return.MAX_RETURN_IMAGES 保持一致
const MANUAL_IMAGE_LIMIT = 3;
const ODDS_FIELD_BY_TYPE = Object.freeze({
  HW: 'homeWinOdds',
  DR: 'drawOdds',
  AW: 'awayWinOdds',
  HH: 'handicapHomeWinOdds',
  HD: 'handicapDrawOdds',
  HA: 'handicapAwayWinOdds',
});
const ODDS_TYPE_ORDER = Object.freeze(['HW', 'DR', 'AW', 'HH', 'HD', 'HA']);
const MANUAL_ACTUAL_FIELDS = Object.freeze([
  { key: 'actualPrincipal', kind: 'amount', label: '实际本金', unit: '元', placeholder: '如 100.00' },
  { key: 'actualOdds', kind: 'rate', label: '实际倍率', unit: '倍', placeholder: '如 3.250000' },
  { key: 'actualReturn', kind: 'amount', label: '实际回报', unit: '元', placeholder: '如 325.00' },
]);

const FINANCE_FIELDS = {
  expected: {
    principal: 'planExpectedPrincipal',
    odds: 'planExpectedOdds',
    return: 'planExpectedReturn',
  },
  actual: {
    principal: 'planActualPrincipal',
    odds: 'planActualOdds',
    return: 'planActualReturn',
  },
};

function hasText(value) {
  return value !== null && value !== undefined && String(value).trim() !== '';
}

function toNumber(value) {
  if (!hasText(value)) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function toInputString(value) {
  return value === null || value === undefined ? '' : String(value);
}

function formatAmount(value) {
  return Number(value).toFixed(2);
}

function formatRate(value) {
  return Number(value).toFixed(6);
}

function formatAutoNumber(value, scale) {
  if (!Number.isFinite(value)) return '';
  return Number(value.toFixed(scale)).toString();
}

function sanitizeDecimalInput(value, maxFractionDigits) {
  let next = String(value ?? '').replace(/[^\d.]/g, '');
  const parts = next.split('.');
  if (parts.length > 2) next = `${parts[0]}.${parts.slice(1).join('')}`;
  const normalizedParts = next.split('.');
  if (normalizedParts[1] && normalizedParts[1].length > maxFractionDigits) {
    next = `${normalizedParts[0]}.${normalizedParts[1].slice(0, maxFractionDigits)}`;
  }
  return next;
}

function normalizeText(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function buildEmptyManualCombination() {
  return {
    combinationId: null,
    combinationTitle: '',
    combinedOdds: null,
    estimatedReturn: '',
    deviationAmount: '',
    actualPrincipal: '',
    actualOdds: '',
    actualReturn: '',
    images: [],
    matches: [],
  };
}

function cloneManualCombination(combination) {
  const source = combination || {};
  return {
    ...buildEmptyManualCombination(),
    ...source,
    images: Array.isArray(source.images) ? source.images.map((image) => ({ ...image })) : [],
    matches: (Array.isArray(source.matches) ? source.matches : []).map((match) => ({
      ...match,
      _oddsData: null,
      _oddsLoading: false,
      _oddsLoadFailed: false,
    })),
  };
}

export default {
  name: 'PlanEditPage',
  data() {
    return {
      planId: null,
      isUpdate: false,
      planSaved: false,
      loading: false,
      submitting: false,
      combinationsLoading: false,
      form: {
        planContent: '',
        planRemark: '',
        planExpectedPrincipal: '',
        planExpectedOdds: '',
        planExpectedReturn: '',
        planActualPrincipal: '',
        planActualOdds: '',
        planActualReturn: '',
      },
      limits: {
        content: CONTENT_LIMIT,
        remark: REMARK_LIMIT,
      },
      expectedFields: [
        { key: 'planExpectedPrincipal', label: '预计本金', kind: 'principal', placeholder: '例如 100.00', unit: '元' },
        { key: 'planExpectedOdds', label: '预计倍率', kind: 'odds', placeholder: '例如 2.250000', unit: '倍' },
        { key: 'planExpectedReturn', label: '预计回报', kind: 'return', placeholder: '例如 225.00', unit: '元' },
      ],
      actualFields: [
        { key: 'planActualPrincipal', label: '实际本金', kind: 'principal', placeholder: '例如 100.00', unit: '元' },
        { key: 'planActualOdds', label: '实际倍率', kind: 'odds', placeholder: '例如 2.250000', unit: '倍' },
        { key: 'planActualReturn', label: '实际回报', kind: 'return', placeholder: '例如 225.00', unit: '元' },
      ],
      combinationIds: [],
      selectedCombinations: [],
      availableCombinations: [],
      manualCombinations: [],
      financeManuallyEdited: false,
      selectorOpen: false,
      selectorKeyword: '',
      selectorSelection: [],
      manualEditorOpen: false,
      manualEditorBodyHeight: '',
      manualEditorScrollLock: null,
      manualEditorMode: 'add',
      manualEditorIndex: -1,
      manualEditorForm: buildEmptyManualCombination(),
      manualEditorSaving: false,
      manualEditorOriginalImageIds: [],
      manualLastExpectedField: '',
      manualActualNote: '',
      manualMatchPickerOpen: false,
      manualMatchLoading: false,
      manualMatchKeyword: '',
      manualAvailableMatches: [],
      manualMatchSelection: [],
      manualMatchLimit: MANUAL_MATCH_LIMIT,
      combinationTitleLimit: COMBINATION_TITLE_LIMIT,
      manualImageLimit: MANUAL_IMAGE_LIMIT,
      manualActualFields: MANUAL_ACTUAL_FIELDS,
      manualImageUploading: false,
    };
  },
  computed: {
    selectedCombinationViews() {
      const map = new Map();
      this.availableCombinations.forEach((item) => map.set(String(item.combinationId), item));
      this.selectedCombinations.forEach((item) => map.set(String(item.combinationId), { ...map.get(String(item.combinationId)), ...item }));
      return this.combinationIds.map((id, index) => {
        const row = map.get(String(id)) || { combinationId: id };
        return {
          ...row,
          _animationStyle: `animation-delay: ${Math.min(index, 6) * 45}ms`,
        };
      });
    },
    manualCombinationViews() {
      return this.manualCombinations.map((combination, index) => {
        const expectedReturn = toNumber(combination.estimatedReturn);
        const deviationAmount = toNumber(combination.deviationAmount);
        return {
          ...combination,
          _key: combination.combinationId || `manual-${index}`,
          _matchCount: Array.isArray(combination.matches)
            ? combination.matches.length : Number(combination.matchCount || 0),
          _imageCount: Array.isArray(combination.images)
            ? combination.images.filter((image) => image && image.imageId).length
            : Number(combination.imageCount || 0),
          _expectedPrincipal: expectedReturn !== null && deviationAmount !== null
            ? expectedReturn - deviationAmount : null,
          _actualText: `本金 ${formatNumber(combination.actualPrincipal)} × `
            + `${formatNumber(combination.actualOdds, 4)} = ${formatNumber(combination.actualReturn)}`,
          _selectionText: (combination.matches || [])
            .map((match) => selectionTypeLabel(match.selectionType))
            .filter(Boolean)
            .join(' / '),
        };
      });
    },
    filteredAvailableCombinations() {
      const keyword = String(this.selectorKeyword || '').trim().toLowerCase();
      return this.availableCombinations.filter((item) => {
        if (!keyword) return true;
        return `${item.combinationCode || ''} ${item.combinationTitle || ''}`.toLowerCase().includes(keyword);
      });
    },
    manualEditorReadOnly() {
      return this.manualEditorMode === 'view';
    },
    pageMetaStyle() {
      return this.manualEditorOpen ? 'overflow: hidden;' : '';
    },
    manualEditorTitle() {
      if (this.manualEditorReadOnly) return '查看手动补充回报组合';
      return this.manualEditorForm.combinationId ? '编辑手动补充回报组合' : '新增手动补充回报组合';
    },
    manualEditorCombinedOdds() {
      const matches = this.manualEditorForm.matches || [];
      if (!matches.length) return null;
      let total = 1;
      for (const match of matches) {
        const value = toNumber(match.oddsValueSnapshot);
        if (value === null || value <= 0 || !match.selectionType || !match.oddsId) return null;
        total *= value;
      }
      return Number.isFinite(total) && total > 0 ? total : null;
    },
    manualEditorExpectedPrincipal() {
      const estimatedReturn = toNumber(this.manualEditorForm.estimatedReturn);
      const deviationAmount = toNumber(this.manualEditorForm.deviationAmount);
      if (estimatedReturn === null || deviationAmount === null) return null;
      const principal = estimatedReturn - deviationAmount;
      return principal > 0 ? principal : null;
    },
    manualEditorImageViews() {
      return (this.manualEditorForm.images || [])
        .filter((image) => image && image.imageId)
        .map((image) => ({
          ...image,
          url: this.resolveImageUrl(image.objectKey),
        }))
        .filter((image) => image.url);
    },
    filteredManualMatchOptions() {
      const keyword = normalizeText(this.manualMatchKeyword).toLowerCase();
      return this.manualAvailableMatches.filter((match) => {
        if (!keyword) return true;
        return `${match.homeTeamName || ''} ${match.awayTeamName || ''} ${match.matchCode || ''}`
          .toLowerCase().includes(keyword);
      });
    },
  },
  onLoad(options) {
    this.planId = Number(options && options.planId) || null;
    this.isUpdate = Boolean(this.planId);
    uni.setNavigationBarTitle({ title: this.isUpdate ? '修改方案计划' : '新建方案计划' });
    if (this.isUpdate) {
      this.loadPlan();
    } else {
      this.loadAvailableCombinations();
    }
  },
  onUnload() {
    // 页面中止或系统返回时回收尚未随方案提交的临时凭证，已保存记录不受影响。
    if (!this.planSaved) this.releaseAllDraftTempImages();
    this.unlockManualEditorPageScroll();
  },
  onResize() {
    if (this.manualEditorOpen) {
      this.$nextTick(() => this.measureManualEditorBodyHeight());
    }
  },
  methods: {
    formatNumber,
    formatManualMatchIndex(index) {
      return String(Number(index) + 1).padStart(2, '0');
    },
    loadPlan() {
      this.loading = true;
      getPlanInfo(this.planId).then((res) => {
        if (res?.code !== 200 || !res.data) return;
        const detail = res.data || {};
        this.form = {
          planContent: detail.planContent || '',
          planRemark: detail.planRemark || '',
          planExpectedPrincipal: toInputString(detail.planExpectedPrincipal),
          planExpectedOdds: toInputString(detail.planExpectedOdds),
          planExpectedReturn: toInputString(detail.planExpectedReturn),
          planActualPrincipal: toInputString(detail.planActualPrincipal),
          planActualOdds: toInputString(detail.planActualOdds),
          planActualReturn: toInputString(detail.planActualReturn),
        };
        this.combinationIds = (Array.isArray(detail.combinationIds) ? detail.combinationIds : [])
          .map((id) => Number(id)).filter(Boolean);
        this.manualCombinations = Array.isArray(detail.manualCombinations) ? detail.manualCombinations : [];
        // 编辑页首次打开始终按当前关联明细重建自动值，避免历史确认值掩盖最新汇总。
        this.financeManuallyEdited = false;
        return Promise.all([
          this.loadAvailableCombinations(),
          this.loadCombinationDetails(this.combinationIds, false),
        ]).then(() => this.applyAutoFinance(true));
      }).catch(() => {
        uni.showToast({ title: '方案详情加载失败', icon: 'none' });
      }).finally(() => {
        this.loading = false;
      });
    },
    loadAvailableCombinations() {
      return getReturnCombinationList({ pageNum: 1, pageSize: 100, adoptedFlag: 'Y' })
        .then((res) => {
          const rows = res?.code === 200 && Array.isArray(res.rows) ? res.rows : [];
          const currentIds = new Set(this.combinationIds.map((id) => String(id)));
          this.availableCombinations = rows.map((item) => {
            const planLocked = Boolean(item.planLinked) && !currentIds.has(String(item.combinationId));
            return {
              ...item,
              _planLocked: planLocked,
              _disabled: planLocked,
            };
          });
        }).catch(() => {
          this.availableCombinations = [];
        });
    },
    loadCombinationDetails(ids, forceAggregate) {
      const normalizedIds = [...new Set((Array.isArray(ids) ? ids : []).map((id) => Number(id)).filter(Boolean))];
      if (!normalizedIds.length) {
        this.selectedCombinations = [];
        if (forceAggregate || !this.financeManuallyEdited) this.applyAutoFinance(Boolean(forceAggregate));
        return Promise.resolve();
      }
      this.combinationsLoading = true;
      return Promise.all(normalizedIds.map((combinationId) => getReturnCombinationInfo(combinationId)
        .then((res) => {
          const combination = res?.code === 200 ? (res.data || {}) : {};
          if (!combination.generationId) return { ...combination, combinationId };
          return getReturnGenerationInfo(combination.generationId)
            .then((generationRes) => ({
              ...combination,
              combinationId,
              generationInputAmount: Number(generationRes?.data?.inputAmount || 0),
            }))
            .catch(() => ({ ...combination, combinationId, generationInputAmount: 0 }));
        })
        .catch(() => {
          const fallback = this.availableCombinations.find((item) => String(item.combinationId) === String(combinationId));
          return { ...(fallback || {}), combinationId };
        })))
        .then((rows) => {
          this.selectedCombinations = rows;
          if (forceAggregate || (!this.financeManuallyEdited && normalizedIds.length)) {
            this.applyAutoFinance(Boolean(forceAggregate));
          }
        })
        .finally(() => {
          this.combinationsLoading = false;
        });
    },
    /**
     * 实际口径只汇总组合中真实登记的实际本金与实际回报，不再由实际倍率推测缺失值。
     * 预计口径汇总关联组合的预计本金/回报，以及手动补充组合的实际本金/回报。
     */
    applyAutoFinance(force) {
      if (!force && this.financeManuallyEdited) return;
      let totalExpectedPrincipal = 0;
      let totalExpectedReturn = 0;
      let totalActualPrincipal = 0;
      let totalActualReturn = 0;
      let hasExpectedPrincipal = false;
      let hasExpectedReturn = false;
      const addExpected = (principal, returnValue) => {
        const principalValue = toNumber(principal);
        const returnAmount = toNumber(returnValue);
        if (principalValue !== null) {
          totalExpectedPrincipal += principalValue;
          hasExpectedPrincipal = true;
        }
        if (returnAmount !== null) {
          totalExpectedReturn += returnAmount;
          hasExpectedReturn = true;
        }
      };
      const addRecordedActual = (combination) => {
        const principalValue = toNumber(combination && combination.actualPrincipal);
        const returnAmount = toNumber(combination && combination.actualReturn);
        if (principalValue !== null) {
          totalActualPrincipal += principalValue;
        }
        if (returnAmount !== null) {
          totalActualReturn += returnAmount;
        }
      };
      this.selectedCombinations.forEach((combination) => {
        const generationInput = toNumber(combination.generationInputAmount);
        const estimatedReturn = toNumber(combination.estimatedReturn);
        const deviationAmount = toNumber(combination.deviationAmount);
        const fallbackInput = generationInput === null && estimatedReturn !== null && deviationAmount !== null
          ? estimatedReturn - deviationAmount : null;
        addExpected(generationInput === null ? fallbackInput : generationInput, estimatedReturn);
        addRecordedActual(combination);
      });
      this.manualCombinations.forEach((combination) => {
        // 手动补充组合未接入统一生成批次，预计口径直接使用已登记的实际本金与实际回报。
        addExpected(combination.actualPrincipal, combination.actualReturn);
        addRecordedActual(combination);
      });
      this.form.planExpectedPrincipal = hasExpectedPrincipal ? formatAmount(totalExpectedPrincipal) : '';
      this.form.planExpectedReturn = hasExpectedReturn ? formatAmount(totalExpectedReturn) : '';
      this.form.planExpectedOdds = hasExpectedPrincipal && hasExpectedReturn && totalExpectedPrincipal > 0
        ? formatRate(totalExpectedReturn / totalExpectedPrincipal) : '';
      // 实际口径即使没有来源或金额为 0，也展示明确的零值，避免用户误以为自动计算失败。
      this.form.planActualPrincipal = formatAmount(totalActualPrincipal);
      this.form.planActualReturn = formatAmount(totalActualReturn);
      this.form.planActualOdds = totalActualPrincipal > 0
        ? formatRate(totalActualReturn / totalActualPrincipal) : formatRate(0);
      this.financeManuallyEdited = false;
    },
    handleFinanceInput(groupKey, kind, event) {
      const group = FINANCE_FIELDS[groupKey];
      if (!group) return;
      const maxFractionDigits = kind === 'odds' ? 6 : 2;
      const value = sanitizeDecimalInput(event?.detail?.value, maxFractionDigits);
      this.form[group[kind]] = value;
      this.financeManuallyEdited = true;
      this.recalculateFinanceGroup(group, kind);
    },
    recalculateFinanceGroup(group, changedKind) {
      const principal = toNumber(this.form[group.principal]);
      const odds = toNumber(this.form[group.odds]);
      const actualReturn = toNumber(this.form[group.return]);
      if (changedKind === 'principal' || changedKind === 'odds') {
        if (principal !== null && odds !== null) {
          this.form[group.return] = formatAmount(principal * odds);
        }
        return;
      }
      if (changedKind === 'return' && actualReturn !== null) {
        if (principal !== null && principal > 0) {
          this.form[group.odds] = formatRate(actualReturn / principal);
        } else if (odds !== null && odds > 0) {
          this.form[group.principal] = formatAmount(actualReturn / odds);
        }
      }
    },
    refreshAggregate() {
      if (this.combinationsLoading) {
        return;
      }
      if (!this.combinationIds.length && !this.manualCombinations.length) {
        uni.showToast({ title: '暂无可汇总的回报组合', icon: 'none' });
        return;
      }
      this.financeManuallyEdited = false;
      const request = this.combinationIds.length
        ? this.loadCombinationDetails(this.combinationIds, true)
        : Promise.resolve(this.applyAutoFinance(true));
      request.then(() => {
        uni.showToast({ title: '已重新汇总六项指标', icon: 'none' });
      });
    },
    openCombinationSelector() {
      this.selectorSelection = [...this.combinationIds];
      this.selectorKeyword = '';
      this.selectorOpen = true;
    },
    closeCombinationSelector() {
      this.selectorOpen = false;
    },
    isSelectorSelected(combinationId) {
      return this.selectorSelection.some((id) => String(id) === String(combinationId));
    },
    toggleSelectorCombination(combination) {
      if (!combination || combination._disabled) return;
      if (this.isSelectorSelected(combination.combinationId)) {
        this.selectorSelection = this.selectorSelection.filter((id) => String(id) !== String(combination.combinationId));
      } else {
        this.selectorSelection = [...this.selectorSelection, combination.combinationId];
      }
    },
    confirmCombinationSelection() {
      this.combinationIds = [...this.selectorSelection];
      this.selectorOpen = false;
      this.financeManuallyEdited = false;
      this.loadCombinationDetails(this.combinationIds, true);
    },
    removeSelectedCombination(combinationId) {
      this.combinationIds = this.combinationIds.filter((id) => String(id) !== String(combinationId));
      this.loadCombinationDetails(this.combinationIds, true);
    },
    resolveImageUrl(objectKey) {
      if (!objectKey) return '';
      if (/^(https?:)?\/\//i.test(objectKey) || String(objectKey).startsWith('data:')) {
        return objectKey;
      }
      return config.baseUrl + objectKey;
    },
    manualMatchName(match) {
      if (!match) return '比赛待补充';
      const teams = [match.homeTeamName, match.awayTeamName].filter(Boolean).join(' VS ');
      return teams || match.matchCode || `比赛 #${match.matchId || '-'}`;
    },
    buildManualEditorMatch(source) {
      const value = source || {};
      return {
        itemId: value.itemId || null,
        matchId: value.matchId || null,
        oddsId: value.oddsId || null,
        selectionType: value.selectionType || '',
        oddsValueSnapshot: value.oddsValueSnapshot ?? value.oddsValue ?? null,
        matchCode: value.matchCode || '',
        homeTeamName: value.homeTeamName || '',
        awayTeamName: value.awayTeamName || '',
        matchTime: value.matchTime || '',
        _oddsData: null,
        _oddsLoading: false,
        _oddsLoadFailed: false,
      };
    },
    openManualEditor(combination, index, mode = 'edit') {
      this.manualEditorMode = mode;
      this.manualEditorIndex = Number.isInteger(index) ? index : -1;
      this.manualEditorForm = combination ? cloneManualCombination(combination) : buildEmptyManualCombination();
      this.manualEditorOriginalImageIds = (this.manualEditorForm.images || [])
        .map((image) => image.imageId)
        .filter(Boolean);
      this.manualLastExpectedField = hasText(this.manualEditorForm.estimatedReturn) ? 'estimatedReturn'
        : (hasText(this.manualEditorForm.deviationAmount) ? 'deviationAmount' : '');
      this.manualActualNote = '';
      this.manualEditorOpen = true;
      this.manualEditorBodyHeight = '';
      this.lockManualEditorPageScroll();
      this.$nextTick(() => this.measureManualEditorBodyHeight());
      if (!this.manualEditorReadOnly) {
        this.manualEditorForm.matches.forEach((match) => this.loadManualEditorOdds(match));
      }
    },
    closeManualEditor() {
      if (this.manualEditorSaving) return;
      this.releaseNewManualTempImages();
      this.unlockManualEditorPageScroll();
      this.manualEditorBodyHeight = '';
      this.manualEditorOpen = false;
      this.manualMatchPickerOpen = false;
      this.manualEditorForm = buildEmptyManualCombination();
    },
    measureManualEditorBodyHeight() {
      if (!this.manualEditorOpen) return;
      const query = uni.createSelectorQuery().in(this);
      query.select('.plan-manual-editor-sheet').boundingClientRect();
      query.select('.plan-manual-editor-head').boundingClientRect();
      query.select('.plan-manual-editor-footer').boundingClientRect();
      query.exec((rects) => {
        if (!this.manualEditorOpen) return;
        const [sheet, head, footer] = rects || [];
        if (!sheet || !head) return;
        const availableHeight = Math.floor(sheet.height - head.height - (footer ? footer.height : 0));
        if (availableHeight > 0) {
          this.manualEditorBodyHeight = `${availableHeight}px`;
        }
      });
    },
    lockManualEditorPageScroll() {
      // #ifdef H5
      if (this.manualEditorScrollLock) return;
      const pages = getCurrentPages();
      const current = pages && pages.length ? pages[pages.length - 1] : null;
      const page = current && current.$vm && current.$vm.$el && current.$vm.$el.closest
        ? current.$vm.$el.closest('uni-page') : null;
      const wrapper = page ? page.querySelector('uni-page-wrapper') : null;
      this.manualEditorScrollLock = {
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
    unlockManualEditorPageScroll() {
      // #ifdef H5
      const lock = this.manualEditorScrollLock;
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
      this.manualEditorScrollLock = null;
      // #endif
    },
    releaseNewManualTempImages() {
      const originalIds = new Set(this.manualEditorOriginalImageIds.map((id) => String(id)));
      (this.manualEditorForm.images || [])
        .filter((image) => image && image.imageId && image.imageState === 'T'
          && !originalIds.has(String(image.imageId)))
        .forEach((image) => {
          removeManualCombinationTempImage(image.imageId).catch(() => { });
        });
    },
    releaseManualImages(images) {
      (images || [])
        .filter((image) => image && image.imageId && image.imageState === 'T')
        .forEach((image) => {
          removeManualCombinationTempImage(image.imageId).catch(() => { });
        });
    },
    releaseAllDraftTempImages() {
      this.manualCombinations.forEach((combination) => this.releaseManualImages(combination.images));
      this.releaseManualImages(this.manualEditorForm.images);
    },
    manualOddsOptionsFor(match) {
      return ODDS_TYPE_ORDER.map((type) => {
        const rawValue = match && match._oddsData
          ? match._oddsData[ODDS_FIELD_BY_TYPE[type]]
          : (match && match.selectionType === type ? match.oddsValueSnapshot : null);
        const numeric = Number(rawValue);
        const available = match && match._oddsData
          ? Number.isFinite(numeric) && numeric > 0
          : match && match.selectionType === type && Number.isFinite(numeric) && numeric > 0;
        return {
          type,
          label: selectionTypeLabel(type),
          value: numeric,
          available,
          displayValue: available ? numeric.toFixed(4) : '--',
        };
      });
    },
    async loadManualEditorOdds(match) {
      if (!match || !match.matchId) return;
      match._oddsLoading = true;
      match._oddsLoadFailed = false;
      try {
        const response = await getActiveOdds(match.matchId);
        const odds = response?.data || null;
        if (!odds) {
          match._oddsData = null;
          match._oddsLoadFailed = true;
          match.selectionType = '';
          match.oddsId = null;
          return;
        }
        match._oddsData = odds;
        match.oddsId = odds.oddsId || match.oddsId;
        const current = this.manualOddsOptionsFor(match)
          .find((option) => option.type === match.selectionType && option.available);
        if (current) {
          match.oddsValueSnapshot = current.value;
        } else {
          const first = this.manualOddsOptionsFor(match).find((option) => option.available);
          match.selectionType = first ? first.type : '';
          match.oddsValueSnapshot = first ? first.value : null;
        }
        this.syncManualExpected();
      } catch (error) {
        match._oddsData = null;
        match._oddsLoadFailed = true;
        match.selectionType = '';
        match.oddsId = null;
      } finally {
        match._oddsLoading = false;
      }
    },
    selectManualOddsType(match, type) {
      if (this.manualEditorReadOnly || !match) return;
      const option = this.manualOddsOptionsFor(match).find((item) => item.type === type);
      if (!option || !option.available) return;
      match.selectionType = type;
      match.oddsValueSnapshot = option.value;
      if (match._oddsData && match._oddsData.oddsId) match.oddsId = match._oddsData.oddsId;
      this.syncManualExpected();
    },
    removeManualEditorMatch(index) {
      if (this.manualEditorReadOnly) return;
      this.manualEditorForm.matches.splice(index, 1);
      this.syncManualExpected();
    },
    handleManualExpectedInput(key, event) {
      if (this.manualEditorReadOnly) return;
      const value = sanitizeDecimalInput(event?.detail?.value, 2);
      this.manualEditorForm[key] = value;
      this.manualLastExpectedField = key;
      if (!normalizeText(value)) return;
      this.syncManualExpected();
    },
    syncManualExpected() {
      if (this.manualEditorReadOnly || this.manualEditorCombinedOdds === null) return;
      const odds = this.manualEditorCombinedOdds;
      if (this.manualLastExpectedField === 'deviationAmount') {
        const deviation = toNumber(this.manualEditorForm.deviationAmount);
        if (deviation === null || odds <= 1) return;
        const principal = deviation / (odds - 1);
        if (!Number.isFinite(principal) || principal <= 0) return;
        this.manualEditorForm.estimatedReturn = formatAutoNumber(principal * odds, 2);
        return;
      }
      const estimatedReturn = toNumber(this.manualEditorForm.estimatedReturn);
      if (estimatedReturn === null || odds <= 0) return;
      const principal = estimatedReturn / odds;
      if (!Number.isFinite(principal) || principal <= 0) return;
      this.manualEditorForm.deviationAmount = formatAutoNumber(estimatedReturn - principal, 2);
    },
    handleManualActualInput(key, kind, event) {
      if (this.manualEditorReadOnly) return;
      const value = sanitizeDecimalInput(event?.detail?.value, kind === 'rate' ? 6 : 2);
      this.manualEditorForm[key] = value;
      this.manualActualNote = '';
      const principal = toNumber(this.manualEditorForm.actualPrincipal);
      const odds = toNumber(this.manualEditorForm.actualOdds);
      const actualReturn = toNumber(this.manualEditorForm.actualReturn);
      const filledCount = [principal, odds, actualReturn].filter((item) => item !== null).length;
      if (filledCount !== 2) return;
      if (principal !== null && odds !== null) {
        if (principal <= 0 || odds <= 0) return;
        this.manualEditorForm.actualReturn = formatAutoNumber(principal * odds, 2);
        this.manualActualNote = '已按实际本金 × 实际倍率推算实际回报';
        return;
      }
      if (principal !== null && actualReturn !== null) {
        if (principal <= 0) return;
        this.manualEditorForm.actualOdds = formatAutoNumber(actualReturn / principal, 6);
        this.manualActualNote = '已按实际回报 ÷ 实际本金推算实际倍率';
        return;
      }
      if (odds !== null && actualReturn !== null) {
        if (odds <= 0) return;
        this.manualEditorForm.actualPrincipal = formatAutoNumber(actualReturn / odds, 2);
        this.manualActualNote = '已按实际回报 ÷ 实际倍率推算实际本金';
      }
    },
    openManualMatchPicker() {
      if (this.manualEditorReadOnly) return;
      this.manualMatchSelection = this.manualEditorForm.matches.map((match) => match.matchId);
      this.manualMatchKeyword = '';
      this.manualMatchPickerOpen = true;
      this.loadManualMatches();
    },
    closeManualMatchPicker() {
      this.manualMatchPickerOpen = false;
    },
    loadManualMatches() {
      this.manualMatchLoading = true;
      return getMatchList({ pageNum: 1, pageSize: 200, matchStatus: '0', hasActiveOdds: 'Y' })
        .then((res) => {
          this.manualAvailableMatches = res?.code === 200
            ? (res.rows || []).map((match) => ({ ...match })) : [];
        })
        .catch(() => {
          this.manualAvailableMatches = [];
        })
        .finally(() => {
          this.manualMatchLoading = false;
        });
    },
    isManualMatchSelected(matchId) {
      return this.manualMatchSelection.some((id) => String(id) === String(matchId));
    },
    toggleManualMatchSelection(match) {
      if (!match) return;
      if (this.isManualMatchSelected(match.matchId)) {
        this.manualMatchSelection = this.manualMatchSelection
          .filter((id) => String(id) !== String(match.matchId));
        return;
      }
      if (this.manualMatchSelection.length >= this.manualMatchLimit) {
        uni.showToast({ title: `最多关联 ${this.manualMatchLimit} 场比赛`, icon: 'none' });
        return;
      }
      this.manualMatchSelection = [...this.manualMatchSelection, match.matchId];
    },
    confirmManualMatchSelection() {
      const selectedIds = new Set(this.manualMatchSelection.map((id) => String(id)));
      const existing = new Map(this.manualEditorForm.matches.map((match) => [String(match.matchId), match]));
      const nextMatches = this.manualAvailableMatches
        .filter((match) => selectedIds.has(String(match.matchId)))
        .map((match) => {
          const current = existing.get(String(match.matchId));
          if (current) {
            current.homeTeamName = match.homeTeamName || current.homeTeamName;
            current.awayTeamName = match.awayTeamName || current.awayTeamName;
            current.matchCode = match.matchCode || current.matchCode;
            current.matchTime = match.matchTime || current.matchTime;
            return current;
          }
          return this.buildManualEditorMatch(match);
        });
      this.manualEditorForm.matches = nextMatches;
      this.manualMatchPickerOpen = false;
      nextMatches.filter((match) => !match._oddsData && !match._oddsLoading)
        .forEach((match) => this.loadManualEditorOdds(match));
    },
    chooseManualEditorImages() {
      if (this.manualEditorReadOnly || this.manualImageUploading) return;
      const remaining = this.manualImageLimit - this.manualEditorImageViews.length;
      if (remaining <= 0) return;
      uni.chooseImage({
        count: remaining,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const paths = res.tempFilePaths || [];
          if (paths.length) this.uploadManualEditorImages(paths);
        },
      });
    },
    async uploadManualEditorImages(paths) {
      this.manualImageUploading = true;
      let successCount = 0;
      for (const filePath of paths) {
        try {
          const image = await this.uploadManualEditorImage(filePath);
          this.manualEditorForm.images.push(image);
          successCount += 1;
        } catch (error) {
          // 单张失败不阻断剩余图片，错误提示由上传方法统一处理。
        }
      }
      this.manualImageUploading = false;
      if (successCount > 0) {
        uni.showToast({ title: `已添加 ${successCount} 张凭证`, icon: 'none' });
      }
    },
    uploadManualEditorImage(filePath) {
      return new Promise((resolve, reject) => {
        uni.uploadFile({
          url: config.baseUrl + MANUAL_COMBINATION_TEMP_IMAGE_UPLOAD_URL,
          filePath,
          name: 'file',
          header: { Authorization: 'Bearer ' + getToken() },
          success: (response) => {
            let payload = {};
            try {
              payload = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
            } catch (error) {
              payload = {};
            }
            if (response.statusCode === 200 && payload.code === 200 && payload.data?.imageId) {
              resolve({
                ...payload.data,
                imageState: payload.data.imageState || 'T',
              });
            } else {
              uni.showToast({ title: payload.msg || '凭证上传失败，请稍后重试', icon: 'none' });
              reject(payload);
            }
          },
          fail: () => {
            uni.showToast({ title: '凭证上传失败，请检查网络后重试', icon: 'none' });
            reject(new Error('upload failed'));
          },
        });
      });
    },
    previewManualEditorImage(image) {
      const urls = this.manualEditorImageViews.map((item) => item.url).filter(Boolean);
      if (!urls.length || !image?.url) return;
      uni.previewImage({ current: image.url, urls });
    },
    removeManualEditorImage(image) {
      if (this.manualEditorReadOnly || !image?.imageId) return;
      const request = image.imageState === 'T'
        ? removeManualCombinationTempImage(image.imageId)
        : removeManualCombinationImageForApp(this.planId, this.manualEditorForm.combinationId, image.imageId);
      request.then(() => {
        this.manualEditorForm.images = this.manualEditorForm.images
          .filter((row) => String(row.imageId) !== String(image.imageId));
      }).catch(() => {
        // request.js 已统一提示服务端业务错误
      });
    },
    validateManualEditor() {
      const title = normalizeText(this.manualEditorForm.combinationTitle);
      if (!title) {
        uni.showToast({ title: '请填写组合名称', icon: 'none' });
        return false;
      }
      if (title.length > COMBINATION_TITLE_LIMIT) {
        uni.showToast({ title: `组合名称不能超过 ${COMBINATION_TITLE_LIMIT} 个字符`, icon: 'none' });
        return false;
      }
      const matches = this.manualEditorForm.matches || [];
      if (!matches.length || matches.length > this.manualMatchLimit) {
        uni.showToast({ title: `请选择 1 至 ${this.manualMatchLimit} 场关联比赛`, icon: 'none' });
        return false;
      }
      if (matches.some((match) => match._oddsLoading)) {
        uni.showToast({ title: '比赛倍率仍在加载，请稍后保存', icon: 'none' });
        return false;
      }
      if (matches.some((match) => match._oddsLoadFailed || !match.selectionType || !match.oddsId)) {
        uni.showToast({ title: '请为每场比赛选择可用倍率', icon: 'none' });
        return false;
      }
      if (this.manualImageUploading) {
        uni.showToast({ title: '凭证仍在上传，请稍后保存', icon: 'none' });
        return false;
      }
      if (this.manualEditorCombinedOdds === null) {
        uni.showToast({ title: '组合倍率尚未计算完成', icon: 'none' });
        return false;
      }
      if (!hasText(this.manualEditorForm.estimatedReturn) && !hasText(this.manualEditorForm.deviationAmount)) {
        uni.showToast({ title: '请填写预计回报或偏差金额', icon: 'none' });
        return false;
      }
      if (this.manualEditorExpectedPrincipal === null) {
        uni.showToast({ title: '预计口径推算的本金必须大于 0', icon: 'none' });
        return false;
      }
      const principal = toNumber(this.manualEditorForm.actualPrincipal);
      const odds = toNumber(this.manualEditorForm.actualOdds);
      const actualReturn = toNumber(this.manualEditorForm.actualReturn);
      if (principal !== null && principal <= 0) {
        uni.showToast({ title: '实际本金必须大于 0', icon: 'none' });
        return false;
      }
      if (odds !== null && odds <= 0) {
        uni.showToast({ title: '实际倍率必须大于 0', icon: 'none' });
        return false;
      }
      if (actualReturn !== null && actualReturn < 0) {
        uni.showToast({ title: '实际回报不能小于 0', icon: 'none' });
        return false;
      }
      return true;
    },
    saveManualEditor() {
      if (!this.validateManualEditor()) return;
      const combination = cloneManualCombination(this.manualEditorForm);
      combination.combinationTitle = normalizeText(combination.combinationTitle);
      combination.combinedOdds = Number(this.manualEditorCombinedOdds.toFixed(6));
      combination.estimatedReturn = toNumber(combination.estimatedReturn);
      combination.deviationAmount = toNumber(combination.deviationAmount);
      combination.actualPrincipal = toNumber(combination.actualPrincipal);
      combination.actualOdds = toNumber(combination.actualOdds);
      combination.actualReturn = toNumber(combination.actualReturn);
      combination.matches = (Array.isArray(combination.matches) ? combination.matches : [])
        .map((match) => this.buildManualEditorMatch(match));
      if (this.manualEditorIndex >= 0 && this.manualEditorIndex < this.manualCombinations.length) {
        this.manualCombinations.splice(this.manualEditorIndex, 1, combination);
      } else {
        this.manualCombinations.push(combination);
      }
      this.unlockManualEditorPageScroll();
      this.manualEditorBodyHeight = '';
      this.manualEditorOpen = false;
      this.manualMatchPickerOpen = false;
      this.manualEditorForm = buildEmptyManualCombination();
      this.financeManuallyEdited = false;
      this.applyAutoFinance(true);
      uni.showToast({ title: '组合已加入当前方案', icon: 'none' });
    },
    removeManualCombination(index) {
      const combination = this.manualCombinations[index];
      if (!combination) return;
      uni.showModal({
        title: '删除手动补充组合',
        content: `确认删除“${combination.combinationTitle || '未命名组合'}”？删除后将重新汇总方案数值。`,
        confirmColor: '#d05b5b',
        success: (result) => {
          if (!result.confirm) return;
          this.releaseManualImages(combination.images);
          this.manualCombinations.splice(index, 1);
          this.financeManuallyEdited = false;
          this.applyAutoFinance(true);
        },
      });
    },
    validateFinance() {
      const actualGroup = FINANCE_FIELDS.actual;
      const actualLabels = { principal: '实际本金', odds: '实际倍率', return: '实际回报' };
      for (const key of Object.keys(actualLabels)) {
        if (!hasText(this.form[actualGroup[key]])) {
          uni.showToast({ title: `请填写${actualLabels[key]}`, icon: 'none' });
          return false;
        }
      }
      const validators = [
        { keys: [FINANCE_FIELDS.expected.principal, FINANCE_FIELDS.expected.return], label: '预计金额', digits: 2 },
        { keys: [FINANCE_FIELDS.actual.principal, FINANCE_FIELDS.actual.return], label: '实际金额', digits: 2 },
        { keys: [FINANCE_FIELDS.expected.odds], label: '预计倍率', digits: 6 },
        { keys: [FINANCE_FIELDS.actual.odds], label: '实际倍率', digits: 6 },
      ];
      for (const validator of validators) {
        for (const key of validator.keys) {
          const value = String(this.form[key] || '').trim();
          if (!value) continue;
          const pattern = new RegExp(`^\\d+(?:\\.\\d{1,${validator.digits}})?$`);
          if (!pattern.test(value)) {
            uni.showToast({ title: `${validator.label}格式不正确`, icon: 'none' });
            return false;
          }
        }
      }
      return true;
    },
    submitForm() {
      if (this.submitting) return;
      const content = String(this.form.planContent || '').trim();
      if (!content) {
        uni.showToast({ title: '请输入方案计划正文', icon: 'none' });
        return;
      }
      if (content.length > CONTENT_LIMIT || String(this.form.planRemark || '').length > REMARK_LIMIT) {
        uni.showToast({ title: '方案正文或说明超出长度限制', icon: 'none' });
        return;
      }
      if (!this.validateFinance()) return;
      const payload = {
        planContent: content,
        planRemark: String(this.form.planRemark || '').trim() || null,
        planExpectedPrincipal: hasText(this.form.planExpectedPrincipal) ? String(this.form.planExpectedPrincipal).trim() : null,
        planExpectedOdds: hasText(this.form.planExpectedOdds) ? String(this.form.planExpectedOdds).trim() : null,
        planExpectedReturn: hasText(this.form.planExpectedReturn) ? String(this.form.planExpectedReturn).trim() : null,
        planActualPrincipal: String(this.form.planActualPrincipal).trim(),
        planActualOdds: String(this.form.planActualOdds).trim(),
        planActualReturn: String(this.form.planActualReturn).trim(),
        combinationIds: this.combinationIds,
        manualCombinations: this.buildManualCombinationsPayload(),
      };
      if (this.isUpdate) {
        payload.planId = this.planId;
        payload.summaryUpdateFlag = 'Y';
      }
      this.submitting = true;
      const request = this.isUpdate ? updatePlan(payload) : addPlan(payload);
      request.then((res) => {
        if (res?.code !== 200) return;
        this.planSaved = true;
        uni.showToast({ title: this.isUpdate ? '方案修改已保存' : '方案创建成功', icon: 'success' });
        setTimeout(() => uni.navigateBack(), 420);
      }).catch(() => {
        // request.js 已展示服务端业务错误
      }).finally(() => {
        this.submitting = false;
      });
    },
    buildManualCombinationsPayload() {
      return this.manualCombinations.map((combination) => ({
        combinationId: combination.combinationId || null,
        combinationTitle: combination.combinationTitle,
        combinedOdds: combination.combinedOdds,
        estimatedReturn: combination.estimatedReturn,
        deviationAmount: combination.deviationAmount,
        actualPrincipal: combination.actualPrincipal,
        actualOdds: combination.actualOdds,
        actualReturn: combination.actualReturn,
        images: (Array.isArray(combination.images) ? combination.images : [])
          .filter((image) => image && image.imageId && image.imageState === 'T')
          .map((image) => ({ imageId: image.imageId })),
        matches: (Array.isArray(combination.matches) ? combination.matches : []).map((match) => ({
          itemId: match.itemId || null,
          matchId: match.matchId,
          oddsId: match.oddsId,
          selectionType: match.selectionType,
        })),
      }));
    },
    goBack() {
      if (this.submitting) return;
      this.releaseAllDraftTempImages();
      this.planSaved = true;
      uni.navigateBack();
    },
  },
};
</script>

<style lang="less">
@import url('./edit.less');
</style>
