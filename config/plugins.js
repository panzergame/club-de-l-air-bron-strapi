module.exports = () => ({
  upload: {
    config: {
      security: {
        allowedTypes: ['image/*'],
        // SVG can embed scripts that run when the file is opened from the uploads URL.
        deniedTypes: ['image/svg+xml'],
      },
    },
  },
});
