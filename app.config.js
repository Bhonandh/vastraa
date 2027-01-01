module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.VASTRAA_PAGES === '1' ? { baseUrl: '/vastraa/app' } : {}),
  },
});
