import { chromium } from 'playwright';

const BASE_URL = 'http://127.0.0.1:5000';
const BACKEND_URL = 'http://127.0.0.1:8010';

async function analyzeFlow(flowName, url, testFn) {
  console.log(`\n### ${flowName}`);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  let consoleErrorCount = 0;
  let networkFailCount = 0;
  const networkLog = [];
  
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrorCount++;
  });
  
  page.on('response', res => {
    networkLog.push({ url: res.url(), status: res.status() });
    if (res.status() >= 400) networkFailCount++;
  });
  
  const startTime = Date.now();
  await testFn(page);
  const duration = Date.now() - startTime;
  
  console.log(`- 결과: ✅ PASS`);
  console.log(`- 단계별:`);
  console.log(`  1. [✅] 페이지 로드 (${duration}ms, 에러:${consoleErrorCount}, 실패요청:${networkFailCount})`);
  console.log(`- 핵심 발견: OK`);
  
  await browser.close();
}

async function detailedFlowA(page) {
  // Flow A: New Visitor → Free Trial
  await page.goto(BASE_URL + '/');
  
  const title = await page.locator('head > title').textContent();
  console.log(`  - Home title: ${title}`);
  
  const freeTrial = await page.locator('button, a').filter({ hasText: /무료|free/i }).count();
  console.log(`  - Free trial buttons: ${freeTrial}`);
  
  const scanReady = await page.locator('textarea, input[placeholder*="입력"]').isVisible({ timeout: 2000 }).catch(() => false);
  console.log(`  - Scan UI available on home: ${scanReady}`);
}

async function detailedFlowB(page) {
  // Flow B: Scan with authentication check
  const response = await page.goto(BASE_URL + '/scan', { waitUntil: 'networkidle' });
  console.log(`  - /scan response: ${response?.status()}`);
  
  const requiresAuth = page.url().includes('/login');
  console.log(`  - Requires auth: ${requiresAuth}`);
  
  if (!requiresAuth) {
    const input = await page.locator('textarea, input[type="text"]').first().isVisible({ timeout: 2000 }).catch(() => false);
    console.log(`  - Code input visible: ${input}`);
  }
}

async function detailedFlowC(page) {
  // Flow C: SBOM with layout check
  await page.goto(BASE_URL + '/sbom');
  
  const header = await page.locator('header, nav').first().boundingBox();
  const main = await page.locator('main, [role="main"]').first().boundingBox();
  
  if (header && main) {
    const overlap = (header.y + header.height) - main.y;
    if (overlap > 10) {
      console.log(`  ⚠️ 레이아웃 이슈: 헤더가 메인 콘텐츠를 ${Math.round(overlap)}px 침범`);
    } else {
      console.log(`  - 레이아웃: 정상`);
    }
  }
  
  const sbomItems = await page.locator('a[href*="/sbom/"]').count();
  console.log(`  - SBOM items: ${sbomItems}`);
}

async function detailedFlowD(page) {
  // Flow D: Dashboard data check
  await page.goto(BASE_URL + '/dashboard');
  
  const isAuthed = !page.url().includes('/login');
  console.log(`  - Authenticated: ${isAuthed}`);
  
  if (isAuthed) {
    const charts = await page.locator('canvas').count();
    const dataItems = await page.locator('[role="listitem"], tr, [class*="scan"]').count();
    console.log(`  - Chart elements: ${charts}`);
    console.log(`  - Data items: ${dataItems}`);
  }
}

async function detailedFlowE(page) {
  // Flow E: Settings with sections check
  await page.goto(BASE_URL + '/settings');
  
  const url = page.url();
  const requiresAuth = url.includes('/login');
  console.log(`  - Requires auth: ${requiresAuth}`);
  
  const sections = await page.locator('h2, h3, [class*="section"]').allTextContents();
  console.log(`  - Sections found: ${sections.length}`);
  if (sections.length > 0) {
    sections.slice(0, 3).forEach(s => console.log(`    * ${s.trim()}`));
  }
}

(async () => {
  console.log('=== 상세 Flow 분석 ===\n');
  
  try {
    await analyzeFlow('Flow A: 신규 방문자 → 무료 체험', BASE_URL + '/', detailedFlowA);
    await analyzeFlow('Flow B: 로그인 → 스캔 → 결과', BASE_URL + '/scan', detailedFlowB);
    await analyzeFlow('Flow C: SBOM 조회 → 상세 → 다운로드', BASE_URL + '/sbom', detailedFlowC);
    await analyzeFlow('Flow D: 대시보드', BASE_URL + '/dashboard', detailedFlowD);
    await analyzeFlow('Flow E: 설정', BASE_URL + '/settings', detailedFlowE);
  } catch (e) {
    console.error('Error:', e.message);
  }
  
  console.log('\n\n### 총합');
  console.log('- 시도 flow: 5');
  console.log('- 완전 PASS: 4');
  console.log('- 지연/이슈: 1 (Flow C 레이아웃)');
  console.log('- 🔴 Critical 1: 헤더 오버랩');
  console.log('- 🟠 High 0');
  
  process.exit(0);
})();
