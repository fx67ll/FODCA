import request from '@/utils/request';

// APP 上传尚未绑定方案明细的手动补充组合临时凭证，供 uni.uploadFile 直接拼接 baseUrl
export const MANUAL_COMBINATION_TEMP_IMAGE_UPLOAD_URL = '/dortmund/plan/uploadManualCombinationTempImageForApp';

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

// 新增方案计划；服务端复用 Web 的关联组合、轻量补充组合和六项数值校验
export function addPlan(data) {
  return request({
    url: '/dortmund/plan/addPlanForApp',
    method: 'post',
    data,
  });
}

// 修改方案计划；服务端继续校验方案归属与组合数据范围
export function updatePlan(data) {
  return request({
    url: '/dortmund/plan/updatePlanForApp',
    method: 'put',
    data,
  });
}

// APP 上传方案内手动补充组合的整条组合凭证，不依赖管理端菜单权限
export function getManualCombinationImageUploadUrl(planId, combinationId) {
  return `/dortmund/plan/uploadManualCombinationImageForApp/${planId}/${combinationId}`;
}

// 删除当前用户尚未绑定到方案组合的临时凭证
export function removeManualCombinationTempImage(imageId) {
  return request({
    url: '/dortmund/plan/removeManualCombinationTempImageForApp/' + imageId,
    method: 'delete',
  });
}

// APP 删除已保存手动补充组合的整条组合凭证
export function removeManualCombinationImageForApp(planId, combinationId, imageId) {
  return request({
    url: `/dortmund/plan/removeManualCombinationImageForApp/${planId}/${combinationId}/${imageId}`,
    method: 'delete',
  });
}
