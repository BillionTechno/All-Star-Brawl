const fs = require('node:fs')
const { execFileSync } = require('node:child_process')

process.chdir(__dirname + '/..')
function build() {
  execFileSync(process.execPath, ['build.cjs'], { stdio: 'inherit' })
  // Keep breakpoints in the original sources without changing the release HTML.
  const dir = 'dist/All-Star-Brawl/'
  const html = fs.readFileSync(dir + 'index.html', 'utf8')
  fs.writeFileSync(dir + 'debug.html', html.replaceAll('<script src="src/', '<script src="../../src/'))
}

if (process.argv.includes('--watch')) {
  let timer
  function schedule() {
    clearTimeout(timer)
    timer = setTimeout(() => {
      try { build() } catch (error) { console.error(error.message) }
    }, 250)
  }
  fs.watch('.', (_, file) => {
    if (['build.cjs', 'catalog.json', 'shell.html'].includes(file)) schedule()
  })
  for (const dir of ['src', 'characters', 'stages', 'assets']) {
    fs.watch(dir, { recursive: true }, schedule)
  }
  console.log('正在监听源码和素材，保存后自动构建。')
} else {
  build()
}
