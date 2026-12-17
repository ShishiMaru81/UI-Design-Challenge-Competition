import {buildFigCanvas,setFigCanvasCompressor} from './node_modules/@open-pencil/core/dist/io/formats/fig/export/compress.js'
import {getCompiledSchema} from '@open-pencil/kiwi/fig/codec'
import fs from 'node:fs'
export async function packageFile(G,dir,wire,check,exportFigFile){
 const compiled=getCompiledSchema()
 setFigCanvasCompressor(async parts=>{
  const msg=compiled.decodeMessage(parts.kiwiData)
  wire(msg.nodeChanges)
  const kiwiData=compiled.encodeMessage(msg)
  check(compiled.decodeMessage(kiwiData).nodeChanges)
  return buildFigCanvas({...parts,kiwiData})
 })
 const fig=await exportFigFile(G,{documentName:'BDRIS • Phase 3B • A1.4 + B2.4'})
 fs.writeFileSync(dir+(dir.includes('Screens')?'BDRIS A1.4 + B2.4.fig':'BDRIS Phase 3B.fig'),fig)
}
