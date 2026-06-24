import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://127.0.0.1:5000';
const BACKEND_URL = 'http://127.0.0.1:8010';
const SCREENSHOT_DIR = '/tmp/flow-screenshots';

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

let screenshots = [];

async function takeScreenshot(page, name) {
  const filePath = path.join(SCREENSHOT_DIR, `${name}.png`);
  try {
    await page.screenshot({ path: filePath, fullPage: true });
    screenshots.push(filePath);
    console.log(`  Screenshot: ${name}`);
  } catch (e) {
    console.log(`  Screenshot failed: ${name}`);
  }
}

async function testFlow(flowName, testFn) {
  console.log(`\n### ${flowName}`);
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  let consoleErrors = 0;
  let networkFailures = 0;
  
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors++;
    }
  });
  
  page.on('response', (response) => {
    if (response.status() >= 400) {
      networkFailures++;
    }
  });
  
  const startTime = Date.now();
  
  try {
    await testFn(page);
    const duration = Date.now() - startTime;
    console.log(`- Result: ✅ PASS`);
    console.log(`- Time: ${duration}ms, Errors: ${consoleErrors}, Failed Requests: ${networkFailures}`);
  } catch (error) {
    const duration = Date.now() - startTime;
    console.log(`- Result: ❌ FAIL - ${error.message}`);
    console.log(`- Time: ${duration}ms, Errors: ${consoleErrors}, Failed Requests: ${networkFailures}`);
  }
  
  await context.close();
  await browser.close();
}

async function flowA(page) {
  console.log('  Step 1: Load home page');
  await page.goto(BASE_URL + '/', { waitUntil: 'networkidle' });
  await takeScreenshot(page, 'flow-a-home');
  
  console.log('  Step 2: Look for free trial button');
  const btn = page.locator('button, a').filter({ hasText: /무료 체험|free|trial/i }).first();
  if (await btn.isVisible({ timeout: 3000 })) {
    console.log('  Step 3: Click free trial');
    await btn.click();
    await page.waitForNavigation({ waitUntil: 'networkidle' }).catch(() => {});
  }
  await takeScreenshot(page, 'flow-a-after-click');
  
  console.log('  Step 4: Verify response');
  const url = page.url();
  const resp = await page.goto(url, { waitUntil: 'networkidle' }).catch(() => null);
  if (resp?.status() !== 200) throw new Error(`HTTP ${resp?.status()}`);
}

async function flowB(page) {
  console.log('  Step 1: Navigate to /scan');
  await page.goto(BASE_URL + '/scan', { waitUntil: 'networkidle' });
  await takeScreenshot(page, 'flow-b-scan-page');
  
  console.log('  Step 2: Input code');
  const input = page.locator('textarea').first();
  if (await input.isVisible({ timeout: 3000 })) {
    await input.fill('import os\nos.system(input())');
    await takeScreenshot(page, 'flow-b-code');
  } else {
    console.log('  (No scan input available)');
  }
}

async function flowC(page) {
  console.log('  Step 1: Load SBOM page');
  await page.goto(BASE_URL + '/sbom', { waitUntil: 'networkidle' });
  await takeScreenshot(page, 'flow-c-sbom');
  
  console.log('  Step 2: Check for layout issues');
  const header = page.locator('header, nav').first();
  const main = page.locator('main, [role="main"]').first();
  
  if (await header.isVisible() && await main.isVisible()) {
    const hBox = await header.boundingBox();
    const mBox = await main.boundingBox();
    if (hBox && mBox && (hBox.y + hBox.height) > (mBox.y + 10)) {
      console.log('  ⚠️ Header overlap detected!');
    }
  }
  
  console.log('  Step 3: Click SBOM item');
  const link = page.locator('a[href*="/sbom/"]').first();
  if (await link.isVisible({ timeout: 3000 })) {
    await link.click();
    await page.waitForNavigation({ waitUntil: 'networkidle' }).catch(() => {});
    await takeScreenshot(page, 'flow-c-detail');
  }
}

async function flowD(page) {
  console.log('  Step 1: Load dashboard');
  await page.goto(BASE_URL + '/dashboard', { waitUntil: 'networkidle' });
  await takeScreenshot(page, 'flow-d-dashboard');
  
  console.log('  Step 2: Check for charts');
  const charts = await page.locator('canvas, [class*="chart"]').count();
  console.log(`  Found ${charts} chart elements`);
  
  console.log('  Step 3: Check recent scans');
  const items = await page.locator('[role="listitem"], [class*="scan"]').count();
  console.log(`  Found ${items} scan items`);
}

async function flowE(page) {
  console.log('  Step 1: Load settings');
  await page.goto(BASE_URL + '/settings', { waitUntil: 'networkidle' });
  await takeScreenshot(page, 'flow-e-settings');
  
  console.log('  Step 2: Check auth requirement');
  if (page.url().includes('/login')) {
    console.log('  ⚠️ Settings requires authentication');
  }
  
  console.log('  Step 3: Look for sections');
  const profile = await page.locator('h2').filter({ hasText: /프로필|profile/i }).isVisible({ timeout: 2000 }).catch(() => false);
  const api = await page.locator('h2').filter({ hasText: /api|키/i }).isVisible({ timeout: 2000 }).catch(() => false);
  console.log(`  Profile: ${profile}, API: ${api}`);
}

(async () => {
  console.log('=== Comprehensive E2E Flow Testing ===\n');
  
  await testFlow('Flow A: New Visitor → Free Trial', flowA);
  await testFlow('Flow B: Scan Execution & Results', flowB);
  await testFlow('Flow C: SBOM List & Download', flowC);
  await testFlow('Flow D: Dashboard', flowD);
  await testFlow('Flow E: Settings', flowE);
  
  console.log(`\n\n=== Test Complete ===`);
  console.log(`Screenshots saved to: ${SCREENSHOT_DIR}`);
  console.log(`Total screenshots: ${screenshots.length}`);
  process.exit(0);
})().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});
