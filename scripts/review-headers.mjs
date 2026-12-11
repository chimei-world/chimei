import { writeFileSync } from 'node:fs'

writeFileSync(new URL('../dist/_headers', import.meta.url), '/*\n  X-Robots-Tag: noindex\n')
