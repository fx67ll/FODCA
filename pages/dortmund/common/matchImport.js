// 比赛记录 JSON 导入的移动端公共口径。
// 解析、字段别名、倍率边界和 AI 采集提示词与 Web 端保持同一业务契约，页面只负责交互与展示。

export const MAX_MATCH_IMPORT_ROWS = 1000;
export const MAX_MATCH_MULTIPLIERS = 5;
export const MATCH_IMPORT_PREVIEW_STEP = 30;

const MATCH_STATUS_VALUES = Object.freeze(['', '0', '1']);
const MATCH_RESULT_VALUES = Object.freeze(['', '0', '1', '2']);
const MULTIPLIER_RESULT_VALUES = Object.freeze(['HW', 'DR', 'AW', 'HH', 'HD', 'HA']);

const FIELD_ALIASES = Object.freeze({
  matchCode: ['matchCode', '比赛编码'],
  seasonName: ['seasonName', '赛季名称', '赛季'],
  homeTeamCode: ['homeTeamCode', '主队编码'],
  homeTeamName: ['homeTeamName', '主队名称', '主队'],
  awayTeamCode: ['awayTeamCode', '客队编码'],
  awayTeamName: ['awayTeamName', '客队名称', '客队'],
  matchTime: ['matchTime', '比赛开球时间', '比赛时间', '开球时间'],
  matchVenue: ['matchVenue', '球队主场', '主场'],
  matchStatus: ['matchStatus', '比赛状态'],
  matchResult: ['matchResult', '比赛结果'],
  multiplierResult: ['multiplierResult', '倍率结果', '倍率赛果'],
  matchRemark: ['matchRemark', '比赛备注', '备注'],
});

const MULTIPLIER_TEXT_FIELDS = Object.freeze([
  { key: 'multiplierCode', aliases: ['multiplierCode', '倍率编码'] },
  { key: 'sourceTime', aliases: ['sourceTime', '来源时间', '倍率来源时间'] },
  { key: 'activeFlag', aliases: ['activeFlag', '有效状态'] },
  { key: 'multiplierRemark', aliases: ['multiplierRemark', '倍率备注', '倍率说明'] },
]);

const MULTIPLIER_VALUE_FIELDS = Object.freeze([
  { key: 'handicapValue', label: '让分值', aliases: ['handicapValue', '让分值'], allowZero: true },
  { key: 'homeWinMultiplier', label: '主胜倍率', aliases: ['homeWinMultiplier', '主胜倍率'] },
  { key: 'drawMultiplier', label: '平局倍率', aliases: ['drawMultiplier', '平局倍率'] },
  { key: 'awayWinMultiplier', label: '客胜倍率', aliases: ['awayWinMultiplier', '客胜倍率'] },
  { key: 'handicapHomeWinMultiplier', label: '让分主胜倍率', aliases: ['handicapHomeWinMultiplier', '让分主胜倍率'] },
  { key: 'handicapDrawMultiplier', label: '让分平局倍率', aliases: ['handicapDrawMultiplier', '让分平局倍率'] },
  { key: 'handicapAwayWinMultiplier', label: '让分客胜倍率', aliases: ['handicapAwayWinMultiplier', '让分客胜倍率'] },
]);

const MULTIPLIER_WEIGHT_FIELDS = Object.freeze([
  { key: 'homeWinWeight', label: '主胜权重', aliases: ['homeWinWeight', '主胜权重'] },
  { key: 'drawWeight', label: '平局权重', aliases: ['drawWeight', '平局权重'] },
  { key: 'awayWinWeight', label: '客胜权重', aliases: ['awayWinWeight', '客胜权重'] },
  { key: 'handicapHomeWinWeight', label: '让分主胜权重', aliases: ['handicapHomeWinWeight', '让分主胜权重'] },
  { key: 'handicapDrawWeight', label: '让分平局权重', aliases: ['handicapDrawWeight', '让分平局权重'] },
  { key: 'handicapAwayWinWeight', label: '让分客胜权重', aliases: ['handicapAwayWinWeight', '让分客胜权重'] },
]);

// 与 Web 端比赛采集提示词共用相同的赛事白名单；调整采集范围时需两端同步。
const MATCH_IMPORT_COMPETITIONS = Object.freeze([
  '德甲',
  '英超',
  '西甲',
  '意甲',
  '法甲',
  '世界杯',
  '欧洲杯',
  '德国杯',
  '英格兰足总杯',
  '英格兰联赛杯',
  '西班牙国王杯',
  '意大利杯',
  '法国杯',
  '法国联赛杯',
  '欧冠',
  '欧联杯',
  '欧协联',
  '欧洲超级杯',
  '德国超级杯',
  '社区盾杯',
  '西班牙超级杯',
  '意大利超级杯',
  '法国超级杯',
  '德乙',
  '英冠',
  '荷甲',
  '日职',
  '日乙',
]);

function textValue(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

function uniqueMessages(values) {
  return [...new Set(values.map(textValue).filter(Boolean))];
}

function padDatePart(value) {
  return String(value).padStart(2, '0');
}

function formatDate(date) {
  return `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}-${padDatePart(date.getDate())}`;
}

function formatDateTime(date, hour, minute, second) {
  return `${formatDate(date)} ${padDatePart(hour)}:${padDatePart(minute)}:${padDatePart(second)}`;
}

function normalizeDateTime(value) {
  let normalized = textValue(value);
  if (!normalized) return '';
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(normalized)) {
    normalized = normalized.replace('T', ' ');
    if (normalized.length === 16) normalized += ':00';
  }
  return normalized;
}

function isDateTime(value) {
  return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value) && Number.isFinite(new Date(value.replace(/-/g, '/')).getTime());
}

function pickAliases(source, aliases) {
  if (!source || typeof source !== 'object') return '';
  for (const alias of aliases) {
    if (Object.prototype.hasOwnProperty.call(source, alias)) {
      return source[alias];
    }
  }
  return '';
}

function pickField(source, field) {
  return pickAliases(source, FIELD_ALIASES[field] || [field]);
}

function normalizeMultiplierResult(value, errors) {
  const normalized = textValue(value);
  if (!normalized) return '';
  const parts = normalized
    .split(/[,，]/)
    .map(item => item.trim().toUpperCase())
    .filter(Boolean);
  const invalid = parts.filter(item => !MULTIPLIER_RESULT_VALUES.includes(item));
  if (invalid.length) {
    errors.push(`倍率结果包含未知值：${invalid.join('、')}`);
  }
  return [...new Set(parts)].join(',');
}

function normalizeDecimal(value, label, errors, allowZero) {
  const normalized = textValue(value);
  if (!normalized) {
    errors.push(`${label}不能为空`);
    return '';
  }
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalized)) {
    errors.push(`${label}必须是数字`);
    return normalized;
  }
  const numeric = Number(normalized);
  if (!Number.isFinite(numeric) || (allowZero ? numeric < 0 : numeric <= 0)) {
    errors.push(allowZero ? `${label}不能小于 0` : `${label}必须大于 0`);
  }
  return normalized;
}

function normalizeMultiplier(source, index, errors) {
  const prefix = `第 ${index + 1} 条倍率记录`;
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    errors.push(`${prefix}必须是对象`);
    return null;
  }
  const row = {};
  MULTIPLIER_TEXT_FIELDS.forEach(field => {
    row[field.key] = textValue(pickAliases(source, field.aliases));
  });
  row.sourceTime = normalizeDateTime(row.sourceTime);
  if (row.sourceTime && !isDateTime(row.sourceTime)) {
    errors.push(`${prefix}的来源时间格式应为 yyyy-MM-dd HH:mm:ss`);
  }
  row.activeFlag = row.activeFlag.toUpperCase();
  if (row.activeFlag && !['Y', 'N'].includes(row.activeFlag)) {
    errors.push(`${prefix}的有效状态只能为 Y 或 N`);
  }
  MULTIPLIER_VALUE_FIELDS.forEach(field => {
    row[field.key] = normalizeDecimal(pickAliases(source, field.aliases), `${prefix}的${field.label}`, errors, field.allowZero);
  });
  MULTIPLIER_WEIGHT_FIELDS.forEach(field => {
    const valueText = textValue(pickAliases(source, field.aliases));
    if (!valueText) {
      row[field.key] = '';
      return;
    }
    const numeric = Number(valueText);
    if (!Number.isFinite(numeric) || numeric < 0 || numeric > 1) {
      errors.push(`${prefix}的${field.label}必须在 0 到 1 之间`);
      row[field.key] = valueText;
      return;
    }
    row[field.key] = valueText;
  });
  return row;
}

function normalizeMultipliers(value, errors) {
  let source = value;
  if (typeof source === 'string' && source.trim()) {
    try {
      source = JSON.parse(source);
    } catch (error) {
      errors.push('倍率记录必须是数组，不能是普通文本');
      return [];
    }
  }
  if (source === null || source === undefined || source === '') return [];
  if (!Array.isArray(source)) {
    errors.push('倍率记录必须是数组');
    return [];
  }
  if (source.length > MAX_MATCH_MULTIPLIERS) {
    errors.push(`单场比赛最多导入 ${MAX_MATCH_MULTIPLIERS} 条倍率记录`);
  }
  return source
    .slice(0, MAX_MATCH_MULTIPLIERS)
    .map((item, index) => normalizeMultiplier(item, index, errors))
    .filter(Boolean);
}

function normalizeMatchRow(source, index, stamp) {
  const errors = [];
  const row = {};
  Object.keys(FIELD_ALIASES).forEach(field => {
    row[field] = textValue(pickField(source || {}, field));
  });
  row.matchTime = normalizeDateTime(row.matchTime);
  row.matchStatus = row.matchStatus || '0';
  row.multiplierResult = normalizeMultiplierResult(row.multiplierResult, errors);
  row.multipliers = normalizeMultipliers(pickAliases(source, ['multipliers', '倍率记录']), errors);

  if (!row.homeTeamCode && !row.homeTeamName) errors.push('主队编码或名称至少填写一项');
  if (!row.awayTeamCode && !row.awayTeamName) errors.push('客队编码或名称至少填写一项');
  if (!row.matchTime) {
    errors.push('比赛开球时间不能为空');
  } else if (!isDateTime(row.matchTime)) {
    errors.push('比赛开球时间格式应为 yyyy-MM-dd HH:mm:ss');
  }
  if (!MATCH_STATUS_VALUES.includes(row.matchStatus)) errors.push('比赛状态只能为 0 或 1');
  if (!MATCH_RESULT_VALUES.includes(row.matchResult)) errors.push('比赛结果只能为空、0、1 或 2');
  if (
    (row.homeTeamCode && row.awayTeamCode && row.homeTeamCode === row.awayTeamCode) ||
    (!row.homeTeamCode && !row.awayTeamCode && row.homeTeamName === row.awayTeamName)
  ) {
    errors.push('主队和客队不能是同一支球队');
  }

  return {
    ...row,
    rowKey: `match-import-${stamp}-${index}`,
    sequence: index + 1,
    homeTeamMatched: null,
    awayTeamMatched: null,
    homeTeamCandidate: null,
    awayTeamCandidate: null,
    valid: errors.length === 0,
    _localErrors: [...errors],
    errors,
    _selected: false,
  };
}

/**
 * 生成未来 7 天比赛采集提示词。
 * 只定义采集范围与交换结构，不包含赛果预测或收益承诺。
 */
export function buildMatchImportPrompt(baseDate = new Date()) {
  const start = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  const end = new Date(start.getTime());
  end.setDate(end.getDate() + 7);
  const competitionText = MATCH_IMPORT_COMPETITIONS.join('、');

  return [
    '你是一名严谨的足球赛事数据采集助手，仅负责采集符合限定条件的公开赛程数据，不做任何赛果预测或收益承诺。请独立检索权威公开、可核验的赛程与开售信息，将结果整理为可直接导入 Dortmund 比赛记录系统的标准 JSON。',
    '',
    `采集窗口：${formatDate(start)} 00:00:00 至 ${formatDate(end)} 23:59:59（Asia/Shanghai）。只采集该窗口内尚未开赛、且开赛时间已官方确认的比赛。`,
    `赛事范围：${competitionText}。仅采集上述赛事范畴内的正赛场次，不扩展到其他联赛、杯赛、青年队、预备队、女子赛事及非官方友谊赛。`,
    '开售限定：仅采集中国体育彩票竞彩足球游戏正式开售的比赛场次，以中国体彩官方渠道公布的竞彩赛程为准；未纳入竞彩开售范围的比赛，即使属于上述赛事范畴也一律不得输出。',
    '',
    '执行规则：',
    '1. 独立核对赛事官方赛程、俱乐部公告及权威赛事平台信息；比赛时间、主客队、主场信息存在冲突时，以赛事官方来源为准。同时核对中国体彩官方开售清单，无法确认开售状态或赛程信息存疑的场次，一律不输出。',
    '2. 同一场比赛仅输出一次，严禁重复录入；禁止编造任何比赛、球队、赛季、时间、场馆、编码或备注信息，所有输出内容必须有可核验的公开来源。',
    '3. 输出内容必须是纯 JSON 对象，顶层必须填写 type: match，并仅包含 type 与 matches 两个字段；严禁输出 Markdown 代码块、任何解释文字、前后缀说明、代码注释或多余标点，输出结果必须可直接被标准 JSON 解析器读取。',
    '4. matches 数组中的每个对象必须包含全部标准字段，不得缺省；未知字段统一使用空字符串填充，严禁使用 null、undefined 等其他值；主客队名称或编码、比赛时间、比赛状态为必填项。',
    '5. seasonName 仅作为来源赛事标签，可留空或填写采集到的完整联赛或杯赛赛季名称，不得虚构平台赛季；所有记录导入时由系统统一采用当前账号排序首个可用赛季，不按 seasonName 查找。',
    '6. homeTeamName、awayTeamName 使用国内通行的标准中文球队名；homeTeamCode、awayTeamCode 仅在确认 Dortmund 平台编码时填写，否则留空，由导入校验逻辑先按名称精确匹配；未精确命中时系统可能返回唯一相似候选，但不会自动采用。',
    '7. matchCode 一律留空，由导入系统自动生成；matchStatus 固定填写字符串 0，不得修改为其他值。',
    '8. matchTime 统一使用 yyyy-MM-dd HH:mm:ss 格式，时区强制为 Asia/Shanghai；海外赛事必须先完成时区换算后再输出。',
    '9. 未开赛的赛程，matchResult、multiplierResult 一律留空；matchVenue 仅在官方信息明确可核验时填写，不确定则留空。',
    '10. multipliers 为可选数组，用于同步导入可核验的倍率版本。只有六类倍率、让分值、来源时间和对应比赛均来自权威公开来源且完整一致时才填写；否则必须输出空数组，不得编造、补零或用近似值代替。',
    '11. 每条倍率记录必须完整填写 handicapValue、homeWinMultiplier、drawMultiplier、awayWinMultiplier、handicapHomeWinMultiplier、handicapDrawMultiplier、handicapAwayWinMultiplier，六个倍率均必须大于 0；权重要么省略，要么填写 0.0000-1.0000 的数字。',
    '12. multiplierCode 留空，由导入系统生成；activeFlag 填写 Y 表示当前有效版本，同一场比赛只应指定一条有效记录。multiplierRemark 仅填写客观来源或核验说明。',
    '13. matchRemark 仅可填写客观信息来源、核验标记等中性内容，严禁出现任何赛果预测、推荐、收益承诺、主观判断或无法证实的表述。',
    '14. matches 数组内的比赛按 matchTime 升序排列，开赛时间越早越靠前。',
    '',
    '标准输出结构：',
    JSON.stringify(
      {
        type: 'match',
        matches: [
          {
            matchCode: '',
            seasonName: '',
            homeTeamCode: '',
            homeTeamName: '示例主队',
            awayTeamCode: '',
            awayTeamName: '示例客队',
            matchTime: formatDateTime(start, 20, 30, 0),
            matchVenue: '示例主场',
            matchStatus: '0',
            matchResult: '',
            multiplierResult: '',
            multipliers: [
              {
                multiplierCode: '',
                sourceTime: formatDateTime(start, 18, 0, 0),
                handicapValue: '-1',
                homeWinMultiplier: '2.10',
                homeWinWeight: '1.0000',
                drawMultiplier: '3.40',
                drawWeight: '1.0000',
                awayWinMultiplier: '3.80',
                awayWinWeight: '1.0000',
                handicapHomeWinMultiplier: '3.20',
                handicapHomeWinWeight: '1.0000',
                handicapDrawMultiplier: '3.75',
                handicapDrawWeight: '1.0000',
                handicapAwayWinMultiplier: '2.05',
                handicapAwayWinWeight: '1.0000',
                activeFlag: 'Y',
                multiplierRemark: '示例倍率数据，无法核验时必须输出空数组',
              },
            ],
            matchRemark: '示例数据，导入前请替换为已核验比赛',
          },
        ],
      },
      null,
      2
    ),
  ].join('\n');
}

/**
 * 解析粘贴的 JSON 并完成结构预检。
 * 所有行始终保留原始序号；结构错误抛给页面统一展示，不会触发任何后端写入。
 */
export function parseMatchImportJson(rawJson, stamp = Date.now()) {
  const cleaned = textValue(rawJson)
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) {
    throw new Error('请先粘贴或从剪贴板读取比赛 JSON');
  }
  let payload;
  try {
    payload = JSON.parse(cleaned);
  } catch (error) {
    throw new Error('JSON 格式不合法，请检查括号、逗号和字符串引号');
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('JSON 顶层必须是包含 type 与 matches 的对象');
  }
  if (textValue(payload.type) !== 'match') {
    throw new Error('JSON 根节点 type 必须为 match');
  }
  if (!Array.isArray(payload.matches)) {
    throw new Error('type 为 match 时必须提供 matches 数组');
  }
  if (!payload.matches.length) {
    throw new Error('JSON 中没有可处理的比赛条目');
  }
  if (payload.matches.length > MAX_MATCH_IMPORT_ROWS) {
    throw new Error(`单次最多导入 ${MAX_MATCH_IMPORT_ROWS} 条比赛记录`);
  }
  return {
    totalCount: payload.matches.length,
    rows: payload.matches.map((row, index) => normalizeMatchRow(row, index, stamp)),
  };
}

/**
 * 只提交界面暴露的业务字段；本地 rowKey、错误和选择状态不进入后端契约。
 */
export function buildCanonicalMatchRow(row) {
  return {
    matchCode: textValue(row.matchCode),
    seasonName: textValue(row.seasonName),
    homeTeamCode: textValue(row.homeTeamCode),
    homeTeamName: textValue(row.homeTeamName),
    awayTeamCode: textValue(row.awayTeamCode),
    awayTeamName: textValue(row.awayTeamName),
    matchTime: textValue(row.matchTime),
    matchVenue: textValue(row.matchVenue),
    matchStatus: textValue(row.matchStatus),
    matchResult: textValue(row.matchResult),
    multiplierResult: textValue(row.multiplierResult),
    multipliers: (Array.isArray(row.multipliers) ? row.multipliers : []).map(multiplier => {
      const payload = {};
      [...MULTIPLIER_TEXT_FIELDS, ...MULTIPLIER_VALUE_FIELDS, ...MULTIPLIER_WEIGHT_FIELDS].forEach(field => {
        if (multiplier[field.key]) payload[field.key] = multiplier[field.key];
      });
      return payload;
    }),
    matchRemark: textValue(row.matchRemark),
  };
}

export function normalizeTeamCandidate(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const similarity = Number(value.similarity);
  return {
    teamId: value.teamId,
    teamCode: textValue(value.teamCode),
    teamName: textValue(value.teamName),
    teamNameShort: textValue(value.teamNameShort),
    teamCountry: textValue(value.teamCountry),
    teamVenue: textValue(value.teamVenue),
    inputName: textValue(value.inputName),
    similarity: Number.isFinite(similarity) ? similarity : 0,
    confidence: textValue(value.confidence),
  };
}

/**
 * 将后端只读校验结果合并回预览行。
 * 后端校验通过仍要求本地结构预检通过，避免非法字段被预览层掩盖。
 */
export function mergeBackendValidation(rows, result) {
  const backendRows = Array.isArray(result && result.rows) ? result.rows : [];
  const globalError = textValue(result && result.globalError);
  const hasTeamContext = !globalError;
  const mergedRows = (Array.isArray(rows) ? rows : []).map((row, index) => {
    const backendRow = backendRows[index];
    const localErrors = Array.isArray(row._localErrors) ? row._localErrors : [];
    if (!backendRow) {
      return {
        ...row,
        valid: false,
        _selected: false,
        errors: uniqueMessages([...localErrors, '服务端未返回该行校验结果，请重新校验']),
      };
    }
    const backendErrors = Array.isArray(backendRow.errors) ? backendRow.errors : [];
    const errors = uniqueMessages([...localErrors, ...backendErrors]);
    const valid = !localErrors.length && Boolean(backendRow.valid);
    return {
      ...row,
      seasonName: !globalError && result && result.seasonName ? result.seasonName : row.seasonName,
      homeTeamMatched: hasTeamContext ? Boolean(backendRow.homeTeamMatched) : row.homeTeamMatched,
      awayTeamMatched: hasTeamContext ? Boolean(backendRow.awayTeamMatched) : row.awayTeamMatched,
      homeTeamCandidate: hasTeamContext ? normalizeTeamCandidate(backendRow.homeTeamMatch) : row.homeTeamCandidate,
      awayTeamCandidate: hasTeamContext ? normalizeTeamCandidate(backendRow.awayTeamMatch) : row.awayTeamCandidate,
      valid,
      errors,
      _selected: valid,
      _notice: '',
    };
  });
  return {
    rows: mergedRows,
    seasonName: textValue(result && result.seasonName),
    globalError,
    validCount: mergedRows.filter(row => row.valid).length,
    invalidCount: mergedRows.filter(row => !row.valid).length,
  };
}

export function applyTeamCandidate(row, side, candidate) {
  if (!row || !candidate || !['home', 'away'].includes(side)) return row;
  const originalName = textValue(row[`${side}TeamOriginalName`])
    || textValue(row[`${side}TeamName`])
    || textValue(row[`${side}TeamCode`]);
  return {
    ...row,
    [`${side}TeamOriginalName`]: originalName,
    [`${side}TeamCode`]: candidate.teamCode,
    [`${side}TeamName`]: candidate.teamName,
    [`${side}TeamCandidate`]: null,
    [`${side}TeamMatchSource`]: 'fuzzy',
    [`${side}TeamMatched`]: null,
    valid: false,
    _selected: false,
    _notice: `正在采用${side === 'home' ? '主队' : '客队'}候选“${candidate.teamName}”，等待重新校验`,
  };
}

export function applyManualTeam(row, side, team) {
  if (!row || !team || !['home', 'away'].includes(side)) return row;
  const originalName = textValue(row[`${side}TeamOriginalName`])
    || textValue(row[`${side}TeamName`])
    || textValue(row[`${side}TeamCode`]);
  const teamName = textValue(team.teamName) || textValue(team.teamNameShort);
  return {
    ...row,
    [`${side}TeamOriginalName`]: originalName,
    [`${side}TeamCode`]: textValue(team.teamCode),
    [`${side}TeamName`]: teamName,
    [`${side}TeamCandidate`]: null,
    [`${side}TeamMatchSource`]: 'manual',
    [`${side}TeamMatched`]: null,
    valid: false,
    _selected: false,
    _notice: `已手动指定${side === 'home' ? '主队' : '客队'}“${teamName}”，正在重新校验`,
  };
}
