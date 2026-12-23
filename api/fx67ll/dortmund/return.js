import request from '@/utils/request';

// 查询当前登录用户的回报组合卡片列表，分页参数由 APP 专用接口解析
export function getReturnCombinationList(query) {
  return request({
    url: '/dortmund/return/getReturnCombinationListForApp',
    method: 'get',
    params: query,
  });
}

// 查询回报组合详情，含组合内比赛与已上传图片
export function getReturnCombinationInfo(combinationId) {
  return request({
    url: '/dortmund/return/getReturnCombinationInfoForApp/' + combinationId,
    method: 'get',
  });
}

// 查询回报组合所属批次，移动端方案编辑用于读取批次基础金额并复算预计口径
export function getReturnGenerationInfo(generationId) {
  return request({
    url: '/dortmund/return/getReturnGenerationInfoForApp/' + generationId,
    method: 'get',
  });
}

// 发起内部自动回报组合分析；金额、比赛、偏好与幂等规则由服务端再次校验
export function startReturnAnalysis(data) {
  return request({
    url: '/dortmund/return/startReturnAnalysisForApp',
    method: 'post',
    data: data,
  });
}

// 查询当前生效的预定义业务目标；固定候选数量时后端同步改写候选数量约束
export function getReturnAnalysisBusinessObjectives(candidateCount) {
  const count = Number(candidateCount);
  const params = Number.isInteger(count) && count > 0 ? { candidateCount: count } : {};
  return request({
    url: '/dortmund/return/getReturnAnalysisBusinessObjectivesForApp',
    method: 'get',
    params,
  });
}

// 查询多模型交叉复核能力；模型池不足两种时移动端保持关闭
export function getReturnAnalysisCrossVerificationCapability() {
  return request({
    url: '/dortmund/return/getReturnAnalysisCrossVerificationCapabilityForApp',
    method: 'get',
  });
}

// 查询当前账号的自动回报组合分析批次，分页参数由 APP 专用接口解析
export function getReturnGenerationList(query) {
  return request({
    url: '/dortmund/return/getReturnGenerationListForApp',
    method: 'get',
    params: query,
  });
}

// 切换回报组合采用状态；不采用时的方案引用、图片和核验重置规则全部由服务端校验
export function reviewReturnCombination(combinationId, adoptedFlag) {
  return request({
    url: '/dortmund/return/reviewReturnCombinationForApp/' + combinationId,
    method: 'post',
    params: { adoptedFlag },
  });
}

// 按比赛已登记的倍率赛果重新核验单条已采用回报组合
export function verifyReturnCombination(combinationId) {
  return request({
    url: '/dortmund/return/verifyReturnCombinationForApp/' + combinationId,
    method: 'post',
  });
}

// APP 保存回报组合实际本金、实际倍率与实际回报；服务端同时校验方案引用锁定
export function updateReturnCombinationActualMetrics(combinationId, data) {
  const id = Number(combinationId);
  if (!Number.isInteger(id) || id <= 0) {
    return Promise.reject(new Error('回报组合主键无效'));
  }
  return request({
    url: '/dortmund/return/updateReturnCombinationActualForApp/' + id,
    method: 'post',
    data,
  });
}

// APP 上传回报组合图片时使用的接口路径，供 uni.uploadFile 直接拼接 baseUrl
export const RETURN_IMAGE_UPLOAD_URL = '/dortmund/return/uploadReturnImageForApp/';

// APP 删除已采用回报组合图片；归属、采用状态与文件清理重试规则由服务端校验
export function removeReturnImage(combinationId, imageId) {
  return request({
    url: `/dortmund/return/removeReturnImageForApp/${combinationId}/${imageId}`,
    method: 'delete',
  });
}
