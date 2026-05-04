'use strict';

module.exports = {
  register({ strapi }) {
    console.log('[cms-extension] 插件已注册');
  },
  bootstrap({ strapi }) {
    console.log('[cms-extension] 插件已启动');
  },
  destroy({ strapi }) {
    console.log('[cms-extension] 插件已关闭');
  }
};