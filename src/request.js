// import axios from 'axios';
// import HaloseeUiFvue from "halosee-ui-fvue";
// axios.defaults.timeout = 100000;
// // 请求拦截（配置发送请求的信息）
// axios.interceptors.request.use(config => {// 处理请求之前的配置
//     console.debug("[axios.interceptors.request]",config);
//     return config;
// }, error => {// 请求失败的处理
//     return Promise.reject(error);
// });


// // 响应拦截（配置请求回来的信息）
// axios.interceptors.response.use(res => {// 处理响应数据
//     console.debug("[axios.interceptors.response]",res);
//     return res;
// }, error => {// 处理响应失败
//     return Promise.reject(error);
// });
// //复用fvue的request
// export default HaloseeUiFvue.request;
import axios from "axios";
import { config } from "chai";
import HaloseeUiFvue from "halosee-ui-fvue";
const $http = axios.create({
  baseURL: process.env.VUE_APP_BASEURL,
  timeout: 100000,
});

$http.interceptors.request.use((config) => {
  config.headers = {
    ...config.headers,
  };
  // 处理 token
  const authorization = sessionStorage.getItem("currentUser");

  config.params = {
    ...config.params,
    // randomNumber: Math.random().toString().slice(2, 10)
  };
  config.headers = {
    ...config.headers,
    Authorization: `Bearer ${JSON.parse(authorization).token}`,
  };
  return config;
});
if(config.noTimeout){
    config.timeout = null;
}
$http.interceptors.response.use(
  (response) => {
    return Promise.resolve(
      response.config.originalData ? response : response.data
    );
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default $http;

//复用fvue的request (没配置请求头，复用不了重写axios)
// export default HaloseeUiFvue.request;

