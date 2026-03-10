import Vue from 'vue';
import 'babel-polyfill';
import store from './store';
import router from './router';
import '@/assets/css/element-custom.scss';
import '@/assets/css/element-variables.scss';
import ElementUI from 'element-ui';
import moment from 'moment'; //日期格式化插件
import HaloseeUi from 'halosee-ui';
import HaloseeUiFvue from "halosee-ui-fvue";
import 'halosee-ui/lib/halosee-ui.css';
import 'halosee-ui/src/assets/css/element-variables.scss';
import "halosee-ui-fvue/lib/halosee-ui-fvue.css";
import deepmerge from 'deepmerge';

let validate= HaloseeUiFvue.import('@/validate.js');
let i18n = HaloseeUiFvue.import('@/lang/index.js');
let dict = HaloseeUiFvue.import('@/lang/dict.js');

Vue.use(ElementUI, {
	i18n: (key, value) => i18n.t(key, value),
	size: 'small',
});

Vue.use(HaloseeUi, {
	i18n: (key, value) => i18n.t(key, value),
});

Vue.use(HaloseeUiFvue, {
	i18n: (key, value) => i18n.t(key, value)
});

window.app = new Vue({
	store,
	router,
	i18n,
	render: function (createElement) {
		if (
			'-ms-scroll-limit' in document.documentElement.style &&
			'-ms-ime-align' in document.documentElement.style
		) {
			window.addEventListener(
				'hashchange',
				() => {
					var currentPath = window.location.hash.slice(1);
					if (this.$route.path !== currentPath) {
						this.$router.push(currentPath);
					}
				},
				false
			);
		}
		return createElement(HaloseeUiFvue.App);
	},
}).$mount('#root');

let validateLocal = localStorage.getItem('lang');
let currentLocal = validateLocal || 'zh-CN';
app.$validator.locale = currentLocal;

if (app.$validator) {
	for (let rule in validate) {
		app.$validator.rules[rule] = validate[rule];
	}
	app.$validator.dictionary.container = deepmerge(
		dict,
		app.$validator.dictionary.container,
		{ clone: true }
	);
}

// 日期控件格式化
if ('zh-CN' == currentLocal) {
	moment.locale('zh-cn');
} else {
	moment.locale('en');
}

// el-tooltip 默认显示
Vue.prototype.$tooltipplacement = 'bottom';
