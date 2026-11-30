<template>
  <uni-popup ref="popup" type="dialog" :is-mask-click="!saving">
    <view class="match-entry-dialog">
      <view class="match-entry-head">
        <view class="match-entry-title-wrap">
          <text class="match-entry-kicker">QUICK ENTRY</text>
          <text class="match-entry-title">录入赛果</text>
          <text class="match-entry-subtitle">{{ matchupText }}</text>
        </view>
        <view class="match-entry-close" :class="{ 'is-disabled': saving }" @click="close">
          <uni-icons type="closeempty" size="18" color="#7f9186" />
        </view>
      </view>

      <scroll-view scroll-y class="match-entry-body">
        <view class="match-entry-odds" :class="{ 'is-empty': !activeOdds }">
          <view v-if="oddsLoading" class="match-entry-odds-loading">
            <view class="match-entry-spinner" />
            <text>正在读取有效倍率版本…</text>
          </view>
          <template v-else-if="activeOdds">
            <view class="match-entry-odds-copy">
              <text class="match-entry-odds-label">当前有效倍率版本</text>
              <text class="match-entry-odds-code">{{ activeOdds.oddsCode || '未命名版本' }}</text>
            </view>
            <view class="match-entry-handicap">
              <text class="match-entry-handicap-label">让分值</text>
              <text class="match-entry-handicap-value" :class="handicapClass">
                {{ formatHandicap(activeOdds.handicapValue) }}
              </text>
            </view>
          </template>
          <template v-else>
            <text class="match-entry-odds-empty-icon">📌</text>
            <view>
              <text class="match-entry-odds-empty-title">暂无有效倍率版本</text>
              <text class="match-entry-odds-empty-desc">仍可先登记比赛结果与倍率赛果。</text>
            </view>
          </template>
        </view>

        <view class="match-entry-section">
          <view class="match-entry-section-head">
            <text class="match-entry-section-title">比赛结果</text>
            <text class="match-entry-section-tip">单选，可再次点击取消</text>
          </view>
          <view class="match-entry-result-row">
            <view v-for="(option, index) in matchResultOptions" :key="option.value" class="match-entry-result"
              :class="{ 'is-active': matchResult === option.value }" @click="selectMatchResult(option.value)">
              <text class="match-entry-result-icon">{{ resultIcons[index] }}</text>
              <text class="match-entry-result-text">{{ option.text }}</text>
            </view>
          </view>
        </view>

        <view class="match-entry-section">
          <view class="match-entry-section-head">
            <text class="match-entry-section-title">倍率赛果</text>
            <text class="match-entry-section-tip">可多选，已选 {{ oddsResultList.length }} 项</text>
          </view>
          <view class="match-entry-odds-grid">
            <view v-for="option in oddsResultOptions" :key="option.value" class="match-entry-odds-option" :class="{
              'is-active': oddsResultMap[option.value],
              'is-disabled': isOddsOptionDisabled(option.value),
            }" @click="toggleOddsResult(option.value)">
              <text class="match-entry-option-code">{{ option.value }}</text>
              <text class="match-entry-option-name">{{ option.text }}</text>
              <uni-icons v-if="oddsResultMap[option.value]" type="checkmarkempty" size="14" color="#ffffff" />
            </view>
          </view>
          <text class="match-result-sync-tip">{{ handicapSelectionTip }}</text>
        </view>
      </scroll-view>

      <view class="match-entry-actions">
        <button class="match-entry-btn is-cancel" :disabled="saving" @click="close">取消</button>
        <button class="match-entry-btn is-save" :disabled="saving || oddsLoading" @click="save">
          <uni-icons :type="saving ? 'spinner-cycle' : 'checkmarkempty'" size="16" color="#ffffff" />
          <text>{{ saving ? '保存中…' : '保存赛果' }}</text>
        </button>
      </view>
    </view>
  </uni-popup>
</template>

<script>
import { getActiveOdds, updateMatchResult } from '@/api/fx67ll/dortmund/match';
import {
  HANDICAP_ODDS,
  getAvailableHandicapOdds,
  normalizeMatchResultDraft,
  selectMatchResultDraft,
  toggleOddsResultDraft,
  buildOddsResultValue,
} from '@/pages/dortmund/common/matchResult';
import {
  MATCH_RESULT_OPTIONS,
  ODDS_RESULT_OPTIONS,
  formatNumber,
  matchResultLabel,
  oddsResultLabels,
} from '@/pages/dortmund/common/format';
import uniPopup from '@/pages/dortmund/component/uni-popup/uni-popup.vue';

export default {
  components: { uniPopup },
  data() {
    return {
      item: {},
      matchResult: '',
      oddsResultList: [],
      activeOdds: null,
      oddsLoading: false,
      saving: false,
      matchResultOptions: MATCH_RESULT_OPTIONS,
      oddsResultOptions: ODDS_RESULT_OPTIONS,
      resultIcons: ['🏠', '🤝', '✈️'],
    };
  },
  computed: {
    matchupText() {
      return `${this.item.homeTeamName || '未知主队'} VS ${this.item.awayTeamName || '未知客队'}`;
    },
    oddsResultMap() {
      return this.oddsResultList.reduce((map, value) => {
        map[value] = true;
        return map;
      }, {});
    },
    handicapClass() {
      const value = Number(this.activeOdds?.handicapValue);
      if (!Number.isFinite(value) || value === 0) return 'is-zero';
      return value > 0 ? 'is-positive' : 'is-negative';
    },
    availableHandicapOdds() {
      return getAvailableHandicapOdds(
        this.matchResult,
        this.activeOdds?.handicapValue,
      );
    },
    handicapSelectionTip() {
      if (!this.activeOdds) {
        return '让分赛果可手动选择；暂无有效让分值，可按实际命中项勾选。';
      }
      const available = this.availableHandicapOdds.join('、') || '暂无可选项';
      const scope = this.matchResult ? '当前比赛结果下可选' : '当前可手动选择';
      return `让分赛果可手动选择；按当前让分值 ${this.formatHandicap(this.activeOdds.handicapValue)}，${scope} ${available}。`;
    },
  },
  methods: {
    // 列表、组合详情和方案详情统一通过该入口打开赛果弹窗
    open(item) {
      const matchId = this.normalizeId(item?.matchId);
      if (!matchId) return;
      this.item = { ...(item || {}) };
      this.matchResult = MATCH_RESULT_OPTIONS.some(
        (option) => option.value === String(item.matchResult || ''),
      ) ? String(item.matchResult) : '';
      this.oddsResultList = this.parseOddsResult(item.oddsResult);
      this.applyDraftNormalization();
      this.activeOdds = null;
      this.oddsLoading = true;
      this.$refs.popup && this.$refs.popup.open('dialog');
      getActiveOdds(matchId).then((res) => {
        if (String(this.item.matchId) !== String(matchId)) return;
        if (res?.code === 200) {
          this.activeOdds = res.data || null;
          this.applyDraftNormalization();
        }
      }).catch(() => {
        // request.js 已统一提示网络或业务异常
      }).finally(() => {
        if (String(this.item.matchId) === String(matchId)) {
          this.oddsLoading = false;
        }
      });
    },
    close() {
      if (this.saving) return;
      this.$refs.popup && this.$refs.popup.close();
    },
    parseOddsResult(value) {
      const tokens = String(value || '')
        .split(/[,，;；、\s]+/)
        .map((token) => token.trim().toUpperCase())
        .filter(Boolean);
      return ODDS_RESULT_OPTIONS
        .map((option) => option.value)
        .filter((token) => tokens.includes(token));
    },
    // 让分项与当前让分值、常规赛果共同收敛；让分项本身由用户手动选择。
    applyDraftNormalization() {
      const normalized = normalizeMatchResultDraft(
        this.matchResult,
        this.oddsResultList,
        this.activeOdds?.handicapValue,
      );
      this.matchResult = normalized.matchResult;
      this.oddsResultList = normalized.oddsResultList;
    },
    selectMatchResult(value) {
      const normalized = selectMatchResultDraft(
        this.matchResult,
        this.oddsResultList,
        value,
        this.activeOdds?.handicapValue,
      );
      this.matchResult = normalized.matchResult;
      this.oddsResultList = normalized.oddsResultList;
    },
    toggleOddsResult(value) {
      const normalized = toggleOddsResultDraft(
        this.matchResult,
        this.oddsResultList,
        value,
        this.activeOdds?.handicapValue,
      );
      this.matchResult = normalized.matchResult;
      this.oddsResultList = normalized.oddsResultList;
    },
    isOddsOptionDisabled(value) {
      return HANDICAP_ODDS.includes(value) && !this.availableHandicapOdds.includes(value);
    },
    buildOddsResult() {
      return buildOddsResultValue(this.oddsResultList) || null;
    },
    normalizeOddsResult(value) {
      return ODDS_RESULT_OPTIONS
        .map((option) => option.value)
        .filter((token) => this.parseOddsResult(value).includes(token))
        .join(',');
    },
    formatHandicap(value) {
      if (value === null || value === undefined || value === '') return '未设置';
      const number = Number(value);
      if (!Number.isFinite(number)) return String(value);
      return number > 0 ? `+${formatNumber(number, 2)}` : formatNumber(number, 2);
    },
    normalizeId(value) {
      const id = Number(value);
      return Number.isInteger(id) && id > 0 ? id : null;
    },
    save() {
      if (this.saving || this.oddsLoading) return;
      const matchId = this.normalizeId(this.item.matchId);
      if (!matchId) {
        uni.showToast({ title: '比赛主键缺失，请关闭后重试', icon: 'none' });
        return;
      }
      const oddsResult = this.buildOddsResult();
      if (!this.matchResult && !oddsResult) {
        uni.showToast({ title: '请至少录入一项赛果', icon: 'none' });
        return;
      }
      const payload = { matchId, matchResult: this.matchResult || null, oddsResult };
      this.saving = true;
      updateMatchResult(payload).then((res) => {
        if (res?.code === 200) {
          this.$refs.popup && this.$refs.popup.close();
          uni.showToast({ title: '赛果已保存', icon: 'none' });
          this.$emit('saved', { ...payload, item: { ...this.item } });
        } else {
          uni.showToast({ title: res?.msg || '赛果保存失败，请稍后重试', icon: 'none' });
        }
      }).catch(() => {
        // request.js 已统一提示服务端语义错误
      }).finally(() => {
        this.saving = false;
      });
    },
    matchResultLabel,
    oddsResultLabels,
  },
};
</script>

<style lang="less">
@import url('./matchResultPopup.less');

.match-result-sync-tip {
  display: block;
  padding: 12rpx 14rpx;
  margin-top: 14rpx;
  font-size: 18rpx;
  line-height: 1.6;
  color: #7f8f86;
  background: #f2fbf6;
  border-left: 5rpx solid #2ecc71;
  border-radius: 10rpx;
}
</style>
