/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {},
  /**
   * Pasta fora do padrão `.next` reduz falhas `EINVAL: readlink` em builds com
   * OneDrive / atalhos no Windows (Next apaga a saída anterior com readlink).
   */
  distDir: process.env.NEXT_DIST_DIR || 'out-build',
}

module.exports = nextConfig
