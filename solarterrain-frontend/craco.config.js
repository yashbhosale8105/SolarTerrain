module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      // Fix MUI ESM issues by allowing extensionless imports
      webpackConfig.resolve = {
        ...webpackConfig.resolve,
        fullySpecified: false,
        extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
      };
      // Remove the problematic rule and use a better approach
      // Add condition for @mui packages
      webpackConfig.module.rules.forEach(rule => {
        if (rule.oneOf) {
          rule.oneOf.forEach(oneOfRule => {
            if (oneOfRule.test && oneOfRule.test.toString().includes('js')) {
              oneOfRule.resolve = {
                ...oneOfRule.resolve,
                fullySpecified: false,
              };
            }
          });
        }
      });
      return webpackConfig;
    },
  },
};
