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
          <view class="return-analysis-hero-flow">
            <text>选择比赛</text>
            <text class="return-analysis-hero-arrow">→</text>
            <text>后台分析</text>
            <text class="return-analysis-hero-arrow">→</text>
            <text>批次结果</text>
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
            <text class="return-analysis-section-desc">基础金额与实际目标均为必填，最多保留两位小数</text>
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
            :class="[option.tone, { 'is-active': form.preferenceCode === option.value }]"
            @click="selectPreference(option.value)">
            <text class="return-analysis-preference-icon">{{ option.icon }}</text>
            <view class="return-analysis-preference-copy">
              <text class="return-analysis-preference-title">{{ option.label }}</text>
              <text class="return-analysis-preference-desc">{{ option.description }}</text>
            </view>
            <uni-icons v-if="form.preferenceCode === option.value" type="checkmarkempty" size="15" color="#1e8f57" />
          </view>
        </view>

        <view class="return-analysis-advanced">
          <view class="return-analysis-advanced-head">
            <view>
              <text class="return-analysis-advanced-title">高级设置</text>
              <text class="return-analysis-advanced-desc">按需控制候选数量与倍率展示</text>
            </view>
            <text class="return-analysis-advanced-badge">可选</text>
          </view>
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
              <text class="return-analysis-config-desc">开启后向AI发送占位倍率，后端仍使用真实倍率复算</text>
            </view>
            <view class="return-analysis-switch" :class="{ 'is-on': form.hideOdds }" @click="toggleHideOdds">
              <view class="return-analysis-switch-thumb" />
            </view>
          </view>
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
        <view class="return-match-picker-search">
          <view class="return-match-picker-search-box">
            <uni-icons type="search" size="16" color="#7f9487" />
            <input v-model="matchKeyword" class="return-match-picker-search-input" placeholder="搜索比赛编号或球队"
              confirm-type="search" />
          </view>
          <button class="return-match-picker-all" @click="toggleSelectAllVisible">
            {{ pickerAllVisibleSelected ? '取消全选' : '全选可见' }}
          </button>
        </view>
        <scroll-view scroll-y class="return-match-picker-body" :style="{ height: pickerBodyHeight }">
          <view v-if="matchesLoading" class="return-match-picker-state">
            <view class="return-match-picker-loading" />
            <text>正在读取可用比赛…</text>
          </view>
          <view v-else-if="!filteredPickerMatches.length" class="return-match-picker-state">
            <text class="return-match-picker-state-icon">🔎</text>
            <text>没有匹配的比赛</text>
            <text class="return-match-picker-state-desc">请调整关键字，或先在比赛记录中维护有效倍率</text>
          </view>
          <view v-else class="return-match-picker-list">
            <view v-for="(match, index) in filteredPickerMatches" :key="match.matchId" class="return-match-picker-item"
              :class="{ 'is-selected': match._selected }" :style="{ animationDelay: `${Math.min(index, 8) * 28}ms` }"
              @click="togglePickerMatch(match)">
              <view class="return-match-picker-main">
                <view class="return-match-picker-item-head">
                  <text class="return-match-picker-code">{{ match.matchCode || '比赛' }}</text>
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
        </scroll-view>
        <view class="return-match-picker-footer">
          <button class="return-match-picker-cancel" @click="closeMatchPicker">取消</button>
          <button class="return-match-picker-confirm" @click="confirmMatchPicker">
            确定选择（{{ pickerSelection.length }}）
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getMatchList } from '@/api/fx67ll/dortmund/match';
import { startReturnAnalysis } from '@/api/fx67ll/dortmund/return';

const MAX_ANALYSIS_MATCHES = 23;
const MAX_BUSINESS_AMOUNT = 999999999999.99;
const AMOUNT_PATTERN = /^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/;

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

const PREFERENCE_OPTIONS = [
  {
    value: 'LOW_RISK_SINGLE_HIGH_STAKE',
    label: '低风险高投入单场',
    description: '优先稳定单场，集中投入',
    icon: '🛡️',
    tone: 'is-warm',
  },
  {
    value: 'LOW_RISK_SINGLE_SHORT_PARLAY',
    label: '低风险单场 / 短组合',
    description: '控制波动，优先短结构',
    icon: '🧩',
    tone: 'is-sky',
  },
  {
    value: 'BALANCED',
    label: '均衡投入均衡回报',
    description: '在风险、结构与回报之间平衡',
    icon: '⚖️',
    tone: 'is-green',
  },
  {
    value: 'HIGH_RISK_LOW_STAKE_LONG_PARLAY',
    label: '高风险小投入长组合',
    description: '小金额覆盖更多比赛',
    icon: '⚡',
    tone: 'is-rose',
  },
];

function normalizeMatchTime(value) {
  if (!value) return '时间待定';
  return String(value).replace('T', ' ').slice(0, 16);
}

function createClientRequestId() {
  return `app-ret-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default {
  data() {
    return {
      modeOptions: MODE_OPTIONS,
      preferenceOptions: PREFERENCE_OPTIONS,
      form: {
        generationMode: 'A',
        inputAmount: '',
        targetAmount: '',
        preferenceCode: 'BALANCED',
        hideOdds: true,
      },
      candidateMode: 'auto',
      candidateCount: 5,
      availableMatches: [],
      selectedMatches: [],
      matchesLoading: false,
      matchPickerOpen: false,
      matchKeyword: '',
      pickerSelection: [],
      pickerBodyHeight: '',
      pickerScrollLock: null,
      submitting: false,
      requestFingerprint: '',
      clientRequestId: '',
    };
  },
  computed: {
    pageMetaStyle() {
      return this.matchPickerOpen ? 'overflow: hidden;' : '';
    },
    selectedMatchViews() {
      return this.selectedMatches.map((match) => this.buildMatchView(match));
    },
    filteredPickerMatches() {
      const keyword = this.matchKeyword.trim().toLowerCase();
      return this.availableMatches
        .filter((match) => {
          if (!keyword) return true;
          const text = [
            match.matchCode,
            match.homeTeamName,
            match.awayTeamName,
            match.matchSummary,
          ].filter(Boolean).join(' ').toLowerCase();
          return text.includes(keyword);
        })
        .map((match) => ({
          ...this.buildMatchView(match),
          _selected: this.pickerSelection.includes(match.matchId),
        }));
    },
    pickerAllVisibleSelected() {
      const rows = this.filteredPickerMatches;
      return rows.length > 0 && rows.every((match) => match._selected);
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
      return '沿用 1–10 条弹性候选，由分析结果质量决定';
    },
  },
  onLoad() {
    this.loadAvailableMatches();
  },
  onResize() {
    if (this.matchPickerOpen) {
      this.$nextTick(() => this.measureMatchPickerBodyHeight());
    }
  },
  onUnload() {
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
    loadAvailableMatches() {
      if (this.matchesLoading) return;
      this.matchesLoading = true;
      getMatchList({
        pageNum: 1,
        pageSize: 200,
        matchStatus: '0',
        hasActiveOdds: 'Y',
      }).then((res) => {
        if (res?.code !== 200) return;
        const rows = Array.isArray(res.rows) ? res.rows : [];
        this.availableMatches = rows
          .filter((match) => match && match.matchId)
          .sort((left, right) => {
            const leftTime = new Date(String(left.matchTime || '').replace(/-/g, '/')).getTime() || 0;
            const rightTime = new Date(String(right.matchTime || '').replace(/-/g, '/')).getTime() || 0;
            return leftTime - rightTime;
          });
      }).catch(() => {
        this.availableMatches = [];
      }).finally(() => {
        this.matchesLoading = false;
      });
    },
    selectGenerationMode(value) {
      this.form.generationMode = value;
    },
    selectPreference(value) {
      this.form.preferenceCode = value;
    },
    handleAmountInput(key, event) {
      const value = event?.detail?.value ?? '';
      this.$set(this.form, key, value);
    },
    selectCandidateMode(value) {
      this.candidateMode = value;
    },
    changeCandidateCount(step) {
      const next = Number(this.candidateCount) + Number(step);
      this.candidateCount = Math.max(1, Math.min(10, next));
    },
    toggleHideOdds() {
      this.form.hideOdds = !this.form.hideOdds;
    },
    openMatchPicker() {
      this.pickerSelection = this.selectedMatches.map((match) => match.matchId);
      this.matchKeyword = '';
      this.matchPickerOpen = true;
      this.pickerBodyHeight = '';
      this.lockPageScroll();
      this.$nextTick(() => this.measureMatchPickerBodyHeight());
    },
    closeMatchPicker() {
      this.unlockPageScroll();
      this.pickerBodyHeight = '';
      this.matchPickerOpen = false;
    },
    togglePickerMatch(match) {
      if (!match || !match.matchId) return;
      const index = this.pickerSelection.indexOf(match.matchId);
      if (index >= 0) {
        this.pickerSelection.splice(index, 1);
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
      if (next.length >= MAX_ANALYSIS_MATCHES) {
        uni.showToast({ title: `已选满 ${MAX_ANALYSIS_MATCHES} 场比赛`, icon: 'none' });
      }
    },
    confirmMatchPicker() {
      const selectedIds = new Set(this.pickerSelection);
      this.selectedMatches = this.availableMatches.filter((match) => selectedIds.has(match.matchId));
      this.closeMatchPicker();
    },
    removeSelectedMatch(matchId) {
      this.selectedMatches = this.selectedMatches.filter((match) => match.matchId !== matchId);
    },
    measureMatchPickerBodyHeight() {
      if (!this.matchPickerOpen) return;
      const query = uni.createSelectorQuery().in(this);
      query.select('.return-match-picker-sheet').boundingClientRect();
      query.select('.return-match-picker-head').boundingClientRect();
      query.select('.return-match-picker-search').boundingClientRect();
      query.select('.return-match-picker-footer').boundingClientRect();
      query.exec((rects) => {
        if (!this.matchPickerOpen) return;
        const [sheet, head, search, footer] = rects || [];
        if (!sheet || !head) return;
        const availableHeight = Math.floor(
          sheet.height - head.height - (search ? search.height : 0) - (footer ? footer.height : 0),
        );
        if (availableHeight > 0) {
          this.pickerBodyHeight = `${availableHeight}px`;
        }
      });
    },
    lockPageScroll() {
      // #ifdef H5
      if (this.pickerScrollLock) return;
      const pages = getCurrentPages();
      const current = pages && pages.length ? pages[pages.length - 1] : null;
      const page = current && current.$vm && current.$vm.$el && current.$vm.$el.closest
        ? current.$vm.$el.closest('uni-page') : null;
      const wrapper = page ? page.querySelector('uni-page-wrapper') : null;
      this.pickerScrollLock = {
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
      const lock = this.pickerScrollLock;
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
      this.pickerScrollLock = null;
      // #endif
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
      if (!this.form.preferenceCode) {
        uni.showToast({ title: '请选择组合偏好', icon: 'none' });
        return false;
      }
      return true;
    },
    buildPayload() {
      const clientRequestId = this.getClientRequestId();
      return {
        generationMode: this.form.generationMode,
        hideOdds: this.form.hideOdds,
        preferenceCode: this.form.preferenceCode,
        inputAmount: String(this.form.inputAmount).trim(),
        targetAmount: String(this.form.targetAmount).trim(),
        matchIds: this.selectedMatches.map((match) => match.matchId),
        supplementaryObjectives: [],
        candidateCount: this.candidateMode === 'fixed' ? Number(this.candidateCount) : null,
        crossVerificationEnabled: false,
        verificationModelCount: 1,
        clientRequestId,
      };
    },
    getClientRequestId() {
      const fingerprint = JSON.stringify({
        generationMode: this.form.generationMode,
        hideOdds: this.form.hideOdds,
        preferenceCode: this.form.preferenceCode,
        inputAmount: String(this.form.inputAmount).trim(),
        targetAmount: String(this.form.targetAmount).trim(),
        matchIds: this.selectedMatches.map((match) => match.matchId).sort((left, right) => left - right),
        candidateCount: this.candidateMode === 'fixed' ? Number(this.candidateCount) : null,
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
      uni.showModal({
        title: '提交内部系统分析',
        content: `将以${modeLabel}分析 ${this.selectedMatches.length} 场比赛，基础金额 ${this.form.inputAmount} 元，目标金额 ${this.form.targetAmount} 元。提交后可在历史批次查看进度。`,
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
