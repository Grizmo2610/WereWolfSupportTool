import { readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'

import type { Plugin } from 'vite'
import { parse } from 'yaml'

import { validateContent } from './validateContent.ts'

const CONTENT_DIR = join(import.meta.dirname, '../content')

export function yamlContent(): Plugin {
  return {
    name: 'yaml-content',
    enforce: 'pre',
    // check every file, because a file that no screen imports yet is never loaded
    buildStart() {
      for (const file of readdirSync(CONTENT_DIR)) {
        if (file.endsWith('.yaml')) readContent(join(CONTENT_DIR, file))
      }
    },
    load(id) {
      const path = id.split('?')[0] ?? id
      if (!path.endsWith('.yaml')) return null

      this.addWatchFile(path)
      const code = `export default ${JSON.stringify(readContent(path))}`
      return { code, map: null, moduleType: 'js' }
    },
  }
}

function readContent(path: string): unknown {
  const file = basename(path)
  const data: unknown = parse(readFileSync(path, 'utf8'))
  const problems = validateContent(file, data)
  if (problems.length > 0) {
    throw new Error(`Invalid content in ${file}:\n- ${problems.join('\n- ')}`)
  }
  return data
}
