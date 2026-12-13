// Run only in the release runner's checkout. No version-bump commit or tag push to origin.
import { readFileSync, writeFileSync } from 'node:fs'
import { bumpCargoLock, bumpCargoToml } from './cut-release.mjs'

const run = process.env.GITHUB_RUN_NUMBER
if (!/^[1-9]\d*$/.test(run) || process.env.GITHUB_REPOSITORY !== 'shekhirin/kimochi') {
  throw new Error('Expected a shekhirin/kimochi CI run')
}
const read = (name) => readFileSync('src-tauri/' + name, 'utf8')
const config = JSON.parse(read('tauri.conf.json'))
const [major, minor] = config.version.split('.')
const version = `${major}.${minor}.${run}`
config.version = version
config.plugins.updater.pubkey =
  'dW50cnVzdGVkIGNvbW1lbnQ6IG1pbmlzaWduIHB1YmxpYyBrZXk6IDhCRTg4RTk5QjFDODA0MDUKUldRRkJNaXhtWTdvaTh1U2gxc1ZQRGtObHZFTjRlNGFOUUwwaFIyVU5ZQVVNMFZtUDYyaTVkMEwK'
config.plugins.updater.endpoints = ['https://github.com/shekhirin/kimochi/releases/latest/download/latest.json']
writeFileSync('src-tauri/tauri.conf.json', JSON.stringify(config, null, 2) + '\n')
writeFileSync('src-tauri/Cargo.toml', bumpCargoToml(read('Cargo.toml'), version).text)
writeFileSync('src-tauri/Cargo.lock', bumpCargoLock(read('Cargo.lock'), version).text)
console.log(version)
