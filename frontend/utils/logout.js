import summeryApi from '../common/summeryApi.js'
import Axios, { clearAccessToken } from './Axios.js'

export async function logout() {
  await Axios.post(summeryApi.logout.url)
  clearAccessToken()
  window.location.replace('/login')
}