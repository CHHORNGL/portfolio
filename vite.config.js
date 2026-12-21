import react from '@vitejs/plugin-react'
import { createServer, defineConfig, loadEnv } from 'vite'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import path from 'node:path'
import { writeFile } from 'node:fs/promises'

function createProductionSeo(siteUrl) {
  const normalizedSiteUrl = new URL(siteUrl).origin

  return {
    name: 'production-seo-assets',
    apply: 'build',
    transformIndexHtml(html) {
      return html
        .replace('<head>', `<head>\n    <link rel="canonical" href="${normalizedSiteUrl}/" />\n    <meta property="og:url" content="${normalizedSiteUrl}/" />`)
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

// Render before Vite processes the HTML so image URLs and srcsets use the
// same hashed assets as the client bundle. No server is needed at runtime.
function prerenderPortfolio() {
  return {
    name: 'prerender-portfolio',
    apply: 'build',
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const renderer = await createServer({
          configFile: false,
          plugins: [react()],
          appType: 'custom',
          server: { middlewareMode: true, hmr: false, watch: null },
          optimizeDeps: { noDiscovery: true },
        })
        try {
          const { default: App } = await renderer.ssrLoadModule('/src/App.jsx')
          const markup = renderToString(createElement(App))
          return html.replace('<div id="root"></div>', () => `<div id="root">${markup}</div>`)
        } finally {
          await renderer.close()
        }
      },
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const configuredSiteUrl = env.VITE_SITE_URL?.trim()
  const siteUrl = configuredSiteUrl || 'https://portfolio-swart-eight-10.vercel.app'

  return {
    plugins: [react(), prerenderPortfolio(), createProductionSeo(siteUrl)],
  }
})
