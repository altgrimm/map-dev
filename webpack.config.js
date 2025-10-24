const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
// const dist_path = path.resolve('..', 'python', 'map')
const dist_path = path.resolve('dist')

module.exports = {
  mode: 'development',

  // Входные js-файлы
  entry: {
    index: './src/index.js'
  },

  // Генерация js-файлов
  output: {
    path: dist_path,
    filename: '[name].bundle.js',
    assetModuleFilename: 'images/[name][ext]',
    clean: true
  },

  module: {
    rules: [
      // Подгрузка стилей
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
      // Подгрузка изображений
      {
        test: /\.(png|svg|jpg|jpeg|gif)$/i,
        type: 'asset/resource',
      },
    ],
  },

  // Генерация html-файла
  plugins: [
    new HtmlWebpackPlugin({
      template: './src/index.html',
      favicon: './res/globe.png',
    }),
  ],

  devServer: {
    static: dist_path,
  },

  optimization: {
    splitChunks: {
      chunks: 'all',
    },
  },

  experiments: {
    topLevelAwait: true,
  }
}
