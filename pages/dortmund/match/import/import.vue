<template>
  <page-meta :page-style="pageMetaStyle"></page-meta>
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
            <text class="match-import-preview-desc">点击卡片切换选择；异常项需修正 JSON、采用候选或手动选择球队后重新校验</text>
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
              <view v-if="row._homeCandidateAction" class="match-import-candidate-actions">
                <button class="match-import-adopt-btn" :disabled="busy" @click.stop="adoptCandidate(row, 'home')">
                  采用
                </button>
                <button class="match-import-select-btn" :disabled="busy" @click.stop="openTeamSelector(row, 'home')">
                  选择
                </button>
              </view>
            </view>
            <view v-if="row.awayTeamCandidate" class="match-import-candidate is-away">
              <view class="match-import-candidate-copy">
                <text class="match-import-candidate-side">客队候选</text>
                <text class="match-import-candidate-name">{{ row._awayCandidateLabel }}</text>
                <text class="match-import-candidate-meta">{{ row._awayCandidateMeta }}</text>
              </view>
              <view v-if="row._awayCandidateAction" class="match-import-candidate-actions">
                <button class="match-import-adopt-btn" :disabled="busy" @click.stop="adoptCandidate(row, 'away')">
                  采用
                </button>
                <button class="match-import-select-btn" :disabled="busy" @click.stop="openTeamSelector(row, 'away')">
                  选择
                </button>
              </view>
            </view>
          </view>

          <view v-if="row._showManualTeamFallback" class="match-import-team-fallbacks">
            <view v-if="row._showHomeManualFallback" class="match-import-team-fallback">
              <view class="match-import-team-fallback-copy">
                <text class="match-import-candidate-side">主队未匹配</text>
                <text class="match-import-team-fallback-name">{{ row._homeInputName }}</text>
              </view>
              <button class="match-import-select-btn" :disabled="busy" @click.stop="openTeamSelector(row, 'home')">
                选择球队
              </button>
            </view>
            <view v-if="row._showAwayManualFallback" class="match-import-team-fallback is-away">
              <view class="match-import-team-fallback-copy">
                <text class="match-import-candidate-side">客队未匹配</text>
                <text class="match-import-team-fallback-name">{{ row._awayInputName }}</text>
              </view>
              <button class="match-import-select-btn" :disabled="busy" @click.stop="openTeamSelector(row, 'away')">
                选择球队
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

    <view v-if="teamSelectorOpen" class="match-team-picker-mask" @click="closeTeamSelector">
      <view class="match-team-picker-sheet" @click.stop>
        <view class="match-team-picker-head">
          <view class="match-team-picker-heading">
            <text class="match-team-picker-kicker">TEAM FALLBACK</text>
            <text class="match-team-picker-title">选择平台球队</text>
            <text class="match-team-picker-desc">
              为{{ teamSelectorSideLabel }}“{{ teamSelectorTargetName || '待匹配球队' }}”指定平台球队，确认后自动重新校验
            </text>
          </view>
          <button class="match-team-picker-close" @click="closeTeamSelector">
            <uni-icons type="closeempty" size="19" color="#60756a" />
          </button>
        </view>
        <view class="match-team-picker-search">
          <uni-icons type="search" size="16" color="#7f9487" />
          <input class="match-team-picker-input" :value="teamSelectorKeyword"
            placeholder="搜索球队全称、昵称、简称或英文名" confirm-type="search"
            @input="handleTeamSelectorInput" @confirm="searchTeamSelectorNow" />
          <button v-if="teamSelectorKeyword" class="match-team-picker-clear" @click="clearTeamSelectorKeyword">
            <uni-icons type="clear" size="16" color="#9aaba1" />
          </button>
        </view>
        <view class="match-team-picker-selected" :class="{ 'is-empty': !teamSelectorSelectedTeam }">
          <text class="match-team-picker-selected-label">当前选择</text>
          <text class="match-team-picker-selected-value">
            {{ teamSelectorSelectedTeam ? teamSelectorSelectedLabel : '请在下方列表中选择一支平台球队' }}
          </text>
        </view>
        <scroll-view scroll-y class="match-team-picker-body" :style="{ height: teamSelectorBodyHeight }"
          lower-threshold="100" @scrolltolower="loadMoreTeamOptions">
          <view v-if="teamSelectorLoading" class="match-team-picker-state">
            <view class="match-team-picker-spinner" />
            <text>正在读取平台球队…</text>
          </view>
          <view v-else-if="!teamSelectorViews.length" class="match-team-picker-state">
            <text class="match-team-picker-state-icon">🔎</text>
            <text>{{ teamSelectorKeyword ? '没有匹配的启用球队' : '暂无可选球队' }}</text>
            <text class="match-team-picker-state-desc">请调整关键字，或先在球队资料中维护正常状态球队</text>
          </view>
          <view v-else class="match-team-picker-list">
            <view v-for="(team, index) in teamSelectorViews" :key="team._key" class="match-team-picker-item"
              :class="{ 'is-selected': team._selected }" :style="{ animationDelay: `${Math.min(index, 8) * 28}ms` }"
              @click="selectTeamOption(team)">
              <view class="match-team-picker-item-main">
                <view class="match-team-picker-item-head">
                  <text class="match-team-picker-item-name">{{ team.teamName }}</text>
                  <text class="match-team-picker-item-code">{{ team._codeLabel }}</text>
                </view>
                <text class="match-team-picker-item-meta">{{ team._meta }}</text>
              </view>
              <view class="match-team-picker-check">
                <uni-icons v-if="team._selected" type="checkmarkempty" size="13" color="#ffffff" />
              </view>
            </view>
            <view v-if="teamSelectorLoadingMore" class="match-team-picker-more">
              <view class="match-team-picker-spinner is-small" />
              <text>正在加载更多球队…</text>
            </view>
            <view v-else-if="teamSelectorViews.length && !teamSelectorHasMore" class="match-team-picker-more is-end">
              <text>已加载全部 {{ teamSelectorTotal || teamSelectorViews.length }} 支球队</text>
            </view>
            <view v-else-if="teamSelectorHasMore" class="match-team-picker-more" @click="loadMoreTeamOptions">
              <text>上滑或点击加载更多</text>
            </view>
          </view>
        </scroll-view>
        <view class="match-team-picker-footer">
          <button class="match-team-picker-cancel" @click="closeTeamSelector">取消</button>
          <button class="match-team-picker-confirm" :disabled="!teamSelectorSelectedTeam || teamSelectorLoading"
            @click="confirmTeamSelection">
            确认选择{{ teamSelectorSelectedTeam ? '（1）' : '' }}
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { importMatchJsonForApp, validateMatchJsonForApp } from '@/api/fx67ll/dortmund/match';
import { getTeamList } from '@/api/fx67ll/dortmund/team';
import {
  MATCH_IMPORT_PREVIEW_STEP,
  applyTeamCandidate,
  applyManualTeam,
  buildCanonicalMatchRow,
  buildMatchImportPrompt,
  mergeBackendValidation,
  parseMatchImportJson,
} from '@/pages/dortmund/common/matchImport';
import { normalizeDateTime } from '@/pages/dortmund/common/format';

const TEAM_SELECTOR_PAGE_SIZE = 30;
const TEAM_SEARCH_DEBOUNCE_MS = 300;

function textValue(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function teamOptionKey(team) {
  if (!team) return '';
  if (team.teamId !== null && team.teamId !== undefined && String(team.teamId).trim()) {
    return `id:${String(team.teamId).trim()}`;
  }
  const teamCode = textValue(team.teamCode);
  if (teamCode) return `code:${teamCode.toUpperCase()}`;
  return `name:${textValue(team.teamName) || textValue(team.teamNameShort)}`;
}

function normalizeTeamOption(team, index = 0) {
  const source = team || {};
  const teamCode = textValue(source.teamCode);
  const teamName = textValue(source.teamName)
    || textValue(source.teamNameShort)
    || teamCode
    || '未命名球队';
  const teamNameShort = textValue(source.teamNameShort);
  const teamNameEn = textValue(source.teamNameEn);
  const teamCountry = textValue(source.teamCountry);
  const teamVenue = textValue(source.teamVenue);
  return {
    ...source,
    teamCode,
    teamName,
    teamNameShort,
    teamNameEn,
    teamCountry,
    teamVenue,
    _key: `${teamOptionKey({ ...source, teamName }) || 'team'}-${index}`,
    _codeLabel: teamCode || '平台球队',
    _meta: [
      teamNameShort && teamNameShort !== teamName ? teamNameShort : '',
      teamNameEn,
      teamCountry,
      teamVenue,
    ].filter(Boolean).join(' · ') || '暂无补充资料',
  };
}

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
      teamSelectorOpen: false,
      teamSelectorRowKey: '',
      teamSelectorSide: 'home',
      teamSelectorKeyword: '',
      teamSelectorTeams: [],
      teamSelectorPageNum: 1,
      teamSelectorPageSize: TEAM_SELECTOR_PAGE_SIZE,
      teamSelectorTotal: 0,
      teamSelectorHasMore: false,
      teamSelectorLoading: false,
      teamSelectorLoadingMore: false,
      teamSelectorSelectedTeam: null,
      teamSelectorRequestId: 0,
      teamSelectorSearchTimer: null,
      teamSelectorBodyHeight: '',
      teamSelectorScrollLock: null,
    };
  },
  computed: {
    pageMetaStyle() {
      return this.teamSelectorOpen ? 'overflow: hidden;' : '';
    },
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
    teamSelectorSideLabel() {
      return this.teamSelectorSide === 'away' ? '客队' : '主队';
    },
    teamSelectorTargetName() {
      const row = this.rows.find((item) => item.rowKey === this.teamSelectorRowKey);
      if (!row) return '';
      return this.teamSelectorSide === 'away' ? row._awayInputName : row._homeInputName;
    },
    teamSelectorSelectedKey() {
      return teamOptionKey(this.teamSelectorSelectedTeam);
    },
    teamSelectorSelectedLabel() {
      const team = this.teamSelectorSelectedTeam;
      if (!team) return '';
      return team.teamNameShort && team.teamNameShort !== team.teamName
        ? `${team.teamName}（${team.teamNameShort}）`
        : team.teamName;
    },
    teamSelectorViews() {
      const selectedKey = this.teamSelectorSelectedKey;
      return this.teamSelectorTeams.map((team) => ({
        ...team,
        _selected: Boolean(selectedKey && teamOptionKey(team) === selectedKey),
      }));
    },
  },
  onUnload() {
    if (this.promptCopiedTimer) {
      clearTimeout(this.promptCopiedTimer);
      this.promptCopiedTimer = null;
    }
    if (this.teamSelectorSearchTimer) {
      clearTimeout(this.teamSelectorSearchTimer);
      this.teamSelectorSearchTimer = null;
    }
    this.teamSelectorRequestId += 1;
    this.unlockTeamSelectorPageScroll();
  },
  onResize() {
    if (this.teamSelectorOpen) {
      this.$nextTick(() => this.measureTeamSelectorBodyHeight());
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
      const homeInputName = source.homeTeamOriginalName || source.homeTeamName
        || source.homeTeamCode || '未识别主队';
      const awayInputName = source.awayTeamOriginalName || source.awayTeamName
        || source.awayTeamCode || '未识别客队';
      const showHomeManualFallback = source.homeTeamMatched === false && !homeCandidate;
      const showAwayManualFallback = source.awayTeamMatched === false && !awayCandidate;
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
        _homeCandidateAction: Boolean(homeCandidate && source.homeTeamMatched !== true),
        _awayCandidateAction: Boolean(awayCandidate && source.awayTeamMatched !== true),
        _showHomeManualFallback: showHomeManualFallback,
        _showAwayManualFallback: showAwayManualFallback,
        _showManualTeamFallback: showHomeManualFallback || showAwayManualFallback,
        _homeInputName: homeInputName,
        _awayInputName: awayInputName,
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
    openTeamSelector(row, side) {
      if (this.busy || !row || !['home', 'away'].includes(side)) return;
      const index = this.rows.findIndex((item) => item.rowKey === row.rowKey);
      if (index < 0) return;
      const current = this.rows[index];
      const candidate = current[`${side}TeamCandidate`];
      this.teamSelectorRowKey = current.rowKey;
      this.teamSelectorSide = side;
      this.teamSelectorKeyword = '';
      this.teamSelectorTeams = [];
      this.teamSelectorPageNum = 1;
      this.teamSelectorTotal = 0;
      this.teamSelectorHasMore = false;
      this.teamSelectorLoading = false;
      this.teamSelectorLoadingMore = false;
      this.teamSelectorSelectedTeam = candidate && (candidate.teamId || candidate.teamCode || candidate.teamName)
        ? normalizeTeamOption(candidate) : null;
      this.teamSelectorOpen = true;
      this.teamSelectorBodyHeight = '';
      this.lockTeamSelectorPageScroll();
      this.$nextTick(() => this.measureTeamSelectorBodyHeight());
      this.loadTeamOptions(true);
    },
    closeTeamSelector() {
      if (this.teamSelectorSearchTimer) {
        clearTimeout(this.teamSelectorSearchTimer);
        this.teamSelectorSearchTimer = null;
      }
      this.teamSelectorRequestId += 1;
      this.teamSelectorOpen = false;
      this.teamSelectorLoading = false;
      this.teamSelectorLoadingMore = false;
      this.teamSelectorTeams = [];
      this.teamSelectorSelectedTeam = null;
      this.teamSelectorRowKey = '';
      this.teamSelectorKeyword = '';
      this.teamSelectorBodyHeight = '';
      this.unlockTeamSelectorPageScroll();
      uni.hideKeyboard();
    },
    handleTeamSelectorInput(event) {
      const value = event && event.detail ? event.detail.value : (event && event.target ? event.target.value : '');
      this.teamSelectorKeyword = String(value == null ? '' : value);
      if (this.teamSelectorSearchTimer) {
        clearTimeout(this.teamSelectorSearchTimer);
      }
      this.teamSelectorSearchTimer = setTimeout(() => {
        this.teamSelectorSearchTimer = null;
        if (this.teamSelectorOpen) this.loadTeamOptions(true);
      }, TEAM_SEARCH_DEBOUNCE_MS);
    },
    searchTeamSelectorNow() {
      if (this.teamSelectorSearchTimer) {
        clearTimeout(this.teamSelectorSearchTimer);
        this.teamSelectorSearchTimer = null;
      }
      if (this.teamSelectorOpen) this.loadTeamOptions(true);
    },
    clearTeamSelectorKeyword() {
      this.teamSelectorKeyword = '';
      this.searchTeamSelectorNow();
    },
    loadMoreTeamOptions() {
      this.loadTeamOptions(false);
    },
    loadTeamOptions(reset = true) {
      if (!this.teamSelectorOpen) return Promise.resolve();
      const keyword = String(this.teamSelectorKeyword || '').trim();
      if (!reset) {
        if (this.teamSelectorLoading || this.teamSelectorLoadingMore || !this.teamSelectorHasMore) {
          return Promise.resolve();
        }
        this.teamSelectorLoadingMore = true;
        return this.fetchTeamOptions({
          pageNum: this.teamSelectorPageNum + 1,
          keyword,
          requestId: this.teamSelectorRequestId,
          reset: false,
        });
      }
      const requestId = this.teamSelectorRequestId + 1;
      this.teamSelectorRequestId = requestId;
      this.teamSelectorPageNum = 1;
      this.teamSelectorTeams = [];
      this.teamSelectorTotal = 0;
      this.teamSelectorHasMore = false;
      this.teamSelectorLoading = true;
      this.teamSelectorLoadingMore = false;
      return this.fetchTeamOptions({ pageNum: 1, keyword, requestId, reset: true });
    },
    fetchTeamOptions({ pageNum, keyword, requestId, reset }) {
      const query = {
        pageNum,
        pageSize: this.teamSelectorPageSize,
        teamStatus: '0',
      };
      if (keyword) query.teamName = keyword;
      return getTeamList(query).then((res) => {
        if (requestId !== this.teamSelectorRequestId || !this.teamSelectorOpen) return;
        const rawRows = res && res.code === 200 && Array.isArray(res.rows) ? res.rows : [];
        const rows = rawRows.map((team, index) => normalizeTeamOption(team, index));
        const existing = reset ? [] : this.teamSelectorTeams;
        const merged = [...existing];
        const seen = new Set(existing.map(teamOptionKey));
        rows.forEach((team) => {
          const key = teamOptionKey(team);
          if (!seen.has(key)) {
            seen.add(key);
            merged.push(team);
          }
        });
        this.teamSelectorTeams = merged;
        this.teamSelectorPageNum = pageNum;
        const total = Number(res && res.total);
        if (Number.isFinite(total) && total >= 0) {
          this.teamSelectorTotal = total;
          this.teamSelectorHasMore = pageNum * this.teamSelectorPageSize < total;
        } else {
          this.teamSelectorTotal = merged.length;
          this.teamSelectorHasMore = rawRows.length >= this.teamSelectorPageSize;
        }
      }).catch(() => {
        if (requestId !== this.teamSelectorRequestId || !this.teamSelectorOpen) return;
        if (reset) {
          this.teamSelectorTeams = [];
          this.teamSelectorTotal = 0;
          this.teamSelectorHasMore = false;
        }
      }).finally(() => {
        if (requestId !== this.teamSelectorRequestId) return;
        if (reset) this.teamSelectorLoading = false;
        else this.teamSelectorLoadingMore = false;
      });
    },
    selectTeamOption(team) {
      if (!team) return;
      this.teamSelectorSelectedTeam = team;
    },
    confirmTeamSelection() {
      if (!this.teamSelectorSelectedTeam || this.teamSelectorLoading) return;
      const rowIndex = this.rows.findIndex((item) => item.rowKey === this.teamSelectorRowKey);
      const side = this.teamSelectorSide;
      const selectedTeam = this.teamSelectorSelectedTeam;
      if (rowIndex < 0) {
        this.closeTeamSelector();
        return;
      }
      const updated = applyManualTeam(this.rows[rowIndex], side, selectedTeam);
      this.rows.splice(rowIndex, 1, this.decorateRow(updated, rowIndex));
      this.backendValidated = false;
      const sideLabel = side === 'home' ? '主队' : '客队';
      this.closeTeamSelector();
      uni.showToast({ title: `已选择${sideLabel}“${selectedTeam.teamName}”，正在重新校验`, icon: 'none' });
      this.$nextTick(() => this.validateOnBackend());
    },
    measureTeamSelectorBodyHeight() {
      if (!this.teamSelectorOpen) return;
      const query = uni.createSelectorQuery().in(this);
      query.select('.match-team-picker-sheet').boundingClientRect();
      query.select('.match-team-picker-head').boundingClientRect();
      query.select('.match-team-picker-search').boundingClientRect();
      query.select('.match-team-picker-selected').boundingClientRect();
      query.select('.match-team-picker-footer').boundingClientRect();
      query.exec((rects) => {
        if (!this.teamSelectorOpen) return;
        const [sheet, head, search, selected, footer] = rects || [];
        if (!sheet || !head) return;
        const availableHeight = Math.floor(
          sheet.height - head.height - (search ? search.height : 0)
            - (selected ? selected.height : 0) - (footer ? footer.height : 0),
        );
        if (availableHeight > 0) {
          this.teamSelectorBodyHeight = `${availableHeight}px`;
        }
      });
    },
    lockTeamSelectorPageScroll() {
      // #ifdef H5
      if (this.teamSelectorScrollLock) return;
      const pages = getCurrentPages();
      const current = pages && pages.length ? pages[pages.length - 1] : null;
      const page = current && current.$vm && current.$vm.$el && current.$vm.$el.closest
        ? current.$vm.$el.closest('uni-page') : null;
      const wrapper = page ? page.querySelector('uni-page-wrapper') : null;
      this.teamSelectorScrollLock = {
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
    unlockTeamSelectorPageScroll() {
      // #ifdef H5
      const lock = this.teamSelectorScrollLock;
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
      this.teamSelectorScrollLock = null;
      // #endif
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
