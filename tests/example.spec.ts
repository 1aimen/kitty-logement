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
   await __page.goto('https://trouverunlogement.lescrous.fr/');
  await __page.getByRole('combobox', { name: 'Ville, résidence ou lieu d\'é' }).click();
  await __page.getByRole('combobox', { name: 'Ville, résidence ou lieu d\'é' }).fill('ile');
  await __page.getByRole('option', { name: 'Île-de-France' }).click();
  await __page.getByText('Individuel').click();
  await __page.getByRole('button', { name: 'Lancer une recherche' }).click();
  const listItems = await __page.getByRole('listitem').allTextContents();

  const newItems: string[] = [];

  for (const item of listItems) {
    if (!knownListItems.includes(item)) {
      console.warn(`⚠️ New item found: ${item}`);
      newItems.push(item);
    }
  }

  if (newItems.length > 0) {
    fs.writeFileSync(NEW_ITEMS_FILE, JSON.stringify(newItems, null, 2));
    console.log(`📝 New items written to ${NEW_ITEMS_FILE}`);
  } else {
    console.log('✅ No new items found.');
  }

  await browser.close();

});
