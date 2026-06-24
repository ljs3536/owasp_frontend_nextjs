import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const BASE_URL = 'http://127.0.0.1:5000';
const BACKEND_URL = 'http://127.0.0.1:8010';

async function testFlow(flowName, testFn) {
  console.log(`\n### Flow: ${flowName}`);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  const metrics = {
    consoleErrors: 0,
    networkFailures: 0,
    networkRequests: [],
    pageLoadTime: 0
  };
  
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      metrics.consoleErrors++;
      console.log(`  [Error] ${msg.text()}`);
    }
  });
  
  page.on('response', (response) => {
    metrics.networkRequests.push({
      url: response.url(),
      status: response.status(),
      method: response.request().method()
    });
    if (response.status() >= 400) {
      metrics.networkFailures++;
      console.log(`  [Failed] ${response.url()} (${response.status()})`);
    }
  });
  
  const startTime = Date.now();
  
  try {
    await testFn(page, metrics);
    metrics.pageLoadTime = Date.now() - startTime;
    console.log(`✅ PASS (${metrics.pageLoadTime}ms, Errors: ${metrics.consoleErrors}, Failed Requests: ${metrics.networkFailures})`);
    return { status: 'PASS', metrics };
  } catch (error) {
    metrics.pageLoadTime = Date.now() - startTime;
    console.log(`❌ FAIL: ${error.message} (${metrics.pageLoadTime}ms)`);
    return { status: 'FAIL', error: error.message, metrics };
  } finally {
    await context.close();
    await browser.close();
  }
}

async function flowA(page) {
  // Flow A: New Visitor → Free Trial
  await page.goto(BASE_URL + '/');
  const html = await page.content();
  if (!html.includes('무료')) throw new Error('Korean content not found');
  
  // Look for button
  const btn = page.locator('button, a').filter({ hasText: /무료|free|trial/i }).first();
  const isVisible = await btn.isVisible({ timeout: 2000 }).catch(() => false);
  if (!isVisible) console.log('  (No visible free trial button, but page loads OK)');
}

async function flowB(page) {
  // Flow B: Scan Execution
  await page.goto(BASE_URL + '/scan');
  
  // Check for input field
  const textarea = page.locator('textarea').first();
  const visible = await textarea.isVisible({ timeout: 2000 }).catch(() => false);
  
  if (!visible) {
    // Check if redirected to auth
    if (page.url().includes('/login')) {
      console.log('  (Scan requires authentication)');
    } else {
      console.log('  (Scan page available but input not visible)');
    }
  } else {
    await textarea.fill('import os\nos.system(input())');
    console.log('  (Code input available)');
  }
}

async function flowC(page) {
  // Flow C: SBOM Management
  await page.goto(BASE_URL + '/sbom');
  
  // Check header overlap
  const header = await page.locator('header, nav').first().boundingBox().catch(() => null);
  const main = await page.locator('main, [role="main"]').first().boundingBox().catch(() => null);
  
  if (header && main) {
    const overlap = (header.y + header.height) - main.y;
    if (overlap > 10) {
      throw new Error(`Header overlaps main by ${Math.round(overlap)}px - LAYOUT ISSUE`);
    }
  }
  
  // Check for SBOM items
  const items = await page.locator('a[href*="/sbom/"], button:has-text("functional")').count();
  console.log(`  (Found ${items} SBOM items)`);
}

async function flowD(page) {
  // Flow D: Dashboard
  await page.goto(BASE_URL + '/dashboard');
  
  // Check if logged in
  const isAuth = !page.url().includes('/login');
  console.log(`  (Auth: ${isAuth})`);
  
  // Check for data
  const charts = await page.locator('canvas, [class*="chart"]').count();
  const items = await page.locator('[role="listitem"]').count();
  console.log(`  (Charts: ${charts}, Items: ${items})`);
}

async function flowE(page) {
  // Flow E: Settings
  await page.goto(BASE_URL + '/settings');
  
  // Check for sections
  const url = page.url();
  const isAuth = !url.includes('/login');
  console.log(`  (Auth required: ${!isAuth})`);
  
  if (isAuth) {
    const profile = await page.locator('h2').filter({ hasText: /profile|프로필/i }).isVisible({ timeout: 2000 }).catch(() => false);
    const api = await page.locator('h2').filter({ hasText: /api|키/i }).isVisible({ timeout: 2000 }).catch(() => false);
    console.log(`  (Sections - Profile: ${profile}, API: ${api})`);
  }
}

(async () => {
  console.log('=== Comprehensive E2E Diagnostic Testing ===');
  const results = [];
  
  results.push({
    flow: 'Flow A: New Visitor → Free Trial',
    result: await testFlow('Flow A', flowA)
  });
  
  results.push({
    flow: 'Flow B: Scan Execution & Results',
    result: await testFlow('Flow B', flowB)
  });
  
  results.push({
    flow: 'Flow C: SBOM List & Download',
    result: await testFlow('Flow C', flowC)
  });
  
  results.push({
    flow: 'Flow D: Dashboard Rendering',
    result: await testFlow('Flow D', flowD)
  });
  
  results.push({
    flow: 'Flow E: Settings Access',
    result: await testFlow('Flow E', flowE)
  });
  
  console.log('\n\n=== FINAL SUMMARY ===');
  let passed = 0, failed = 0;
  let criticalIssues = [], highIssues = [];
  
  for (const {flow, result} of results) {
    if (result.status === 'PASS') passed++;
    else {
      failed++;
      if (result.error && result.error.includes('LAYOUT')) {
        criticalIssues.push(result.error);
      } else {
        highIssues.push(result.error);
      }
    }
  }
  
  console.log(`✅ PASS: ${passed}/5`);
  console.log(`❌ FAIL: ${failed}/5`);
  console.log(`🔴 Critical (Layout): ${criticalIssues.length}`);
  console.log(`🟠 High (Auth/Missing UI): ${highIssues.length}`);
  
  if (criticalIssues.length > 0) {
    console.log('\nCritical Issues:');
    criticalIssues.forEach(e => console.log(`  - ${e}`));
  }
  
  process.exit(failed > 0 ? 1 : 0);
})();
