/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  transpilePackages: ['@wall/api', '@wall/app', '@wall/config', '@wall/db', '@wall/ui'],
  serverExternalPackages: ['@libsql/client', 'libsql', 'drizzle-orm'],
  webpack: (webpackConfig, { isServer }) => {
    // libsql resolves its native binding with a computed require; let Node load it at runtime.
    if (isServer) {
      webpackConfig.externals = [
        ...(webpackConfig.externals ?? []),
        ({ request }, callback) => {
          if (
            request === '@libsql/client' ||
            request === 'libsql' ||
            request?.startsWith('@libsql/')
          ) {
            return callback(null, `commonjs ${request}`)
          }
          callback()
        },
      ]
    }
    webpackConfig.resolve.alias = {
      ...webpackConfig.resolve.alias,
      'react-native$': 'react-native-web',
    }
    webpackConfig.resolve.extensions = [
      '.web.tsx',
      '.web.ts',
      '.web.jsx',
      '.web.js',
      ...webpackConfig.resolve.extensions,
    ]
    return webpackConfig
  },
}

export default config
