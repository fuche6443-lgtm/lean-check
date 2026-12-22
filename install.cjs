'use strict'
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const files = ['SKILL.md', 'check.cjs', 'test.cjs']

function install() {
  if (Number(process.versions.node.split('.')[0]) < 18) throw Error('Node.js 18+ required')
  const args = process.argv.slice(2)
  if (args.length && (args.length !== 2 || args[0] !== '--dest' || !args[1].trim())) {
    throw Error('Usage: node install.cjs [--dest skills-directory]')
  }
  const home = os.homedir()
  const root = path.resolve(args[1] || path.join(home, '.agents', 'skills'))
  const dest = path.join(root, 'lean-check')
  const legacy = path.join(process.env.CODEX_HOME || path.join(home,'.codex'), 'skills','lean-check')
  if (!args.length && fs.existsSync(legacy)) throw Error('Existing installation: ' + legacy)
  const data = files.map(name => fs.readFileSync(path.join(__dirname, name)))
  if (!/^name: lean-check\r?$/m.test(data[0].toString())) throw Error('Invalid SKILL.md')
  fs.mkdirSync(root, {recursive:true})
  fs.mkdirSync(dest)
  const created = []
  try {
    files.forEach((name,i) => {
      const file = path.join(dest, name)
      fs.writeFileSync(file, data[i], {flag:'wx'})
      created.push(file)
      if (!fs.readFileSync(file).equals(data[i])) throw Error('Copy mismatch: ' + name)
    })
    execFileSync(process.execPath, [path.join(dest,'test.cjs')], {cwd:dest,stdio:'inherit',windowsHide:true})
  } catch (error) {
    for (const file of created) fs.unlinkSync(file)
    fs.rmdirSync(dest)
    throw error
  }
  console.log('Installed: ' + dest)
}
try { install() } catch (error) {
  console.error('Install failed:', error.message)
  process.exitCode = 1
}
