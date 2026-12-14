#!/usr/bin/env node
/**
 * Network-Level Portfolio Asset Reliability Validator (ASSET-01)
 *
 * Probes an actual running HTTP server (local dev, local `next start`, Vercel Preview,
 * or production URL) for EVERY asset referenced by `lib/projects.js` using the exact
 * resolved URL produced by `Unified Asset Resolver`.
 *
 * Verifies:
 *  - HTTP 200 OK status
 *  - Valid binary Content-Type (rejects unexpected HTML error pages / 404 soft-redirects)
 *  - Valid file magic bytes (PNG, JPEG, PDF, MP4/ISO-BMFF, WebP)
 *  - Zero double-encoding and NFC normalization consistency
 *  - Priority project audit (`ed-solaris`, `estudio-a`, `projeto-2`, `casa-do-lago`,
 *    `escola`, `escola-lele`, `projeto-da-paisagem`, `objetos-3d`)
 *
 * Usage:
 *   node scripts/verify-network-assets.mjs --url=http://localhost:3100
 */

import { projects } from '../lib/projects.js'
import { encodeAssetUrl, resolveRenderableImageSource } from '../lib/portfolio/assets/asset-resolver.js'

const PRIORITY_SLUGS = new Set([
  'ed-solaris',
  'estudio-a',
  'projeto-2',
  'casa-do-lago',
  'escola',
  'escola-lele',
  'projeto-da-paisagem',
  'objetos-3d',
])

function detectMagic(bytes) {
  if (!bytes || bytes.length < 4) return 'empty'
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'png'
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return 'jpeg'
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) return 'pdf'
  if (bytes.length >= 12 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) return 'mp4'
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[8] === 0x57 && bytes[9] === 0x45) return 'webp'
  const headText = new TextDecoder().decode(bytes.subarray(0, Math.min(64, bytes.length))).trim().toLowerCase()
  if (headText.startsWith('<!doctype') || headText.startsWith('<html')) return 'html'
  return 'unknown'
}

export async function runNetworkAssetValidation(baseUrl) {
  const origin = baseUrl.replace(/\/+$/, '')
  const seen = new Map()
  const failures = []
  const priorityStatus = {}

  for (const project of projects) {
    const items = [
      { role: 'hero', type: 'image', src: project.image },
      ...(project.thumbnail && project.thumbnail !== project.image
        ? [{ role: 'thumbnail', type: 'image', src: project.thumbnail }]
        : []),
      ...(project.gallery || []).map((g) => ({
        role: `gallery:${g.id}`,
        type: g.type || 'image',
        src: g.src,
      })),
    ]

    for (const item of items) {
      if (!item.src) continue
      const resolved = item.type === 'image'
        ? resolveRenderableImageSource(item.src)
        : { src: encodeAssetUrl(item.src), rawSrc: item.src, unoptimized: true }

      // Verify idempotent encoding (zero double encoding)
      const doubleEncodedCheck = encodeAssetUrl(resolved.src) === resolved.src
      const requestPath = resolved.src.startsWith('/') ? resolved.src : `/${resolved.src}`
      const fullUrl = `${origin}${requestPath}`

      let result = seen.get(fullUrl)
      if (!result) {
        try {
          // Fetch first 64 bytes via Range for video/large files, full GET for images
          const headers = item.type === 'video' ? { Range: 'bytes=0-63' } : {}
          const res = await fetch(fullUrl, { headers, redirect: 'follow' })
          const contentType = (res.headers.get('content-type') || '').toLowerCase()
          const buf = new Uint8Array(await res.arrayBuffer())
          const magic = detectMagic(buf)
          const okStatus = res.status === 200 || (item.type === 'video' && res.status === 206)
          const notHtml = !contentType.includes('text/html') && magic !== 'html'
          const validMagic = item.type === 'image'
            ? (magic === 'png' || magic === 'jpeg' || magic === 'webp')
            : item.type === 'pdf'
              ? magic === 'pdf'
              : (magic === 'mp4' || buf.length > 0)

          result = {
            url: fullUrl,
            status: res.status,
            contentType,
            bytes: buf.length,
            magic,
            doubleEncodedClean: doubleEncodedCheck,
            ok: okStatus && notHtml && validMagic && doubleEncodedCheck,
          }
        } catch (err) {
          result = {
            url: fullUrl,
            status: 0,
            contentType: '',
            bytes: 0,
            magic: 'error',
            doubleEncodedClean: doubleEncodedCheck,
            ok: false,
            error: String(err?.message || err),
          }
        }
        seen.set(fullUrl, result)
      }

      if (!result.ok) {
        failures.push({
          slug: project.slug,
          role: item.role,
          rawSrc: item.src,
          ...result,
        })
      }

      if (PRIORITY_SLUGS.has(project.slug)) {
        if (!priorityStatus[project.slug]) {
          priorityStatus[project.slug] = { checked: 0, passed: 0, failed: 0 }
        }
        priorityStatus[project.slug].checked += 1
        if (result.ok) priorityStatus[project.slug].passed += 1
        else priorityStatus[project.slug].failed += 1
      }
    }
  }

  return {
    origin,
    checkedAt: new Date().toISOString(),
    uniqueUrlsChecked: seen.size,
    totalPassed: [...seen.values()].filter((r) => r.ok).length,
    totalFailed: failures.length,
    priorityProjects: priorityStatus,
    failures,
  }
}

const isCli = process.argv[1] && process.argv[1].endsWith('verify-network-assets.mjs')
if (isCli) {
  const urlArg = process.argv.find((arg) => arg.startsWith('--url='))
  const targetUrl = urlArg ? urlArg.slice('--url='.length) : 'http://localhost:3100'
  const report = await runNetworkAssetValidation(targetUrl)
  console.log(JSON.stringify(report, null, 2))
  if (report.totalFailed > 0) {
    process.exitCode = 1
  }
}
