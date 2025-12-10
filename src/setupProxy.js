const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function (app) {
    app.use(
        '/webhook',
        createProxyMiddleware({
            target: 'https://n8n.dnklabs.xyz',
            changeOrigin: true,
        })
    );
};
