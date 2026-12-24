// CI also builds the hosted server, so GITHUB_ACTIONS alone cannot select Pages.
const isHostedServer = process.env.WISCONNECT_DEPLOY_TARGET === 'server';
const isGitHubPages = !isHostedServer && process.env.GITHUB_ACTIONS === 'true';
const isDevelopment = process.env.NODE_ENV === 'development';
const basePath = isGitHubPages ? '/wisconnect-site' : '';
const publicOrigin = isHostedServer ? process.env.NEXT_PUBLIC_APP_ORIGIN || '' : '';
const onlineServices = process.env.WISCONNECT_ONLINE_SERVICES || 'enabled';
const siteOrigins = require('./site-origins.json');
const marketplaceHost = new URL(siteOrigins.marketplace).hostname;
if (!['enabled', 'forms', 'disabled'].includes(onlineServices)) throw new Error('WISCONNECT_ONLINE_SERVICES must be enabled, forms or disabled.');
if (publicOrigin && (!/^https:\/\/[a-z0-9.-]+$/.test(publicOrigin) || new URL(publicOrigin).origin !== publicOrigin)) {
  throw new Error('NEXT_PUBLIC_APP_ORIGIN must be an exact HTTPS origin.');
}

module.exports = {
  ...(!isDevelopment && !isHostedServer && { output: 'export' }),
  devIndicators: false, // Keep the local Next.js badge clear of mobile navigation.
  trailingSlash: true,
  basePath,
  assetPrefix: basePath ? `${basePath}/` : '',
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_APP_ORIGIN: publicOrigin, NEXT_PUBLIC_ONLINE_SERVICES: onlineServices },
  images: { unoptimized: true },
  ...(isHostedServer && publicOrigin === siteOrigins.main ? {
    async redirects() {
      return [
        {source:'/marketplace/', destination:`${siteOrigins.marketplace}/`, permanent:true},
        {source:'/storefronts/:slug/', destination:`${siteOrigins.marketplace}/storefronts/:slug/`, permanent:true, has:[{type:'host',value:new URL(siteOrigins.main).hostname}]},
      ];
    },
    async rewrites() {
      const has = [{type:'host',value:marketplaceHost}];
      return {beforeFiles:[
        {source:'/',destination:'/marketplace/',has},
        {source:'/robots.txt',destination:'/marketplace-robots.txt',has},
        {source:'/sitemap.xml',destination:'/marketplace-sitemap.xml',has},
      ]};
    },
  } : {}),
  ...(
    isDevelopment
      ? {
          async rewrites() {
            return [
              { source: '/auth/:path*/', destination: 'http://127.0.0.1:8001/auth/:path*' },
              { source: '/_local_api/:path*/', destination: 'http://127.0.0.1:8001/:path*' },
            ];
          },
        }
      : {}
  ),
};
