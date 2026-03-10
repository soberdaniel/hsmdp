import HaloseeUiFvue from "halosee-ui-fvue";
let haloseeUiUtils = HaloseeUiFvue.import('@/halosee-ui-util');
//设置window.context参数
//设置window.context.baseUrl为vue.config.js中的baseUrl
window.context.baseUrl = process.env.BASE_URL;
window.context.front = haloseeUiUtils.getBaseUrl();
window.context.replaceBaseUrl = true;

//初始路由
HaloseeUiFvue.router = HaloseeUiFvue.router.init();
var router =
    [
        {
            path: '/views',
            component: HaloseeUiFvue.BlankView,
            children: [
                {
                    path: "demo",
                    name: "Demo",
                    component: () => import("@/views/Demo.vue"),
                    props: true,
                    meta: {
                        single: true
                    }
                }
            ]
        },
        // 首页模块自定义页面
        {
            path: "/faultOrder",
            name: "faultOrder",
            component: () => import("@/views/faultOrder.vue"),
            meta: {
                single: true,
            }
        },
        {
            path: "/overhaulOrder",
            name: "overhaulOrder",
            component: () => import("@/views/overhaulOrder.vue"),
            meta: {
                single: true,
            }
        },
        {
            path: "/partChart",
            name: "partChart",
            component: () => import("@/views/partChart.vue"),
            meta: {
                single: true,
            }
        },
        {
            path: "/partChart2",
            name: "partChart2",
            component: () => import("@/views/partChart2.vue"),
            meta: {
                single: true,
            }
        },
    ]
//附加应用内路由
HaloseeUiFvue.router && HaloseeUiFvue.router.addRoutes(router);
// var rewriteRoutes = [
//     {
//         path: '/login/:tenant',
//         name: 'loginTenant',
//         props: true,
//         component: () => import("@/views/Demo.vue"),
//         meta: {
//             single: true,
//             anonymous: true,
//         },
//     },
//     {
//         path: '/login',
//         name: 'login',
//         component: () => import("@/views/Demo.vue"),
//         meta: {
//             single: true,
//             anonymous: true,
//         },
//     }
// ];
// //重写登录页面路由
// HaloseeUiFvue.router.$rewriteRoutes(rewriteRoutes);
export default HaloseeUiFvue.router;