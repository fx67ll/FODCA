<template>
  <view class="fx67ll-match-box">
    <z-paging-mini ref="paging" :paging-style="pagingStyle" back-to-top-bottom="40rpx" :auto-show-back-to-top="true"
      :refresher-threshold="58" :refresher-complete-delay="360" :refresher-complete-duration="520"
      refresher-background="#f2faf5" @scrollTopChange="handleScrollTopChange" v-model="matchList"
      @query="queryMatchList">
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
                  <text class="dortmund-entry-hero-emoji">⚽️</text>
                  <text>比赛历史记录</text>
                </view>
                <text class="dortmund-entry-hero-desc">回看比赛编排，补录比赛结果与倍率赛果</text>
              </view>
              <view class="dortmund-entry-hero-mark">
                <uni-icons type="flag" color="#ffffff" size="34" />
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
                <text class="dortmund-entry-hero-total-label">场比赛</text>
              </view>
            </view>
          </view>

          <view class="dortmund-entry-collapse dortmund-entry-collapse-actions"
            :class="{ 'is-open': actionsOpen }">
            <view class="dortmund-entry-actions">
              <view class="dortmund-entry-action is-surface" @click.stop="copyMatchImportPrompt">
                <view class="dortmund-entry-action-icon">
                  <uni-icons type="paperclip" size="20" color="#248c57" />
                </view>
                <view class="dortmund-entry-action-copy">
                  <text class="dortmund-entry-action-title">复制采集提示词</text>
                  <text class="dortmund-entry-action-desc">未来 7 天 · AI 标准 JSON</text>
                </view>
                <view class="dortmund-entry-action-arrow">
                  <uni-icons type="right" size="13" color="#248c57" />
                </view>
              </view>
              <view class="dortmund-entry-action is-accent" @click.stop="openMatchImportPage">
                <view class="dortmund-entry-action-icon">
                  <uni-icons type="download" size="20" color="#3f73bf" />
                </view>
                <view class="dortmund-entry-action-copy">
                  <text class="dortmund-entry-action-title">导入比赛 JSON</text>
                  <text class="dortmund-entry-action-desc">粘贴 · 校验 · 选择写入</text>
                </view>
                <view class="dortmund-entry-action-arrow">
                  <uni-icons type="right" size="13" color="#3f73bf" />
                </view>
              </view>
            </view>
          </view>

          <view class="dortmund-entry-collapse dortmund-entry-collapse-filter dortmund-entry-collapse-filter-match"
            :class="{ 'is-open': filterOpen }">
            <view class="dortmund-entry-filter-card">
              <view class="dortmund-entry-search-row">
                <view class="dortmund-entry-search-input">
                  <uni-easyinput v-model="filters.keyword" prefixIcon="search" placeholder="搜索主队或客队" :inputBorder="false"
                    confirmType="search" @confirm="reloadList" @clear="reloadList" />
                </view>
              </view>

              <scroll-view scroll-x class="dortmund-entry-chip-scroll" :show-scrollbar="false">
                <view class="dortmund-entry-chip-row">
                  <view v-for="option in resultScopeOptions" :key="option.value" class="dortmund-entry-chip"
                    :class="['dortmund-entry-chip', filters.resultScope === option.value ? 'is-active' : '', option.className]"
                    @click="selectResultScope(option.value)">
                    <text>{{ option.text }}</text>
                  </view>
                </view>
              </scroll-view>

              <view class="dortmund-entry-advanced">
                <view class="dortmund-entry-advanced-title">比赛结果</view>
                <scroll-view scroll-x class="dortmund-entry-advanced-scroll" :show-scrollbar="false">
                  <view class="dortmund-entry-advanced-chip-row">
                    <view class="dortmund-entry-advanced-chip"
                      :class="{ 'is-active': !filters.matchResultFilter && (!filters.resultScope || filters.resultScope === 'ALL') }"
                      @click="clearMatchResultFilter">
                      <text>全部赛果</text>
                    </view>
                    <view v-for="option in matchResultFilterOptions" :key="option.value" class="dortmund-entry-advanced-chip"
                      :class="{ 'is-active': filters.matchResultFilter === option.value }"
                      @click="selectMatchResultFilter(option.value)">
                      <text>{{ option.text }}</text>
                    </view>
                  </view>
                </scroll-view>
                <view class="dortmund-entry-advanced-title">倍率赛果</view>
                <scroll-view scroll-x class="dortmund-entry-advanced-scroll" :show-scrollbar="false">
                  <view class="dortmund-entry-advanced-chip-row">
                    <view class="dortmund-entry-advanced-chip"
                      :class="{ 'is-active': !filters.oddsResultFilters.length && (!filters.resultScope || filters.resultScope === 'ALL') }"
                      @click="clearOddsFilters">
                      <text>全部倍率</text>
                    </view>
                    <view v-for="option in oddsFilterOptions" :key="option.value" class="dortmund-entry-advanced-chip"
                      :class="{ 'is-active': oddsFilterMap[option.value] }" @click="toggleOddsFilter(option.value)">
                      <text>{{ option.text }}</text>
                    </view>
                  </view>
                </scroll-view>
                <view class="dortmund-entry-advanced-title">比赛时间</view>
                <view class="dortmund-entry-datetime-row">
                  <view class="dortmund-entry-datetime-field">
                    <picker class="dortmund-entry-date-picker" mode="date" :value="filters.beginMatchTime"
                      @change="onBeginDateChange">
                      <view class="dortmund-entry-date-value" :class="{ 'is-empty': !filters.beginMatchTime }">
                        <uni-icons type="calendar" size="15" color="#2ecc71" />
                        <text>{{ filters.beginMatchTime || '开始日期' }}</text>
                      </view>
                    </picker>
                    <picker class="dortmund-entry-date-picker" mode="multiSelector" :range="clockColumns"
                      :value="beginClockIndexes" :disabled="!filters.beginMatchTime" @change="onBeginClockChange">
                      <view class="dortmund-entry-date-value is-clock" :class="{ 'is-empty': !filters.beginMatchTime }">
                        <uni-icons type="clock" size="15" color="#2ecc71" />
                        <text>{{ filters.beginClock }}</text>
                      </view>
                    </picker>
                  </view>
                  <text class="dortmund-entry-date-separator">至</text>
                  <view class="dortmund-entry-datetime-field">
                    <picker class="dortmund-entry-date-picker" mode="date" :value="filters.endMatchTime"
                      @change="onEndDateChange">
                      <view class="dortmund-entry-date-value" :class="{ 'is-empty': !filters.endMatchTime }">
                        <uni-icons type="calendar" size="15" color="#2ecc71" />
                        <text>{{ filters.endMatchTime || '结束日期' }}</text>
                      </view>
                    </picker>
                    <picker class="dortmund-entry-date-picker" mode="multiSelector" :range="clockColumns"
                      :value="endClockIndexes"
                      :disabled="!filters.endMatchTime" @change="onEndClockChange">
                      <view class="dortmund-entry-date-value is-clock" :class="{ 'is-empty': !filters.endMatchTime }">
                        <uni-icons type="clock" size="15" color="#2ecc71" />
                        <text>{{ filters.endClock }}</text>
                      </view>
                    </picker>
                  </view>
                </view>
                <view class="dortmund-entry-advanced-title">比赛时间排序</view>
                <view class="dortmund-entry-option-row">
                  <view class="dortmund-entry-advanced-chip" :class="{ 'is-active': filters.matchTimeSort === 'desc' }"
                    @click="selectMatchTimeSort('desc')">
                    <text>最新优先</text>
                  </view>
                  <view class="dortmund-entry-advanced-chip" :class="{ 'is-active': filters.matchTimeSort === 'asc' }"
                    @click="selectMatchTimeSort('asc')">
                    <text>最早优先</text>
                  </view>
                </view>
                <view class="dortmund-entry-advanced-footer">
                  <text class="dortmund-entry-advanced-tip">快捷范围与高级赛果条件互斥；时间精确到秒，排序对全部筛选结果生效。</text>
                  <button class="dortmund-entry-reset-btn" @click="resetFilters">重置</button>
                </view>
              </view>
            </view>
          </view>
        </view>
      </template>

      <!-- 比赛卡片：仅右下角“查看”进入详情，左滑打开轻量赛果录入弹窗，避免整卡误触 -->
      <uni-swipe-action>
        <view v-for="item in matchList" :key="item.matchId" class="dortmund-entry-card-wrap"
          :style="{ animationDelay: item._animationDelay }">
          <uni-swipe-action-item :right-options="actionOptions" @click="(e) => handleActionClick(e, item)">
            <view class="match-card">
              <view class="match-card-head">
                <view class="match-card-code-wrap">
                  <text class="match-card-code">{{ item._matchCodeText }}</text>
                  <text class="match-card-season">{{ item._seasonNameText }}</text>
                </view>
                <view class="match-card-tags">
                  <text class="match-tag" :class="item._statusClass">
                    {{ item._statusText }}
                  </text>
                  <text class="match-tag" :class="item._resultClass">
                    {{ item._resultText }}
                  </text>
                </view>
              </view>

              <view class="match-versus">
                <view class="match-team match-team-home">
                  <view class="match-team-badge">主</view>
                  <text class="match-team-name">{{ item._homeTeamName }}</text>
                </view>
                <view class="match-versus-center">
                  <text class="match-versus-text">VS</text>
                </view>
                <view class="match-team match-team-away">
                  <view class="match-team-badge is-away">客</view>
                  <text class="match-team-name">{{ item._awayTeamName }}</text>
                </view>
              </view>

              <view class="match-meta-row">
                <view class="match-meta-pill">
                  <text>🏟️ {{ item._venueText }}</text>
                </view>
                <view class="match-meta-pill">
                  <text>🎯 倍率赛果 {{ item._oddsResultText }}</text>
                </view>
              </view>

              <view class="match-stat-grid">
                <view class="match-stat-item">
                  <text class="match-stat-label">分析次数</text>
                  <text class="match-stat-value">{{ item._analysisCount }}</text>
                </view>
                <view class="match-stat-item">
                  <text class="match-stat-label">已采用组合</text>
                  <text class="match-stat-value is-green">{{ item._adoptedCombinationCount }}</text>
                </view>
              </view>

              <view class="match-time-row">
                <text class="match-time-row-label">开赛时间</text>
                <text class="match-time-row-value">{{ item._matchTimeText }}</text>
              </view>

              <view class="match-card-footer">
                <text class="match-card-tip">🕒 更新 {{ item._updatedTimeText }}</text>
                <view class="match-card-view" @click.stop="openDetailPage(item)">
                  <text>查看</text>
                  <uni-icons type="right" size="12" color="#2ecc71" />
                </view>
              </view>
            </view>
          </uni-swipe-action-item>
        </view>
      </uni-swipe-action>

      <view slot="empty" class="dortmund-entry-empty">
        <view class="dortmund-entry-empty-icon">🧺</view>
        <text class="dortmund-entry-empty-title">暂无比赛记录</text>
        <text class="dortmund-entry-empty-desc">可以尝试清空筛选条件，或下拉刷新重新加载。</text>
      </view>
    </z-paging-mini>

    <!-- 左滑“录入赛果”仅打开轻量弹窗，避免离开列表；有效倍率只读展示让分值 -->
    <!-- 列表、回报组合详情与方案详情统一复用赛果弹窗，保证双向同步口径一致 -->
    <match-result-popup ref="resultPopup" @saved="handleResultSaved" />

  </view>
</template>

<script>
import { getMatchList } from '@/api/fx67ll/dortmund/match';
import { buildMatchImportPrompt } from '@/pages/dortmund/common/matchImport';
import {
  MATCH_RESULT_OPTIONS,
  ODDS_RESULT_OPTIONS,
  cardAnimationDelay,
  isMatchResultRegistered,
  isOddsResultRegistered,
  matchResultLabel,
  normalizeDateTime,
  oddsResultLabels,
} from '@/pages/dortmund/common/format';
import MatchResultPopup from '@/pages/dortmund/component/matchResultPopup/matchResultPopup.vue';
import RefreshIndicator from '@/pages/dortmund/component/refreshIndicator/refreshIndicator.vue';

export default {
  components: { MatchResultPopup, RefreshIndicator },
  data() {
    return {
      matchList: [],
      total: 0,
      listReady: false,
      currentScrollTop: 0,
      pendingRestoreTop: null,
      filterOpen: false,
      actionsOpen: false,
      filters: {
        keyword: '',
        resultScope: 'PENDING',
        matchResultFilter: '',
        oddsResultFilters: [],
        beginMatchTime: '',
        endMatchTime: '',
        beginClock: '00:00:00',
        endClock: '23:59:59',
        matchTimeSort: 'desc',
      },
      beginClockIndexes: [0, 0, 0],
      endClockIndexes: [23, 59, 59],
      resultScopeOptions: [
        { text: '全部', value: 'ALL', className: 'is-neutral' },
        { text: '待补录', value: 'PENDING', className: 'is-scope' },
        { text: '赛果未登记', value: 'MATCH_U', className: 'is-match-unregistered' },
        { text: '倍率未登记', value: 'ODDS_U', className: 'is-odds-unregistered' },
      ],
      matchResultFilterOptions: MATCH_RESULT_OPTIONS,
      oddsFilterOptions: [
        ...ODDS_RESULT_OPTIONS,
      ],
      // 静态左滑操作配置：详情由右下角“查看”进入，左滑只保留高频赛果录入
      actionOptions: [
        { text: '录入赛果', style: { backgroundColor: '#2ecc71' } },
      ],
    };
  },
  computed: {
    hasActiveFilters() {
      return Boolean(
        String(this.filters.keyword || '').trim()
        || this.filters.resultScope !== 'PENDING'
        || this.filters.matchResultFilter
        || this.filters.oddsResultFilters.length
        || this.filters.beginMatchTime
        || this.filters.endMatchTime
        || this.filters.matchTimeSort !== 'desc',
      );
    },
    // 时间筛选支持时分秒三列；与 Web 的 datetimerange 秒级口径一致。
    clockColumns() {
      const pad = (value) => String(value).padStart(2, '0');
      return [
        Array.from({ length: 24 }, (_, index) => pad(index)),
        Array.from({ length: 60 }, (_, index) => pad(index)),
        Array.from({ length: 60 }, (_, index) => pad(index)),
      ];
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
    oddsFilterMap() {
      return this.filters.oddsResultFilters.reduce((map, value) => {
        map[value] = true;
        return map;
      }, {});
    },
  },
  onShow() {
    // 从详情页返回后保留当前阅读位置，确保刚补录的赛果统计立即生效。
    if (this.listReady) {
      this.refreshKeepingPosition();
    }
  },
  methods: {
    matchResultLabel,
    normalizeDateTime,
    cardAnimationDelay,
    // 列表分页查询；z-paging 根据 total 判断是否还能继续上拉加载
    queryMatchList(pageNum, pageSize) {
      if (!this.validateDateRange(false)) {
        this.$refs.paging.complete(false);
        return;
      }
      const query = {
        pageNum,
        pageSize,
        teamName: this.filters.keyword.trim() || null,
        beginMatchTime: this.buildFilterDateTime(this.filters.beginMatchTime, this.filters.beginClock),
        endMatchTime: this.buildFilterDateTime(this.filters.endMatchTime, this.filters.endClock),
        matchTimeSort: this.filters.matchTimeSort || 'desc',
      };
      // 四个快捷范围互斥；仅“全部”允许继续叠加两个维度的具体高级条件。
      if (this.filters.resultScope === 'PENDING') {
        query.pendingRegistration = true;
      } else if (this.filters.resultScope === 'MATCH_U') {
        query.matchResult = 'U';
      } else if (this.filters.resultScope === 'ODDS_U') {
        query.oddsResultFilters = ['U'];
      } else {
        if (this.filters.matchResultFilter) {
          query.matchResult = this.filters.matchResultFilter;
        }
        if (this.filters.oddsResultFilters.length) {
          query.oddsResultFilters = [...this.filters.oddsResultFilters];
        }
      }
      getMatchList(query)
        .then((res) => {
          if (res?.code === 200) {
            this.total = Number(res.total || 0);
            // 小程序模板不支持在 :class/:style 中调用方法，卡片展示字段在入列前统一预计算
            const rows = (res.rows || []).map((item, index) => this.decorateMatch(item, index));
            this.$refs.paging.completeByTotal(rows, this.total);
            this.listReady = true;
            this.restoreScrollAfterQuery();
          } else {
            this.pendingRestoreTop = null;
            this.$refs.paging.complete(false);
          }
        })
        .catch(() => {
          // request.js 已统一提示业务错误
          this.pendingRestoreTop = null;
          this.$refs.paging.complete(false);
        });
    },
    decorateMatch(item, index) {
      const fullyRegistered = isMatchResultRegistered(item.matchResult)
        && isOddsResultRegistered(item.oddsResult);
      return {
        ...item,
        _statusClass: this.matchStatusClass(item.matchStatus),
        _statusText: this.matchStatusLabel(item.matchStatus),
        _resultClass: fullyRegistered ? this.matchResultTagClass(item.matchResult) : 'is-pending',
        _resultText: fullyRegistered ? matchResultLabel(item.matchResult) : '未登记',
        _oddsResultText: this.oddsResultText(item.oddsResult),
        _matchCodeText: item.matchCode || '比赛记录',
        _seasonNameText: item.seasonName || '未关联赛季',
        _homeTeamName: item.homeTeamName || '未知主队',
        _awayTeamName: item.awayTeamName || '未知客队',
        _venueText: item.matchVenue || '主场待定',
        _matchTimeText: normalizeDateTime(item.matchTime),
        _updatedTimeText: normalizeDateTime(item.updateTime || item.createTime),
        _analysisCount: Number(item.analysisCount || 0),
        _adoptedCombinationCount: Number(item.adoptedCombinationCount || 0),
        _animationDelay: cardAnimationDelay(index),
      };
    },
    buildFilterDateTime(date, clock) {
      if (!date) return null;
      return `${date} ${clock || '00:00:00'}`;
    },
    handleScrollTopChange(value) {
      this.currentScrollTop = Number(value) || 0;
    },
    // 补录或核验后只刷新当前已加载区间，避免整页回到顶部。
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
    selectResultScope(value) {
      this.filters.resultScope = value;
      // 快捷范围代表完整的赛果口径，切换时必须清掉会改变该口径的高级条件。
      this.filters.matchResultFilter = '';
      this.filters.oddsResultFilters = [];
      this.reloadList();
    },
    selectMatchResultFilter(value) {
      // 具体比赛结果会清除快捷范围，避免“全部”与高级条件同时处于选中态。
      this.filters.matchResultFilter = value;
      this.filters.resultScope = '';
      this.reloadList();
    },
    clearMatchResultFilter() {
      this.filters.matchResultFilter = '';
      this.filters.resultScope = this.filters.oddsResultFilters.length ? '' : 'ALL';
      this.reloadList();
    },
    toggleOddsFilter(value) {
      // 具体倍率赛果会清除快捷范围；多选值之间可叠加，取消最后一项后回到“全部”。
      if (this.filters.oddsResultFilters.includes(value)) {
        this.filters.oddsResultFilters = this.filters.oddsResultFilters.filter((item) => item !== value);
      } else {
        this.filters.oddsResultFilters = [...this.filters.oddsResultFilters, value];
      }
      this.filters.resultScope = (this.filters.matchResultFilter || this.filters.oddsResultFilters.length)
        ? ''
        : 'ALL';
      this.reloadList();
    },
    clearOddsFilters() {
      this.filters.oddsResultFilters = [];
      this.filters.resultScope = this.filters.matchResultFilter ? '' : 'ALL';
      this.reloadList();
    },
    onBeginDateChange(event) {
      this.filters.beginMatchTime = event.detail.value || '';
      this.validateDateRange(true) && this.reloadList();
    },
    onEndDateChange(event) {
      this.filters.endMatchTime = event.detail.value || '';
      this.validateDateRange(true) && this.reloadList();
    },
    // 时分秒选择器返回三列索引；转换为 HH:mm:ss 后再参与完整时间范围校验
    normalizeClock(indexes, fallback) {
      const values = Array.isArray(indexes) ? indexes : fallback;
      return values.map((value) => String(Number(value) || 0).padStart(2, '0')).join(':');
    },
    onBeginClockChange(event) {
      this.beginClockIndexes = (event.detail.value || [0, 0, 0]).map((value) => Number(value) || 0);
      this.filters.beginClock = this.normalizeClock(this.beginClockIndexes, [0, 0, 0]);
      this.validateDateRange(true) && this.reloadList();
    },
    onEndClockChange(event) {
      this.endClockIndexes = (event.detail.value || [23, 59, 59]).map((value) => Number(value) || 0);
      this.filters.endClock = this.normalizeClock(this.endClockIndexes, [23, 59, 59]);
      this.validateDateRange(true) && this.reloadList();
    },
    // 仅当起止日期都存在时比较完整日期时间，秒级边界也必须参与校验
    validateDateRange(showToast) {
      const beginTime = this.buildFilterDateTime(this.filters.beginMatchTime, this.filters.beginClock);
      const endTime = this.buildFilterDateTime(this.filters.endMatchTime, this.filters.endClock);
      if (beginTime && endTime && beginTime > endTime) {
        if (showToast) {
          uni.showToast({ title: '开始时间不能晚于结束时间', icon: 'none' });
        }
        return false;
      }
      return true;
    },
    // 时间排序由服务端按完整筛选结果执行，切换方向后重新加载分页数据
    selectMatchTimeSort(direction) {
      const next = direction === 'asc' ? 'asc' : 'desc';
      if (this.filters.matchTimeSort === next) return;
      this.filters.matchTimeSort = next;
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
        resultScope: 'PENDING',
        matchResultFilter: '',
        oddsResultFilters: [],
        beginMatchTime: '',
        endMatchTime: '',
        beginClock: '00:00:00',
        endClock: '23:59:59',
        matchTimeSort: 'desc',
      };
      this.beginClockIndexes = [0, 0, 0];
      this.endClockIndexes = [23, 59, 59];
      this.filterOpen = false;
      this.actionsOpen = false;
      this.reloadList();
    },
    matchStatusLabel(value) {
      return String(value || '') === '1' ? '已关闭' : '正常';
    },
    matchStatusClass(value) {
      return String(value || '') === '1' ? 'is-closed' : 'is-normal';
    },
    matchResultTagClass(value) {
      if (value === '0') return 'is-home';
      if (value === '1') return 'is-draw';
      if (value === '2') return 'is-away';
      return 'is-pending';
    },
    oddsResultText(value) {
      const labels = oddsResultLabels(value);
      return labels.length ? labels.join('、') : '未登记';
    },
    handleActionClick(event, item) {
      if (event?.position && event.position !== 'right') return;
      if (event?.index === 0) {
        this.normalizeId(item?.matchId) && this.$refs.resultPopup && this.$refs.resultPopup.open(item);
      }
    },
    normalizeId(value) {
      const id = Number(value);
      return Number.isInteger(id) && id > 0 ? id : null;
    },
    // 共用弹窗保存后先就地更新当前卡片，再保持滚动位置刷新统计与核验状态
    handleResultSaved(payload) {
      const target = this.matchList.find((item) => String(item.matchId) === String(payload?.matchId));
      if (!target) return;
      const changed = String(target.matchResult || '') !== String(payload?.matchResult || '')
        || String(target.oddsResult || '') !== String(payload?.oddsResult || '');
      if (!changed) return;
      target.matchResult = payload.matchResult;
      target.oddsResult = payload.oddsResult;
      const fullyRegistered = isMatchResultRegistered(target.matchResult)
        && isOddsResultRegistered(target.oddsResult);
      target._resultClass = fullyRegistered ? this.matchResultTagClass(target.matchResult) : 'is-pending';
      target._resultText = fullyRegistered ? matchResultLabel(target.matchResult) : '未登记';
      target._oddsResultText = this.oddsResultText(target.oddsResult);
      setTimeout(() => this.refreshKeepingPosition(), 260);
    },
    // 列表页直接复制与导入页完全一致的采集提示词，减少进入二级页后的重复动作。
    copyMatchImportPrompt() {
      uni.setClipboardData({
        data: buildMatchImportPrompt(),
        success: () => {
          uni.showToast({ title: '采集提示词已复制', icon: 'success' });
        },
        fail: () => {
          uni.showToast({ title: '复制失败，请稍后重试', icon: 'none' });
        },
      });
    },
    openMatchImportPage() {
      uni.navigateTo({
        url: '/pages/dortmund/match/import/import',
      });
    },
    openDetailPage(item) {
      if (!item?.matchId) return;
      uni.navigateTo({
        url: `/pages/dortmund/match/detail/detail?matchId=${item.matchId}`,
      });
    },
  },
};
</script>

<style lang="less">
@import url('./index.less');
</style>
