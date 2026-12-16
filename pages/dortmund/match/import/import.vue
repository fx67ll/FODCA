<template>
  <view class="fx67ll-match-import-page">
    <view class="match-import-body">
      <view class="match-import-hero">
        <view class="match-import-hero-glow match-import-hero-glow-one" />
        <view class="match-import-hero-glow match-import-hero-glow-two" />
        <view class="match-import-hero-content">
          <text class="match-import-hero-kicker">MATCH INGESTION</text>
          <view class="match-import-hero-title">
            <text class="match-import-hero-emoji">📥</text>
            <text>比赛 JSON 导入</text>
          </view>
          <text class="match-import-hero-desc">复制采集提示词，粘贴标准 JSON，核对逐场结果后整批写入</text>
          <view class="match-import-hero-flow">
            <text>采集提示词</text>
            <text class="match-import-hero-arrow">→</text>
            <text>粘贴校验</text>
            <text class="match-import-hero-arrow">→</text>
            <text>选择导入</text>
          </view>
        </view>
        <view class="match-import-hero-mark">
          <text class="match-import-hero-mark-icon">⚡️</text>
          <view class="match-import-hero-pulse" />
        </view>
      </view>

      <view class="match-import-card match-import-reveal" style="animation-delay: 30ms">
        <view class="match-import-section-head">
          <text class="match-import-step">01</text>
          <view class="match-import-section-copy">
            <text class="match-import-section-title">获取采集提示词</text>
            <text class="match-import-section-desc">提示词包含未来 7 天窗口、赛事范围、字段结构和倍率规则</text>
          </view>
          <text class="match-import-section-badge">AI</text>
        </view>
        <view class="match-import-prompt-card">
          <view class="match-import-prompt-icon">🧭</view>
          <view class="match-import-prompt-copy">
            <text class="match-import-prompt-title">交给具备公开资料检索能力的 AI</text>
            <text class="match-import-prompt-desc">AI 只负责整理可核验数据；赛季采用、球队匹配和最终写入仍由系统校验。</text>
          </view>
        </view>
        <button class="match-import-copy-btn" :class="{ 'is-copied': promptCopied }" :disabled="importing"
          @click="copyPrompt">
          <text class="match-import-copy-emoji">{{ promptCopied ? '✅' : '📋' }}</text>
          <text>{{ promptCopied ? '采集提示词已复制' : '复制 AI 采集提示词' }}</text>
          <text class="match-import-copy-hint">{{ promptCopied ? '粘贴到 AI 即可' : '含标准 JSON 模板' }}</text>
        </button>
      </view>

      <view class="match-import-card match-import-reveal" style="animation-delay: 80ms">
        <view class="match-import-section-head">
          <text class="match-import-step">02</text>
          <view class="match-import-section-copy">
            <text class="match-import-section-title">粘贴比赛 JSON</text>
            <text class="match-import-section-desc">支持直接粘贴或读取剪贴板，自动清理 Markdown 代码块标记</text>
          </view>
          <text class="match-import-section-badge is-muted">MAX 1000</text>
        </view>
        <view class="match-import-editor" :class="{ 'is-busy': busy }">
          <view class="match-import-editor-top">
            <view class="match-import-editor-dots">
              <text class="is-red" />
              <text class="is-yellow" />
              <text class="is-green" />
            </view>
            <text class="match-import-editor-label">match.json</text>
          </view>
          <textarea class="match-import-textarea" :value="rawJson" :disabled="busy" maxlength="-1"
            placeholder='粘贴形如 {"type":"match","matches":[...]} 的标准 JSON' placeholder-class="match-import-placeholder"
            @input="handleRawInput" />
          <view class="match-import-editor-foot">
            <text class="match-import-char-count">{{ charCount }} 字符</text>
            <view class="match-import-editor-actions">
              <button class="match-import-mini-btn is-paste" :disabled="busy" @click="pasteFromClipboard">
                粘贴
              </button>
              <button class="match-import-mini-btn is-clear" :disabled="busy || !rawJson" @click="clearInput">
                清空
              </button>
            </view>
          </view>
        </view>
        <view v-if="busy" class="match-import-busy-strip">
          <view class="match-import-spinner" />
          <text>{{ busyText }}</text>
        </view>
        <button class="match-import-parse-btn" :disabled="busy || !hasRawJson" @click="parseAndValidate">
          <uni-icons :type="busy ? 'loop' : 'checkmarkempty'" size="18" color="#ffffff"
            :class="{ 'match-import-spin': busy }" />
          <text>{{ parseActionText }}</text>
        </button>
        <view v-if="parseError" class="match-import-error-banner">
          <text class="match-import-error-icon">⚠️</text>
          <text>{{ parseError }}</text>
        </view>
        <view v-if="validationError" class="match-import-error-banner is-soft">
          <text class="match-import-error-icon">🛰️</text>
          <text>{{ validationError }}</text>
        </view>
      </view>

      <view v-if="parsed && backendValidated" class="match-import-summary-card match-import-reveal">
        <view class="match-import-summary-head">
          <view class="match-import-summary-heading">
            <text class="match-import-summary-kicker">VALIDATION REPORT</text>
            <text class="match-import-summary-title">校验完成</text>
            <text class="match-import-summary-season">{{ seasonLabel }}</text>
          </view>
          <text class="match-import-summary-state" :class="summaryStateClass">{{ summaryStateText }}</text>
        </view>
        <view class="match-import-summary-stats">
          <view class="match-import-summary-stat is-total">
            <text class="match-import-summary-number">{{ rowTotal }}</text>
            <text class="match-import-summary-label">总场次</text>
          </view>
          <view class="match-import-summary-stat is-valid">
            <text class="match-import-summary-number">{{ validCount }}</text>
            <text class="match-import-summary-label">可导入</text>
          </view>
          <view class="match-import-summary-stat is-selected">
            <text class="match-import-summary-number">{{ selectedCount }}</text>
            <text class="match-import-summary-label">已选择</text>
          </view>
          <view class="match-import-summary-stat is-invalid">
            <text class="match-import-summary-number">{{ invalidCount }}</text>
            <text class="match-import-summary-label">需处理</text>
          </view>
        </view>
        <view class="match-import-progress">
          <view class="match-import-progress-fill" :style="{ width: selectedPercent + '%' }" />
        </view>
        <view class="match-import-summary-actions">
          <button class="match-import-summary-btn is-select" :disabled="busy || !validCount" @click="selectAllValid">
            全选有效
          </button>
          <button class="match-import-summary-btn is-clear" :disabled="busy || !selectedCount" @click="clearSelection">
            取消选择
          </button>
          <button v-if="invalidCount" class="match-import-summary-btn is-filter" :class="{ 'is-active': onlyInvalid }"
            @click="toggleOnlyInvalid">
            {{ onlyInvalid ? '显示全部' : '只看异常' }}
          </button>
        </view>
        <view v-if="globalError" class="match-import-global-error">
          <text>⚠️</text>
          <text>{{ globalError }}</text>
        </view>
      </view>

      <view v-if="parsed" class="match-import-preview-section match-import-reveal">
        <view class="match-import-preview-head">
          <view>
            <text class="match-import-preview-title">逐场预览</text>
            <text class="match-import-preview-desc">点击卡片切换选择；异常项需修正 JSON 或采用球队候选后重新校验</text>
          </view>
          <text class="match-import-preview-count">{{ visibleCount }} / {{ previewCount }}</text>
        </view>

        <view v-for="row in visibleRows" :key="row.rowKey" class="match-import-row"
          :class="{ 'is-invalid': !row.valid, 'is-selected': row._selected }"
          :style="{ animationDelay: row._animationDelay }" @click="toggleRow(row)">
          <view class="match-import-row-head">
            <view class="match-import-row-check" :class="{ 'is-checked': row._selected, 'is-disabled': !row.valid }">
              <uni-icons v-if="row._selected" type="checkmarkempty" size="13" color="#ffffff" />
            </view>
            <view class="match-import-row-copy">
              <view class="match-import-row-kicker">
                <text>#{{ row.sequence }}</text>
                <text class="match-import-row-code">{{ row._displayCode }}</text>
              </view>
              <text class="match-import-row-title">{{ row._title }}</text>
              <text class="match-import-row-meta">{{ row._meta }}</text>
            </view>
            <text class="match-import-row-state" :class="row._statusClass">{{ row._statusText }}</text>
          </view>

          <view class="match-import-row-facts">
            <view class="match-import-fact">
              <text class="match-import-fact-icon">🕒</text>
              <text>{{ row._displayTime }}</text>
            </view>
            <view class="match-import-fact">
              <text class="match-import-fact-icon">📊</text>
              <text>{{ row._multiplierSummary }}</text>
            </view>
          </view>

          <view v-if="row._notice" class="match-import-row-notice">
            <text>✨</text>
            <text>{{ row._notice }}</text>
          </view>

          <view v-if="row._hasErrors" class="match-import-row-errors">
            <view v-for="error in row.errors" :key="error" class="match-import-row-error">
              <text class="match-import-row-error-dot" />
              <text>{{ error }}</text>
            </view>
          </view>

          <view v-if="row.homeTeamCandidate || row.awayTeamCandidate" class="match-import-candidates">
            <view v-if="row.homeTeamCandidate" class="match-import-candidate">
              <view class="match-import-candidate-copy">
                <text class="match-import-candidate-side">主队候选</text>
                <text class="match-import-candidate-name">{{ row._homeCandidateLabel }}</text>
                <text class="match-import-candidate-meta">{{ row._homeCandidateMeta }}</text>
              </view>
              <button class="match-import-adopt-btn" :disabled="busy" @click.stop="adoptCandidate(row, 'home')">
                采用
              </button>
            </view>
            <view v-if="row.awayTeamCandidate" class="match-import-candidate is-away">
              <view class="match-import-candidate-copy">
                <text class="match-import-candidate-side">客队候选</text>
                <text class="match-import-candidate-name">{{ row._awayCandidateLabel }}</text>
                <text class="match-import-candidate-meta">{{ row._awayCandidateMeta }}</text>
              </view>
              <button class="match-import-adopt-btn" :disabled="busy" @click.stop="adoptCandidate(row, 'away')">
                采用
              </button>
            </view>
          </view>

          <view class="match-import-row-foot">
            <text class="match-import-row-season">{{ row._seasonLabel }}</text>
            <view class="match-import-row-select">
              <text>{{ row.valid ? (row._selected ? '已选择' : '待选择') : '不可导入' }}</text>
              <uni-icons v-if="row.valid" type="right" size="11" color="#2ecc71" />
            </view>
          </view>
        </view>

        <button v-if="hasMoreRows" class="match-import-more-btn" :disabled="busy" @click="loadMoreRows">
          继续显示剩余 {{ remainingCount }} 场
        </button>
        <view v-if="!previewCount" class="match-import-empty">
          <text class="match-import-empty-icon">🫧</text>
          <text class="match-import-empty-title">当前筛选没有比赛</text>
          <text class="match-import-empty-desc">切回全部预览即可继续选择。</text>
        </view>
      </view>

      <view v-if="parsed" class="match-import-tip-card">
        <text class="match-import-tip-icon">💡</text>
        <view class="match-import-tip-copy">
          <text class="match-import-tip-title">整批事务写入</text>
          <text>正式导入会再次执行后端校验；任一提交行失败将全部回滚。赛季统一采用当前账号排序首个可用赛季。</text>
        </view>
      </view>
      <view class="match-import-bottom-space" />
    </view>

    <view v-if="parsed" class="match-import-footer">
      <view class="match-import-footer-summary">
        <text class="match-import-footer-label">已选择</text>
        <text class="match-import-footer-number">{{ selectedCount }}</text>
        <text class="match-import-footer-unit">场</text>
        <text class="match-import-footer-hint">{{ canImport ? '可提交' : '请选择有效比赛' }}</text>
      </view>
      <button class="match-import-submit-btn" :disabled="!canImport || importing" @click="confirmImport">
        <view v-if="importing" class="match-import-submit-spinner" />
        <text>{{ importButtonText }}</text>
      </button>
    </view>
  </view>
</template>

<script>
import { importMatchJsonForApp, validateMatchJsonForApp } from '@/api/fx67ll/dortmund/match';
import {
  MATCH_IMPORT_PREVIEW_STEP,
  applyTeamCandidate,
  buildCanonicalMatchRow,
  buildMatchImportPrompt,
  mergeBackendValidation,
  parseMatchImportJson,
} from '@/pages/dortmund/common/matchImport';
import { normalizeDateTime } from '@/pages/dortmund/common/format';

export default {
  data() {
    return {
      rawJson: '',
      rows: [],
      parsed: false,
      parsing: false,
      validating: false,
      importing: false,
      backendValidated: false,
      parseError: '',
      validationError: '',
      seasonName: '',
      globalError: '',
      previewLimit: MATCH_IMPORT_PREVIEW_STEP,
      onlyInvalid: false,
      promptCopied: false,
      promptCopiedTimer: null,
    };
  },
  computed: {
    busy() {
      return this.parsing || this.validating || this.importing;
    },
    charCount() {
      return String(this.rawJson || '').length;
    },
    hasRawJson() {
      return Boolean(String(this.rawJson || '').trim());
    },
    busyText() {
      if (this.importing) return '正在写入比赛与倍率记录…';
      if (this.validating) return '正在核对赛季、球队、唯一性与倍率字段…';
      return '正在整理比赛结构…';
    },
    parseActionText() {
      if (this.importing) return '正在导入，请勿离开';
      if (this.validating) return '正在后端校验…';
      if (this.parsing) return '正在本地预检…';
      return '解析并校验';
    },
    validCount() {
      return this.rows.filter(row => row.valid).length;
    },
    rowTotal() {
      return this.rows.length;
    },
    invalidCount() {
      return this.rows.filter(row => !row.valid).length;
    },
    selectedCount() {
      return this.rows.filter(row => row.valid && row._selected).length;
    },
    selectedPercent() {
      if (!this.validCount) return 0;
      return Math.round((this.selectedCount / this.validCount) * 100);
    },
    previewRows() {
      return this.onlyInvalid ? this.rows.filter(row => !row.valid) : this.rows;
    },
    visibleRows() {
      return this.previewRows.slice(0, this.previewLimit);
    },
    previewCount() {
      return this.previewRows.length;
    },
    visibleCount() {
      return this.visibleRows.length;
    },
    remainingCount() {
      return Math.max(this.previewCount - this.visibleCount, 0);
    },
    hasMoreRows() {
      return this.previewRows.length > this.previewLimit;
    },
    canImport() {
      return this.backendValidated && !this.busy && this.selectedCount > 0;
    },
    seasonLabel() {
      return this.seasonName ? `采用赛季 · ${this.seasonName}` : '赛季由服务端自动采用';
    },
    summaryStateText() {
      if (this.globalError) return '整批受限';
      if (this.invalidCount) return `${this.invalidCount} 场需处理`;
      return '全部可导入';
    },
    summaryStateClass() {
      if (this.globalError) return 'is-error';
      if (this.invalidCount) return 'is-warning';
      return 'is-success';
    },
    importButtonText() {
      if (this.importing) return '正在导入…';
      return this.selectedCount ? `导入 ${this.selectedCount} 场` : '请选择比赛';
    },
  },
  onUnload() {
    if (this.promptCopiedTimer) {
      clearTimeout(this.promptCopiedTimer);
      this.promptCopiedTimer = null;
    }
  },
  methods: {
    handleRawInput(event) {
      const value = event && event.detail ? event.detail.value : '';
      this.rawJson = String(value == null ? '' : value);
      if (this.parsed || this.backendValidated || this.parseError || this.validationError) {
        this.resetParsedState();
      }
    },
    resetParsedState() {
      this.rows = [];
      this.parsed = false;
      this.backendValidated = false;
      this.parseError = '';
      this.validationError = '';
      this.seasonName = '';
      this.globalError = '';
      this.previewLimit = MATCH_IMPORT_PREVIEW_STEP;
      this.onlyInvalid = false;
    },
    clearInput() {
      if (this.busy) return;
      this.rawJson = '';
      this.resetParsedState();
      uni.showToast({ title: '已清空 JSON', icon: 'none' });
    },
    copyPrompt() {
      if (this.importing) return;
      const prompt = buildMatchImportPrompt();
      uni.setClipboardData({
        data: prompt,
        success: () => {
          this.promptCopied = true;
          if (this.promptCopiedTimer) clearTimeout(this.promptCopiedTimer);
          this.promptCopiedTimer = setTimeout(() => {
            this.promptCopied = false;
            this.promptCopiedTimer = null;
          }, 2400);
        },
        fail: () => {
          uni.showToast({ title: '复制失败，请稍后重试', icon: 'none' });
        },
      });
    },
    pasteFromClipboard() {
      if (this.busy) return;
      uni.getClipboardData({
        success: (result) => {
          const content = result && result.data ? String(result.data) : '';
          if (!content.trim()) {
            uni.showToast({ title: '剪贴板没有可用内容', icon: 'none' });
            return;
          }
          this.rawJson = content;
          this.resetParsedState();
          uni.showToast({ title: '已读取剪贴板 JSON', icon: 'none' });
        },
        fail: () => {
          uni.showToast({ title: '无法读取剪贴板，请手动粘贴', icon: 'none' });
        },
      });
    },
    parseAndValidate() {
      if (this.busy) return;
      if (!this.rawJson.trim()) {
        uni.showToast({ title: '请先粘贴比赛 JSON', icon: 'none' });
        return;
      }
      this.resetParsedState();
      this.parsing = true;
      // 留出一个渲染帧，让解析状态在长 JSON 处理前可见。
      setTimeout(() => {
        try {
          const result = parseMatchImportJson(this.rawJson);
          this.rows = this.decorateRows(result.rows);
          this.parsed = true;
          this.previewLimit = MATCH_IMPORT_PREVIEW_STEP;
          this.parsing = false;
          this.validateOnBackend();
        } catch (error) {
          this.parsing = false;
          this.parsed = false;
          this.parseError = error && error.message ? error.message : 'JSON 解析失败，请检查格式';
          uni.showToast({ title: 'JSON 预检未通过', icon: 'none' });
        }
      }, 120);
    },
    validateOnBackend() {
      if (!this.parsed || this.validating || this.importing) return;
      this.validating = true;
      this.backendValidated = false;
      this.validationError = '';
      this.globalError = '';
      const payload = this.rows.map(buildCanonicalMatchRow);
      validateMatchJsonForApp(payload).then((response) => {
        const result = response && response.data ? response.data : response;
        if (!result || !Array.isArray(result.rows)) {
          this.validationError = '后端未返回逐行校验结果，请稍后重试。';
          return;
        }
        const merged = mergeBackendValidation(this.rows, result);
        this.rows = this.decorateRows(merged.rows);
        this.seasonName = merged.seasonName;
        this.globalError = merged.globalError;
        this.backendValidated = true;
        if (merged.globalError) {
          uni.showToast({ title: '整批校验受限，请查看提示', icon: 'none' });
        } else if (merged.invalidCount) {
          uni.showToast({ title: `${merged.invalidCount} 场需要处理`, icon: 'none' });
        } else {
          uni.showToast({ title: `${merged.validCount} 场均通过校验`, icon: 'success' });
        }
      }).catch(() => {
        this.validationError = '后端校验请求未完成，请检查网络或登录状态后重试。';
      }).finally(() => {
        this.validating = false;
      });
    },
    decorateRows(rows) {
      return (Array.isArray(rows) ? rows : []).map((row, index) => this.decorateRow(row, index));
    },
    decorateRow(row, index) {
      const source = row || {};
      const home = source.homeTeamName || (source.homeTeamMatched === false ? '主队未匹配' : '未知主队');
      const away = source.awayTeamName || (source.awayTeamMatched === false ? '客队未匹配' : '未知客队');
      const errors = Array.isArray(source.errors) ? source.errors : [];
      const multipliers = Array.isArray(source.multipliers) ? source.multipliers : [];
      const homeCandidate = source.homeTeamCandidate || null;
      const awayCandidate = source.awayTeamCandidate || null;
      return {
        ...source,
        errors,
        _hasErrors: errors.length > 0,
        multipliers,
        _title: `${home}  VS  ${away}`,
        _displayCode: source.matchCode || '系统自动编码',
        _displayTime: normalizeDateTime(source.matchTime),
        _meta: [source.matchVenue || '主场待确认', source.matchStatus === '1' ? '已关闭' : '正常'].join(' · '),
        _statusText: source.valid ? '通过' : '异常',
        _statusClass: source.valid ? 'is-valid' : 'is-invalid',
        _multiplierSummary: multipliers.length ? `${multipliers.length} 条倍率记录` : '未附带倍率记录',
        _seasonLabel: source.seasonName || '自动采用首个可用赛季',
        _homeCandidateLabel: this.candidateLabel(homeCandidate),
        _homeCandidateMeta: this.candidateMeta(homeCandidate),
        _awayCandidateLabel: this.candidateLabel(awayCandidate),
        _awayCandidateMeta: this.candidateMeta(awayCandidate),
        _notice: source._notice || '',
        _animationIndex: index,
        _animationDelay: `${Math.min(index, 8) * 35}ms`,
      };
    },
    candidateLabel(candidate) {
      if (!candidate) return '';
      return candidate.teamNameShort
        ? `${candidate.teamName}（${candidate.teamNameShort}）`
        : candidate.teamName;
    },
    candidateMeta(candidate) {
      if (!candidate) return '';
      const percent = Math.round((Number(candidate.similarity) || 0) * 100);
      return [candidate.confidence || '可能相似', `相似度 ${percent}%`, candidate.teamCountry || '地区待确认']
        .filter(Boolean)
        .join(' · ');
    },
    toggleRow(row) {
      if (this.busy || !row || !row.valid) return;
      const index = this.rows.findIndex(item => item.rowKey === row.rowKey);
      if (index < 0) return;
      this.$set(this.rows[index], '_selected', !this.rows[index]._selected);
    },
    selectAllValid() {
      if (this.busy) return;
      this.rows.forEach((row) => {
        if (row.valid) this.$set(row, '_selected', true);
      });
    },
    clearSelection() {
      if (this.busy) return;
      this.rows.forEach((row) => {
        this.$set(row, '_selected', false);
      });
    },
    toggleOnlyInvalid() {
      this.onlyInvalid = !this.onlyInvalid;
      this.previewLimit = MATCH_IMPORT_PREVIEW_STEP;
    },
    loadMoreRows() {
      this.previewLimit += MATCH_IMPORT_PREVIEW_STEP;
    },
    adoptCandidate(row, side) {
      if (this.busy || !row) return;
      const candidate = row[`${side}TeamCandidate`];
      if (!candidate) return;
      const index = this.rows.findIndex(item => item.rowKey === row.rowKey);
      if (index < 0) return;
      const updated = applyTeamCandidate(this.rows[index], side, candidate);
      this.rows.splice(index, 1, this.decorateRow(updated, index));
      this.backendValidated = false;
      uni.showToast({ title: `已采用${side === 'home' ? '主队' : '客队'}候选，正在复核`, icon: 'none' });
      this.$nextTick(() => this.validateOnBackend());
    },
    confirmImport() {
      if (!this.canImport) {
        uni.showToast({ title: '请选择至少一场已通过校验的比赛', icon: 'none' });
        return;
      }
      uni.showModal({
        title: '确认导入比赛',
        content: `将向当前账号赛季写入 ${this.selectedCount} 场比赛及所附倍率记录。提交前会再次整批校验，任一失败全部回滚。`,
        confirmText: '确认导入',
        confirmColor: '#2ecc71',
        success: (result) => {
          if (result.confirm) this.doImport();
        },
      });
    },
    doImport() {
      if (this.importing) return;
      const selectedRows = this.rows.filter(row => row.valid && row._selected);
      if (!selectedRows.length) {
        uni.showToast({ title: '没有可提交的比赛', icon: 'none' });
        return;
      }
      this.importing = true;
      importMatchJsonForApp(selectedRows.map(buildCanonicalMatchRow)).then((response) => {
        const message = response && response.msg ? response.msg : `比赛记录导入成功，共 ${selectedRows.length} 条`;
        this.importing = false;
        uni.showModal({
          title: '导入完成',
          content: message,
          showCancel: false,
          confirmText: '返回比赛列表',
          confirmColor: '#2ecc71',
          success: () => this.navigateAfterImport(),
        });
      }).catch(() => {
        // 统一请求层已提示后端校验信息，保留当前预览便于修正后重试。
      }).finally(() => {
        this.importing = false;
      });
    },
    navigateAfterImport() {
      const pages = getCurrentPages();
      if (Array.isArray(pages) && pages.length > 1) {
        uni.navigateBack();
        return;
      }
      uni.reLaunch({ url: '/pages/dortmund/match/index/index' });
    },
  },
};
</script>

<style lang="less">
@import url('./import.less');
</style>
