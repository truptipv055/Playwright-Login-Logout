
import { test, expect } from '@playwright/test';

test('Login and Logout', async ({ page }) => {
  await page.goto('http://localhost:5174/');

  // Login
  await page.getByRole('textbox', { name: 'Username' }).fill('Trupti_admin');
  await page.getByRole('textbox', { name: 'Password' }).fill('Trupti_admin');
  await page.getByRole('button', { name: 'Sign in' }).click();

  // Close user guide
  await page.getByRole('button', { name: 'Got it' }).click();

  // Verify login and capture screenshot
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  await page.screenshot({
    path: 'screenshots/01-logged-in.png',
    fullPage: true
  });

  // Logout
  await page.getByRole('button', { name: 'Sign out' }).click();

  // Verify login page and capture screenshot
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  await page.screenshot({
    path: 'screenshots/02-logged-out.png',
    fullPage: true
  });
});

// Testing automatic GitHub Actions email notification