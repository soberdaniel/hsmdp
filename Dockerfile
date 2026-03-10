#FROM node:14 as build-stage
#
##ENV PROJECT_ENV production
##ENV NODE_ENV production
## http-server 不变动也可以利用缓存
#WORKDIR /app
#ADD package.json /app
#RUN yarn config set registry https://registry.npm.taobao.org
#RUN yarn config set sass_binary_site https://npm.taobao.org/mirrors/node-sass
#RUN yarn install
#
#ADD . /app
#RUN yarn  build

# 发布编译生成前端资源
FROM nginx:stable-alpine as production-stage
# 发布编译生成前端资源
COPY nginx.conf /etc/nginx/conf.d/default.conf
# 发布编译生成前端资源
#COPY --from=build-stage /app/dist /usr/share/nginx/html
COPY dist /usr/share/nginx/html

EXPOSE 8081
CMD ["nginx", "-g", "daemon off;"]

