// Validate the exported images, independent of the packing algorithm.
const sharp = require('sharp')
const fs = require('node:fs')
const path = require('node:path')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')
const root = path.resolve(__dirname, '../assets/imagegen/world-v3')
const {report, missing} = require(root + '/review/report.json')
const {locations, sheets} = require(root + '/manifest.json')

async function check() {
  assert.deepEqual(missing, [])
  const ids = new Set(), hashes = new Set()
  for (const sheet of sheets) {
    for (const [dir, ext] of [['raw', 'png'], ['prompts', 'txt']]) {
      assert.ok(fs.statSync(path.join(root, dir, sheet.name + '.' + ext)).size > 0)
    }
  }
  let tiles = 0
  for (const {d, id, flags} of report) {
    assert.deepEqual(flags, [], id)
    assert.ok(!ids.has(id), id)
    ids.add(id)
    const img = sharp(path.join(root, 'review', d, id + '.webp'))
    const {data, info: {width: w, height: h}} = await img.ensureAlpha().raw().toBuffer({resolveWithObject: true})
    const hash = createHash('sha256').update(data).digest('hex')
    assert.ok(!hashes.has(hash), id)
    hashes.add(hash)
    if (id.startsWith('tile')) {
      tiles++
      assert.equal(w, h, id)
      for (let i = 0; i < w; i++) {
        assert.equal(data.readUInt32LE(i * 4), data.readUInt32LE(((h - 1) * w + i) * 4), id)
        assert.equal(data.readUInt32LE(i * w * 4), data.readUInt32LE((i * w + w - 1) * 4), id)
      }
    } else if (!id.match(/^(loc-|bg-)/)) {
      let pixels = 0
      for (let i = 3; i < data.length; i += 4) if (data[i] > 25) pixels++
      assert.ok(pixels > .01 * w * h && pixels < .95 * w * h, id)
    }
  }
  for (const l of locations) for (const k of ['id', 'tree', 'tile', 'building', 'prop']) assert.ok(ids.has(l[k]), l[k])
  assert.equal(ids.size, 1157)
  assert.equal(tiles, 28)
  assert.equal(locations.length, 32)
  console.log('OK', hashes.size, 'unique images,', tiles, 'seamless tiles,', locations.length, 'locations')
}
check().catch(err => { console.error(err); process.exitCode = 1 })
