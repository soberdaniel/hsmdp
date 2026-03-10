import req from '@/request.js';
export default {
	getTenantByCode(tenant) {
		//获取租户信息
		tenant = tenant ? tenant : 'platform';
		let url = '${uc}/uc/tenantManage/v1/getTenantByCode?code=' + tenant;
		return new Promise((resolve, reject) => {
			req.get(url).then(response => {
				resolve(response);
			}),
				error => {
					reject(error);
				};
		});
	},
};
