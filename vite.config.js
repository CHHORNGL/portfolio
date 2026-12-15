import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import path from 'node:path'
import { writeFile } from 'node:fs/promises'

function createProductionSeo(siteUrl) {
  if (!siteUrl) return null
  const normalizedSiteUrl = new URL(siteUrl).origin

  return {
    name: 'production-seo-assets',
    apply: 'build',
    transformIndexHtml(html) {
      return html
        .replace('<head>', `<head>\n    <link rel="canonical" href="${normalizedSiteUrl}/" />`)
        .replaceAll('content="/og-portfolio.png"', `content="${normalizedSiteUrl}/og-portfolio.png"`)
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${normalizedSiteUrl}/</loc></url></urlset>\n`
      })
    },
    async writeBundle(outputOptions) {
      const outputDir = outputOptions.dir || path.resolve(process.cwd(), 'dist')
      await writeFile(path.join(outputDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${normalizedSiteUrl}/sitemap.xml\n`)
    }
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const configuredSiteUrl = env.VITE_SITE_URL?.trim()
  const siteUrl = configuredSiteUrl ? new URL(configuredSiteUrl).origin : ''

  return {
    plugins: [react(), createProductionSeo(siteUrl)].filter(Boolean),
  }
})
