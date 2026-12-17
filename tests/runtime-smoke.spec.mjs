import { test, expect } from '@playwright/test';

test('Listening boots and renders Exercise 1 without browser errors', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await expect(page.locator('body')).toContainText('Exercise 1');
  await expect(page.locator('body')).toContainText('What do the teenagers decide to buy for their mother?');
  expect(pageErrors).toEqual([]);
});


test('Hub tactile feedback activates without motion on real navigation and delegated controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/*', route => route.request().url().startsWith('http://127.0.0.1:4173/') ? route.continue() : route.abort());
  await page.goto('http://127.0.0.1:4173/');
  const tab = page.getByRole('button', {name:'Overview', exact:true});
  await expect(tab).toBeVisible();
  async function verifyPress(control) {
    await control.hover();
    await page.mouse.down();
    await expect(control).toHaveCSS('filter', 'brightness(0.93)');
    await expect(control).toHaveCSS('transform', 'none');
    await page.mouse.up();
    await expect(control).not.toHaveCSS('filter', 'brightness(0.93)');
  }
  await verifyPress(tab);
  await page.evaluate(() => { const control=document.createElement('div'); control.setAttribute('data-action','tactile-test'); control.textContent='Synthetic delegated control'; Object.assign(control.style,{position:'fixed',bottom:'10px',right:'10px',padding:'12px',background:'white',zIndex:'999999'}); document.body.append(control); });
  await verifyPress(page.getByText('Synthetic delegated control',{exact:true}));
});
