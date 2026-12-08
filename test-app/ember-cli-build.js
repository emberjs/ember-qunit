/* eslint-env node */
'use strict';

const EmberApp = require('ember-cli/lib/broccoli/ember-app');
const webpack = require('webpack');

/**
 * ember-source reads this flag from `import.meta.env` at build time,
 * so the bundler must replace it.
 */
function dropClassicFeatures() {
  if (process.env.EMBER_DROP_CLASSIC_FEATURES !== 'true') return [];

  return [
    new webpack.DefinePlugin({
      'import.meta.env.EMBER_DROP_CLASSIC_FEATURES': 'true',
    }),
  ];
}

module.exports = function (defaults) {
  const app = new EmberApp(defaults, {
    name: 'test-app',
    autoImport: {
      webpack: {
        plugins: dropClassicFeatures(),
      },
    },
  });

  const { maybeEmbroider } = require('@embroider/test-setup');
  return maybeEmbroider(app, {
    packageRules: [
      {
        // See: https://github.com/embroider-build/embroider/issues/522
        package: 'test-app',
        components: {
          '{{template-only}}': {
            safeToIgnore: true,
          },
          '{{js-only}}': {
            safeToIgnore: true,
          },
          '{{jax}}': {
            safeToIgnore: true,
          },
        },
      },
    ],
    skipBabel: [
      {
        package: 'qunit',
      },
    ],
  });
};
