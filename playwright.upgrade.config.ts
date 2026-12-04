import base from './playwright.config';
import {defineConfig} from '@playwright/test';
const sharedUse={...base.use};delete sharedUse.channel;
export default defineConfig({...base,...(process.env.CAROUSEL_ENGINES?{use:sharedUse,projects:[{name:'chromium',use:{browserName:'chromium',channel:'chrome'}},{name:'webkit',use:{browserName:'webkit'}}]}:{}),webServer:process.env.TEST_ORIGIN?undefined:{command:process.env.UPGRADE_DEV?'npm run dev -- --port 3028':'npm run start -- --port 3028',url:'http://127.0.0.1:3028/en',reuseExistingServer:false}});
