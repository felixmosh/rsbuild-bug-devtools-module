import { defineConfig, rspack } from '@rsbuild/core';
import { RunScriptWebpackPlugin } from 'run-script-webpack-plugin';
import nodeExternals from 'webpack-node-externals';


export default defineConfig(({ env }) => {
  const isDev = env === 'development';

  return {
    source: {
      entry: {
        server: [isDev && './node_modules/@rspack/core/hot/poll?1000'].filter(Boolean) as string[],
      },
      transformImport: [
        {
          libraryName: 'lodash',
          customName: 'lodash/{{ member }}',
        },
        {
          libraryName: 'date-fns',
          customName: 'date-fns/{{ member }}',
        },
      ],
    },
    output: {
      target: 'node',
      module: false,
      minify: true,
      cleanDistPath: true,
      distPath: {
        root: 'dist',
        jsAsync: 'chunks',
      },
      overrideBrowserslist: ['node >= 22'],
      sourceMap: true,
    },
    tools: {
      rspack: (config, { isServer, isDev }) => {
        if (!isServer) {
          return config;
        }


        if (isDev) {
          config.plugins.push(
            new rspack.HotModuleReplacementPlugin(),
            new rspack.BannerPlugin({
              banner: 'require("source-map-support").install();',
              raw: true,
              entryOnly: true,
            }),
            new RunScriptWebpackPlugin({
              name: 'server.js',
              autoRestart: true,
              nodeArgs: ['--inspect'],
            })
          );

          config.devtool = 'inline-cheap-module-source-map';
          config.output.hotUpdateChunkFilename = 'hot/[id].[fullhash].hot-update.js';
          config.output.hotUpdateMainFilename = 'hot/[runtime].[fullhash].hot-update.json';
        }

        // config.output.devtoolModuleFilenameTemplate = 'file://[absolute-resource-path]';
        config.externalsPresets = { node: true };
        config.externals = [nodeExternals(),
        ];

        return config;
      },
    },
    performance: {
      printFileSize: {
        compressed: false,
      },
    },
    dev: {
      writeToDisk: true,
    },
  };
});
