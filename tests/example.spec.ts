import { test, expect, chromium } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const NEW_ITEMS_FILE = path.resolve(__dirname, '..', 'new_items.json');

const userAgentStrings = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.2227.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.3497.92 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36',
];

const getKnownListItems = (): string[] => {
  if (fs.existsSync(NEW_ITEMS_FILE)) {
    const fileContents = fs.readFileSync(NEW_ITEMS_FILE, 'utf-8');
    try {
      return JSON.parse(fileContents);
    } catch (err) {
      console.error('Error parsing existing items from file:', err);
      return [];
    }
  }
  return [];
};

test('check for new logements :D', async () => {
  const knownListItems = getKnownListItems();

  const browser = await chromium.launch();
  const context = await browser.newContext({
    userAgent: userAgentStrings[Math.floor(Math.random() * userAgentStrings.length)],
  });
  const __page = await context.newPage();

  await __page.goto('https://trouverunlogement.lescrous.fr/');

  await __page.getByRole('combobox', { name: 'Ville, résidence ou lieu d\'é' }).click();
  await __page.getByRole('combobox', { name: 'Ville, résidence ou lieu d\'é' }).fill('ile');
  await __page.getByRole('option', { name: 'Île-de-France' }).click();
  await __page.getByText('Individuel').click();
  await __page.getByRole('button', { name: 'Lancer une recherche' }).click();

  await __page.waitForSelector('.fr-grid-row.fr-grid-row--gutters.svelte-11sc5my');
  const logementCards = await __page.locator('.fr-grid-row.fr-grid-row--gutters.svelte-11sc5my > li');

  const newItems: string[] = [];

  for (let i = 0; i < await logementCards.count(); i++) {
    const card = logementCards.nth(i);
    const price = await card.locator('p.fr-badge').textContent();
    const title = await card.locator('.fr-card__title a').textContent();
    const item = `${price?.trim()} ${title?.trim()}`;
    if (price && title && !knownListItems.includes(item)) {
      console.warn(`⚠️ New item found: ${item}`);
      newItems.push(item);
    }
  }
  if (newItems.length > 0) {
    const updatedItems = [...knownListItems, ...newItems];
    fs.writeFileSync(NEW_ITEMS_FILE, JSON.stringify(updatedItems, null, 2));
    console.log(`📝 New items written to ${NEW_ITEMS_FILE}`);
  } else {
    console.log('✅ No new items found.');
  }
  await browser.close();
});
