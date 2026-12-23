import request from '@/utils/request';

// 查询当前登录用户可用球队，分页和名称检索参数由 APP 专用接口解析
export function getTeamList(query) {
  return request({
    url: '/dortmund/team/getTeamListForApp',
    method: 'get',
    params: query,
  });
}
