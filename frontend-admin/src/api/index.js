import axios from 'axios'
import { ElMessage } from 'element-plus'

const ERROR_MESSAGES = {
  VALIDATION_ERROR: '输入数据有误',
  AUTHENTICATION_ERROR: '认证失败，请重新登录',
  FORBIDDEN_ERROR: '权限不足',
  NOT_FOUND_ERROR: '资源不存在',
  CONFLICT_ERROR: '数据冲突',
  RATE_LIMIT_EXCEEDED: '请求过于频繁，请稍后再试',
  NETWORK_ERROR: '网络连接失败，请检查网络',
  TIMEOUT_ERROR: '请求超时，请稍后重试',
  SERVER_ERROR: '服务器错误，请稍后重试'
}

const api = axios.create({
  baseURL: '',
  timeout: 15000
})

api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('admin_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  error => Promise.reject(error)
)

api.interceptors.response.use(
  response => response,
  error => {
    let message = '未知错误'
    let code = 'UNKNOWN_ERROR'

    if (error.code === 'ECONNABORTED') {
      message = ERROR_MESSAGES.TIMEOUT_ERROR
      code = 'TIMEOUT_ERROR'
    } else if (!error.response) {
      message = ERROR_MESSAGES.NETWORK_ERROR
      code = 'NETWORK_ERROR'
    } else {
      const { status, data } = error.response
      code = data?.code || `HTTP_${status}`
      
      if (data?.error) {
        message = data.error
      } else if (ERROR_MESSAGES[code]) {
        message = ERROR_MESSAGES[code]
      } else {
        switch (status) {
          case 400: message = '请求参数错误'; break
          case 401:
            message = '登录已过期，请重新登录'
            localStorage.removeItem('admin_token')
            localStorage.removeItem('admin_user')
            // 自动刷新页面回到登录状态
            setTimeout(() => window.location.reload(), 500)
            break
          case 403: message = '没有权限执行此操作'; break
          case 404: message = '请求的资源不存在'; break
          case 429: message = '请求过于频繁'; break
          case 500: message = '服务器内部错误'; break
          default: message = `请求失败 (${status})`
        }
      }
    }

    ElMessage.error(message)
    return Promise.reject({ message, code, original: error })
  }
)

export default api
