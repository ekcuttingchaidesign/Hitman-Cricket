import { build } from 'vite';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const out='artifacts/fast-bowler';
mkdirSync(out,{recursive:true});
const result=await build({configFile:false,logLevel:'warn',build:{
  write:false,target:'es2020',lib:{entry:'src/fast-bowler-preview.ts',formats:['iife'],name:'FastBowler'},
}});
const js=result[0].output[0].code.replaceAll('</script','<\\/script');
const html=readFileSync('fast-bowler.html','utf8').replace(/<script type="module".*?<\/script>/,()=>'<script>'+js+'</script>');
writeFileSync(join(out,'Fast Bowler.html'),html);
if(process.argv[2]) {
  const dir=mkdtempSync(join(tmpdir(),'seam-'));
  try {
    // Extract just the final approach, action and run-out. No audio track.
    execFileSync('ffmpeg',['-v','error','-i',process.argv[2],'-vf',
      "trim=start_frame=198:end_frame=441,crop=870:1020:80:450,scale=522:612",
      '-fps_mode','passthrough','-q:v','4','-start_number','198',join(dir,'%03d.jpg')]);
    const frames=Array.from({length:243},(_,i)=>readFileSync(join(dir,(i+198)+'.jpg'),'base64'));
    writeFileSync(join(out,'Fast Bowler Comparison.html'),html.replace('application/json">[]',()=> 'application/json">'+JSON.stringify(frames)));
  }finally{rmSync(dir,{recursive:true,force:true})}
}
