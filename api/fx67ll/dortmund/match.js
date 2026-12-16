import request from '@/utils/request';

// 查询当前登录用户的比赛历史卡片列表
export function getMatchList(query) {
  return request({
    url: '/dortmund/match/getMatchListForApp',
    method: 'get',
    params: query,
  });
}

// 查询比赛详情，含主客队、赛季、赛果和倍率赛果
export function getMatchInfo(matchId) {
  return request({
    url: '/dortmund/match/getMatchInfoForApp/' + matchId,
    method: 'get',
  });
}

// 查询比赛当前有效倍率版本；无有效版本时 data 为 null，界面展示空状态
export function getActiveOdds(matchId) {
  return request({
    url: '/dortmund/match/getActiveOddsForApp/' + matchId,
    method: 'get',
  });
}

// 移动端仅补录或修正比赛结果与倍率赛果，不覆盖比赛编排字段
export function updateMatchResult(data) {
  return request({
    url: '/dortmund/match/updateMatchResultForApp',
    method: 'post',
    data: data,
  });
}

// 移动端只读校验比赛 JSON，提前返回赛季、球队、唯一性和倍率问题，不写入任何业务数据
export function validateMatchJsonForApp(rows) {
  return request({
    url: '/dortmund/match/importJsonForApp/validate',
    method: 'post',
    data: rows,
    timeout: 120000,
  });
}

// 移动端导入确认勾选的比赛 JSON；后端整批校验并在任一失败时回滚
export function importMatchJsonForApp(rows) {
  return request({
    url: '/dortmund/match/importJsonForApp',
    method: 'post',
    data: rows,
    timeout: 120000,
  });
}
