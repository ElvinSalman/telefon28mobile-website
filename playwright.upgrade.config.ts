import base from './playwright.config';import {defineConfig} from '@playwright/test';
export default defineConfig({...base,webServer:process.env.TEST_ORIGIN?undefined:{command:process.env.UPGRADE_DEV?'npm run dev -- --port 3028':'npm run start -- --port 3028',url:'http://127.0.0.1:3028/en',reuseExistingServer:false}});
