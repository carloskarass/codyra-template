// Same proxy shape as KairAccessFrontEnd: `/api` → local backend.
const port = process.env.SMOKE_BACKEND_PORT || process.env.BACKEND_PORT || '3010';

module.exports = {
  '/api': {
    target: `http://localhost:${port}`,
    secure: false,
    changeOrigin: true,
    pathRewrite: {
      '^/api': '',
    },
  },
};
