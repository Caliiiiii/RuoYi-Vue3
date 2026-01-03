// 引入request请求工具类，该工具类内部封装了axios基础的代码，包含请求的拦截器和响应的拦截器
// 将来每一个请求都会用到这些基础代码，封装成工具类更方便
// @ 相当于src根路径
import request from '@/utils/request' 


// 查询课程管理列表
// 接收用户输入的参数封装给query对象，调用工具类request把参数query传进去向后台发请求，完成课程列表的查询
export function listCourse(query) {
  return request({//每一个方法向后台发送请求，调用request
    url: '/course/course/list',
    method: 'get',
    params: query
  })
}

// 查询课程管理详细
// 这里的id是课程id
export function getCourse(id) {
  return request({
    url: '/course/course/' + id,
    method: 'get'
  })
}

// 新增课程管理
// 点击新增按钮时，弹框里输入的每一个课程的信息，点确定按钮就会把数据封装给data
export function addCourse(data) {
  return request({
    url: '/course/course',
    method: 'post',
    data: data
  })
}

// 修改课程管理
export function updateCourse(data) {
  return request({
    url: '/course/course',
    method: 'put',
    data: data
  })
}

// 删除课程管理
// 支持批量删除和单个删除
export function delCourse(id) {
  return request({
    url: '/course/course/' + id,
    method: 'delete'
  })
}
