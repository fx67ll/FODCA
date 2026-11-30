import request from '@/utils/request';

// 查询当前登录用户的方案计划卡片列表；分页参数由 APP 专用接口解析
export function getPlanList(query) {
  return request({
    url: '/dortmund/plan/getPlanListForApp',
    method: 'get',
    params: query,
  });
}

// 查询方案计划详情，包含关联比赛和回报组合主键
export function getPlanInfo(planId) {
  return request({
    url: '/dortmund/plan/getPlanInfoForApp/' + planId,
    method: 'get',
  });
}
