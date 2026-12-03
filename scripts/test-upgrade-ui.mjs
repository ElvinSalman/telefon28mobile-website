// Local-only browser harness. The temporary route is removed even when tests fail.
import fs from 'node:fs';import {spawn} from 'node:child_process';
const route='app/[locale]/qa-upgrade';if(fs.existsSync(route))throw Error('Fixture route already exists; refusing overwrite');fs.mkdirSync(route,{recursive:true});fs.copyFileSync('tests/fixtures/upgrade-page.tsx',route+'/page.tsx');
const run=async args=>{const child=spawn(process.execPath,args,{stdio:'inherit',env:{...process.env,UPGRADE_QA:'1',CI:'1'},windowsHide:true});return new Promise((resolve,reject)=>{child.on('error',reject);child.on('exit',resolve);});};
try {const build=await run(['node_modules/next/dist/bin/next','build']);process.exitCode=build||await run(['node_modules/@playwright/test/cli.js','test','tests/upgrade-ui.spec.ts','--config=playwright.upgrade.config.ts','--workers=1','--reporter=line']);}finally{fs.unlinkSync(route+'/page.tsx');fs.rmdirSync(route);}
