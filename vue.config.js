const CompressionPlugin = require('compression-webpack-plugin');
const path = require('path')
const webpack = require('webpack');
const AddAssetHtmlPlugin = require('add-asset-html-webpack-plugin')
const isLib = 'lib' == process.env.npm_lifecycle_event;
module.exports = {
  baseUrl: process.env.VUE_APP_BASE_URL,
  devServer: {
    port: process.env.VUE_APP_PORT,
    proxy: "http://192.168.137.228:8769",
    // proxy: "https://frp-oil.com:26163",
  },
  runtimeCompiler: true,
  filenameHashing: !isLib,
  outputDir: isLib ? "lib" : "dist",
  configureWebpack: config => {
    var baseUrl = process.VUE_CLI_SERVICE.projectOptions.baseUrl;
    console.debug('baseUrl', baseUrl)
    console.debug('NODE_ENV', process.env.NODE_ENV)
    if (!isLib) {
      let plusiDir = './node_modules/halosee-ui-mvue/public/plugins/';
      // 将 public下的 plugins文件 注入到到 生成的 html 模板中
      config.plugins.push(new AddAssetHtmlPlugin([
        {
          filepath: path.resolve(__dirname, plusiDir + '*.css'),
          typeOfAsset: 'css',
          publicPath: baseUrl + 'plugins',// dll 引用路径
          outputPath: './plugins',// dll最终输出的目录
          includeSourcemap: false
        },
        {
          filepath: path.resolve(__dirname, plusiDir + '*.js'),
          publicPath: baseUrl + 'plugins',// dll 引用路径
          outputPath: './plugins',// dll最终输出的目录
          includeSourcemap: false
        },
      ]));
    }
    if (process.env.NODE_ENV === 'production') {
      if (isLib) {
        console.debug('VUE_CLI_BUILD_TARGET', process.env.npm_lifecycle_event)
        config.plugins = [
          ...config.plugins,
          new CompressionPlugin({
            // 要压缩的文件类型
            test: /\.js$|\.html$|\.css/,
            // 大于该尺寸的文件才压缩（单位byte)
            threshold: 10240,
            // 是否删除原文件
            deleteOriginalAssets: false
          }),
        ];
        const dependencies = process.VUE_CLI_SERVICE.pkg.dependencies;
        var devDependencies = process.VUE_CLI_SERVICE.pkg.devDependencies;
        let externals = {};
        for (let key in dependencies) {
          externals[key] = key;
        }
        for (let key in devDependencies) {
          externals[key] = key;
        }
        console.debug('externals', externals)
        //排除依赖包，减小打lib依赖包文件大小
        config.externals = externals;
        config.mode = 'production';
        config["performance"] = {//打包文件大小配置
          "maxEntrypointSize": 10000000,
          "maxAssetSize": 30000000
        }

        // 删除调试语句
        config.optimization.minimizer[0].options.terserOptions.compress.warnings = false;
        config.optimization.minimizer[0].options.terserOptions.compress.drop_console = true;
        config.optimization.minimizer[0].options.terserOptions.compress.drop_debugger = true;
        config.optimization.minimizer[0].options.terserOptions.compress.pure_funcs = ['console.log'];
      } else {
        var vendorDir = './node_modules/halosee-ui-fvue/public/js/';
        // gzip压缩
        config.plugins = [
          ...config.plugins,
          new CompressionPlugin({
            // 要压缩的文件类型
            test: /\.js$|\.html$|\.css/,
            // 大于该尺寸的文件才压缩（单位byte)
            threshold: 10240,
            // 是否删除原文件
            deleteOriginalAssets: false
          }),
          new webpack.DllReferencePlugin({
            context: process.cwd(),
            manifest: require(vendorDir + 'vendor-manifest.json')
          }),
          // 将 dll 注入到 生成的 html 模板中
          new AddAssetHtmlPlugin({
            // dll文件位置
            filepath: path.resolve(__dirname, vendorDir + '*.js'),
            // dll 引用路径
            publicPath: baseUrl + 'js',
            // dll最终输出的目录
            outputPath: './js',
            includeSourcemap: false,
            hash: true
          }),
        ];
        // 删除调试语句
        config.optimization.minimizer[0].options.terserOptions.compress.warnings = false;
        config.optimization.minimizer[0].options.terserOptions.compress.drop_console = true;
        config.optimization.minimizer[0].options.terserOptions.compress.drop_debugger = true;
        config.optimization.minimizer[0].options.terserOptions.compress.pure_funcs = ['console.log'];
      }
    }
  },
  chainWebpack: config => {
    config.devServer.disableHostCheck(true);
    // config.entry('index').add('babel-polyfill');
    if (process.env.NODE_ENV === 'production') {
      if (isLib) {
        // 配置打包时分包的数量上限和单个文件的最小尺寸
        config.plugin('chunkPlugin').use(webpack.optimize.LimitChunkCountPlugin, [{
          maxChunks: 1,
          minChunkSize: 1000000
        }])
      } else {
        // 配置打包时分包的数量上限和单个文件的最小尺寸
        config.plugin('chunkPlugin').use(webpack.optimize.LimitChunkCountPlugin, [{
          maxChunks: 10,
          minChunkSize: 10000
        }])
      }
    }
  },
  // 不生成sourceMap
  productionSourceMap: isLib,
  lintOnSave: false
}
