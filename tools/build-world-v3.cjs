// Pack original ImageGen atlases into a review directory. Requires sharp.
const sharp = require('sharp')
const fs = require('node:fs')
const path = require('node:path')
const base = process.argv[2] || 'assets/imagegen/world-v3'
const root = path.resolve(base)
const {sheets, locations} = require(path.join(root, 'manifest.json'))
const out = path.join(root, 'review')
const clamp = v => Math.min(255, Math.max(0, Math.round(v)))

function grid(profile, count, search) {
  const size = profile.length / count
  return Array.from({length: count + 1}, (_, i) => {
    const ideal = Math.round(i * size)
    if (!search || i === 0 || i === count) return ideal
    let best = ideal, score = Infinity
    for (let x = Math.round(ideal - size * .20); x <= ideal + size * .20; x++) {
      const cost = profile[x] + profile[x-1] + profile[x+1] + Math.abs(x - ideal) / size
      if (cost < score) {score = cost; best = x}
    }
    return best
  })
}

async function pack({name, c, r, ids, d}) {
  const file = path.join(root, 'raw', name + '.png')
  const full = /^(loc-|tile3|terrain|backdrop)/.test(name)
  const tile = /^(tile3|terrain)$/.test(name)
  const fx = d === 'fx'
  const folder = path.join(out, d)
  fs.mkdirSync(folder, {recursive:true})
  const {data, info:{width:w,height:h}} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  const cols = new Uint32Array(w), rows = new Uint32Array(h)
  if (!full) for (let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const i=(y*w+x)*4, red=data[i], green=data[i+1], blue=data[i+2]
    const a=fx ? Math.max(red, green, blue) : clamp((Math.hypot(255-red,green,255-blue)-52)*2.4)
    data[i+3]=a
    if (a>55) {cols[x]++;rows[y]++}
    if (!a) continue
    for (let k=0;k<3;k++) {
      const bg = fx || k===1 ? 0 : 255
      data[i+k]=clamp((data[i+k]-bg*(1-a/255))*255/a)
    }
  }
  const X=grid(cols,c,!full), Y=grid(rows,r,!full)
  const report=[]
  for (const [index,id] of ids.entries()) {
    if (!id) continue
    const x=index%c,y=Math.floor(index/c)
    const pad=full?Math.round(w/c*.018):0
    const left=X[x]+pad, top=Y[y]+pad, width=X[x+1]-left-pad, height=Y[y+1]-top-pad
    const region={left,top,width,height}
    let cell=sharp(data,{raw:{width:w,height:h,channels:4}}).extract(region)
    let pixels=0, edge=0
    if (!full) {
      for(let iy=0;iy<height;iy++) for(let ix=0;ix<width;ix++) {
        if (data[((top+iy)*w+left+ix)*4+3]<64) continue
        pixels++
        if (!ix||!iy||ix===width-1||iy===height-1) edge++
      }
    }
    if (tile) {
      const quadrant=await cell.resize(128,128,{fit:'fill'}).png().toBuffer()
      const pieces=[]
      for(let i=0;i<4;i++) pieces.push({input:await sharp(quadrant).flop(!!(i&1)).flip(!!(i&2)).png().toBuffer(),left:i%2*128,top:Math.floor(i/2)*128})
      cell=sharp({create:{width:256,height:256,channels:3,background:'#000'}}).composite(pieces)
    } else if (!full) {
      cell=cell.resize(256,256,{fit:'contain',background:'#00000000'})
    }
    const dest=path.join(folder,id+'.webp')
    await cell.webp(tile?{lossless:true}:{quality:93,alphaQuality:100}).toFile(dest)
    const flags=[]
    // Sparse lightning and sparks cover less area than solid character sprites.
    const minCoverage=fx ? .005 : .02
    if(!full && pixels<width*height*minCoverage)flags.push('empty')
    if(!full && pixels>width*height*.9)flags.push('background')
    if(edge>8)flags.push('edge')
    report.push({id,d,name,index,region,flags})
  }
  return report
}

async function main(){
  const report=[], missing=[]
  for (const sheet of sheets) {
    if(!fs.existsSync(path.join(root,'raw',sheet.name+'.png'))){missing.push(sheet.name);continue}
    report.push(...await pack(sheet))
  }
  const old=path.resolve('assets/muse/reference')
  const seen=new Set()
  for(const v of report) {
    v.legacy=fs.existsSync(path.join(old,v.d,v.id+'.webp'))
    if(v.legacy)seen.add(v.id)
  }
  if(!missing.length && seen.size!==1131)throw Error('Expected 1131 source IDs, found '+seen.size)
  const ids=new Set(report.map(x=>x.id))
  if(ids.size!==report.length)throw Error('Duplicate image ID')
  const flagged=report.filter(x=>x.flags.length)
  fs.mkdirSync(out,{recursive:true})
  fs.writeFileSync(path.join(out,'report.json'), JSON.stringify({missing,report},null,2))
  const page=fs.readFileSync(path.join(root,'preview.html'),'utf8').replace('/*DATA*/{}',JSON.stringify({locations,report}))
  fs.writeFileSync(path.join(out,'index.html'),page)
  console.log(report.length,'images',missing.length,'missing sheets',flagged.length,'warnings')
  console.log(flagged.map(v=>v.id+':'+v.flags.join(',')).join(' '))
  if(missing.length || flagged.some(v=>v.flags.includes('empty')))process.exitCode=1
}
main().catch(err=>{console.error(err);process.exitCode=1})

