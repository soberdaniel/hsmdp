# fvue 二次开发前端脚本手架
```
依赖于原有fvue模块包halosee-ui-fvue，基于原有fvue功能基础上进行二次开发。
现有目录说明
（为了方便后面基于模板工程升级请保持根目录名称为fvue）

|_.env                   .env 后缀的文件是全局默认配置文件，不论什么环境都会加载并合并。默认应用名（VUE_APP_BASE_URL），应用端口（VUE_APP_PORT）
|_.env.development       .env.development 是开发环境下的配置文件，仅在开发环境加载。（非必须配置项，默认加载全局默认配置文件.env）
|_.env.production        .env.production 是生产环境下的配置文件（也就是正式环境），仅在生产环境加载。（非必须配置项，默认加载全局默认配置文件.env）
|_.env.test              .env.test 是测试环境下的配置文件，仅在测试环境加载。（非必须配置项，默认加载全局默认配置文件.env）
|_vue.config.js          vue配置文件（默认已继承fvue，一般情况只需要配置baseUrl（对应.env配置文件中的VUE_APP_BASE_URL）为二次开发页应用名称，以区别于其它同类fvue应用）
|_src                    源码根目录
  |__api                 api请求定义目录
  |  |__app.js           示例app api定义
  |__assets              放入静态资源（图片、css） 
  |__components          组件的存放位置
  |__store               定义store目录 
  |  |__app.js           示例app store定义
  |__views               页面存放目录
  |  |__Demo.vue         示例页面
  |__request.js          配置全局请求处理（默认已继承fvue，一般情况不需要调整）
  |__router.js           配置路由（默认已继承fvue，一般情况只需要配置二次开发页面路由）
  |__store.js            store配置（默认已继承fvue，一般情况只需要配置二次开发增加的store）
```
***
### router.js中配置可选参数
* ###### 菜单布局。不设置为默认布局，tree-tab为树形签页布局
```javascript
window.context.menuType='tree-tab'
```
* ###### 指左侧导航菜单默认宽度设置，默认值为260
```javascript
window.context.tabTreeWidth=260
```
* ###### iframe中引用url转换处理方法
```javascript
window.context.convertUrl=function(href){
   //可以在原href中附加其它业务参数
   return href+'&sid=xxxxx'
}
```
* ###### request中NProgress显示配置
```javascript
//默认false是显示,true为隐藏
window.context.hideNProgress=true
```
* ###### 登录面第三方登录选项配置
```javascript
window.ssoList = [
  {
    name    : 'iam', //第三方登录类型名称（英文缩写）
    mode    : "oauth", // 同window.ssoConfig中的配置
    url     : '/oauth/authorize', // 同window.ssoConfig中的配置
    clientId: 'eip7', // 同window.ssoConfig中的配置
    logout  : '/logout', // 同window.ssoConfig中的配置
    icon    : window.context.front + '/img/iam.png', //定义显示图标
    style   : 'background:#ff8e8f' //定义图标样式（当设置了icon属性优先显示icon围标style属性则无效，没有设置icon时则以style属性样式显示name中的值）
  }
];
```
* ###### 访问入口指定当前sso模式参数示例
```html
http://fvue?_ssoMode=iam   //_ssoMode值对应window.ssoList列表中的name
```
***
## Project setup
```
yarn install
```

### Compiles and hot-reloads for development
```
yarn run serve
```

### Compiles and minifies for production
```
yarn run build
```

### Run your tests
```
yarn run test
```

### Lints and fixes files
```
yarn run lint
```

### Run your unit tests
```
yarn run test:unit
```

### Customize configuration
See [Configuration Reference](https://cli.vuejs.org/config/).

### archetype 生成 
```
mvn archetype:create-from-project
```

### archetype包传到私有库脚本
```
  mvn deploy:deploy-file \
    -Dmaven.test.skip=true \
    -DgroupId=com.halosee \
    -DartifactId=hs-mdp-archetype \
    -Dversion=3.0.2 \
    -Dpacking=jar \
    -Dfile=F:\hs-mdp-archetype-3.0.2.jar \
    -Durl=http://ip/repository/maven-releases/ \
    -DrepositoryId=releases
```
