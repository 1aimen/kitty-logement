import { test, expect, chromium } from '@playwright/test';
import fs from 'fs';

const userAgentStrings = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.2227.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.3497.92 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36',
];

const knownListItems = [
  '283,05 € Orsay-Fleming 21,', // Example baseline item
  // Add more known ones here
];

const NEW_ITEMS_FILE = 'new_items.json';

test('check for new logements :D', async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    userAgent: userAgentStrings[Math.floor(Math.random() * userAgentStrings.length)],
  });
  const __page = await context.newPage();

  // Go to the website
  await __page.goto('https://trouverunlogement.lescrous.fr/');

  // Perform the search filters (as in your example)
  await __page.getByRole('combobox', { name: 'Ville, résidence ou lieu d\'é' }).click();
  await __page.getByRole('combobox', { name: 'Ville, résidence ou lieu d\'é' }).fill('ile');
  await __page.getByRole('option', { name: 'Île-de-France' }).click();
  await __page.getByText('Individuel').click();
  await __page.getByRole('button', { name: 'Lancer une recherche' }).click();

  // Wait for the list of logement cards to appear
  await __page.waitForSelector('.fr-grid-row.fr-grid-row--gutters.svelte-11sc5my');

  // Locate the logement cards
  const logementCards = await __page.locator('.fr-grid-row.fr-grid-row--gutters.svelte-11sc5my > li');

  const newItems: string[] = [];

  // Loop through each logement card to get the price and title
  for (let i = 0; i < await logementCards.count(); i++) {
    const card = logementCards.nth(i);

    // Extract the price using a more specific selector (ignoring the button)
    const price = await card.locator('p.fr-badge').textContent();

    // Extract the title using the correct class selector
    const title = await card.locator('.fr-card__title a').textContent();

    // Combine them to create the item string
    const item = `${price?.trim()} ${title?.trim()}`;

    // Check if it's a new item
    if (price && title && !knownListItems.includes(item)) {
      console.warn(`⚠️ New item found: ${item}`);
      newItems.push(item);
    }
  }

  // Save new items to the file
  if (newItems.length > 0) {
    fs.writeFileSync(NEW_ITEMS_FILE, JSON.stringify(newItems, null, 2));
    console.log(`📝 New items written to ${NEW_ITEMS_FILE}`);
  } else {
    console.log('✅ No new items found.');
  }

  // Close the browser
  await browser.close();
});
