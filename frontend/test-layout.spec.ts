import { test, expect } from '@playwright/test';

test.describe('Layout Bug: Header Overlap on SBOM Page', () => {
  test('should not overlap header on /sbom', async ({ page }) => {
    await page.goto('http://localhost:5000/sbom', { waitUntil: 'load' });
    
    // Get header bounding box
    const header = page.locator('header');
    const headerBox = await header.boundingBox();
    
    // Get main content bounding box
    const main = page.locator('main');
    const mainBox = await main.boundingBox();
    
    console.log(`Header: top=${headerBox?.y}, height=${headerBox?.height}`);
    console.log(`Main: top=${mainBox?.y}`);
    
    // Main should start below header
    if (mainBox && headerBox) {
      const headerBottom = headerBox.y + headerBox.height;
      expect(mainBox.y).toBeGreaterThanOrEqual(headerBottom - 5); // Allow 5px tolerance
    }
  });

  test('should not have console errors on /sbom', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    
    await page.goto('http://localhost:5000/sbom', { waitUntil: 'load' });
    
    if (errors.length > 0) {
      console.log('Console errors:', errors);
    }
    expect(errors.length).toBe(0);
  });
});
