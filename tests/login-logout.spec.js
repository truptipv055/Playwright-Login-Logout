import { test, expect } from '@playwright/test';

test('Login and Logout', async ({ page }) => {
  await page.goto('http://localhost:5174/');

  await page.getByRole('textbox', { name: 'Username' }).fill('Trupti_admin');
  await page.getByRole('textbox', { name: 'Password' }).fill('Trupti_admin');

  await page.getByRole('button', { name: 'Sign in' }).click();

  await page.getByRole('button', { name: 'Got it' }).click();

  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();

  await page.getByRole('button', { name: 'Sign out' }).click();

  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
});