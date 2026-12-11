import {test, expect} from '@playwright/test';
import {normalizeSearch, storageKey, storageOptions, uniqueOptions} from '../lib/selection-options';
import {translate} from '../lib/i18n';

test('client upgrade selection helpers preserve spelling and sort storage numerically', () => {
  expect(normalizeSearch('  Brand   MODEL + 2 ')).toBe('brand model + 2');
  expect(uniqueOptions(['Brand A', 'brand a', 'Brand B'])).toEqual(['Brand A','Brand B']);
  expect(storageOptions(['1 TB','128GB','32 GB','128 gb','512 GB','2 TB','64 GB'])).toEqual(['32 GB','64 GB','128GB','512 GB','1 TB','2 TB']);
  expect(storageOptions(['128GB'], '128 GB')).toEqual(['128 GB']);
  expect(storageKey('8GB / 256 GB')).toBe(storageKey('8/256GB'));
  expect(storageKey('8/256 GB')).not.toBe(storageKey('12/256 GB'));
  expect(storageOptions(['12/512GB','8GB/256GB','4/128 GB','6GB/128GB'])).toEqual(['4/128 GB','6GB/128GB','8GB/256GB','12/512GB']);
});

test('client upgrade admin autocomplete keyboard, scoped suggestions, free entry and editing', async ({page}) => {
  const t=(key:Parameters<typeof translate>[1])=>translate('az',key);
  let rows=[
    {id:'00000000-0000-4000-8000-000000000001',brand:'Brand A',model:'Phone 16+',storage:'32 GB',value:100,active:true},
    {id:'00000000-0000-4000-8000-000000000002',brand:'brand a',model:'Phone 16+',storage:'32gb',value:100,active:false},
    {id:'00000000-0000-4000-8000-000000000003',brand:'Brand A',model:'Phone 16+',storage:'1 TB',value:200,active:true},
    {id:'00000000-0000-4000-8000-000000000004',brand:'Brand A',model:'Phone 16+',storage:'128 GB',value:150,active:true},
    {id:'00000000-0000-4000-8000-000000000005',brand:'Brand A',model:'Phone 16+ Pro',storage:'256 GB',value:250,active:true},
    {id:'00000000-0000-4000-8000-000000000006',brand:'Brand B',model:'Phone 16+ Other Brand',storage:'64 GB',value:120,active:true},
  ];
  const writes:Record<string,unknown>[]=[];
  await page.route('**/api/events',r=>r.fulfill({status:204}));
  await page.route('**/api/admin/calculators',async r=>{
    if(r.request().method()==='POST'){
      const body=r.request().postDataJSON();writes.push(body.record);
      const record={...body.record,id:body.record.id||'00000000-0000-4000-8000-000000000007'};
      rows=[...rows.filter(row=>row.id!==record.id),record];
      return r.fulfill({json:{ok:true}});
    }
    return r.fulfill({json:{valuations:rows,terms:[]}});
  });
  await page.goto('/en/qa-upgrade?mode=admin-valuations');
  const editor=page.locator('.configManager .productEditor');
  await expect(page.locator('.campaignAdminRow')).toHaveCount(6);
  await page.locator('.configManager').getByRole('button',{name:t('configAdd'),exact:true}).click();
  const brand=editor.getByRole('combobox',{name:t('brand'),exact:true});
  const model=editor.getByRole('combobox',{name:t('model'),exact:true});
  const storage=editor.getByRole('combobox',{name:t('storage'),exact:true});
  await brand.fill('BRa');await expect(page.getByRole('option')).toHaveText(['Brand A','Brand B']);
  await brand.press('ArrowDown');await brand.press('Enter');await expect(brand).toHaveValue('Brand A');expect(writes).toHaveLength(0);
  await model.fill('Phone 16');await expect(page.getByRole('option')).toHaveText(['Phone 16+','Phone 16+ Pro']);
  await page.getByRole('option',{name:'Phone 16+',exact:true}).click();await expect(model).toHaveValue('Phone 16+');
  await storage.fill('');await storage.focus();await expect(page.getByRole('option')).toHaveText(['32 GB','128 GB','1 TB']);
  await storage.press('ArrowUp');await storage.press('Enter');await expect(storage).toHaveValue('1 TB');
  await brand.fill('New custom brand');await expect(page.getByRole('status').filter({hasText:t('autocompleteNewValue')})).toBeVisible();await brand.press('Escape');await expect(page.locator('.autocompletePopup')).toHaveCount(0);
  await model.fill('Fold + 2');await storage.fill('4 TB');await storage.press('Enter');expect(writes).toHaveLength(0);
  await editor.getByLabel(t('valuation'),{exact:true}).fill('333');
  await editor.getByRole('button',{name:t('campaignSave'),exact:true}).click();await expect(editor).toHaveCount(0);
  expect(writes[0]).toMatchObject({brand:'New custom brand',model:'Fold + 2',storage:'4 TB',value:333});
  await page.locator('.campaignAdminRow').first().getByRole('button',{name:t('campaignEdit'),exact:true}).click();
  await expect(brand).toHaveValue('Brand A');await expect(model).toHaveValue('Phone 16+');await expect(storage).toHaveValue('32 GB');
  await page.setViewportSize({width:390,height:844});await storage.focus();await expect(page.locator('.autocompletePopup')).toBeVisible();
  expect(await page.locator('.autocompletePopup').evaluate(el=>el.parentElement===document.body)).toBe(true);
  await page.screenshot({path:'.vercel/client-upgrade-admin-autocomplete-mobile.png',fullPage:true});
  await editor.getByLabel(t('valuation'),{exact:true}).fill('111');await expect(page.locator('.autocompletePopup')).toHaveCount(0);
  await editor.getByRole('button',{name:t('campaignSave'),exact:true}).click();await expect(editor).toHaveCount(0);
  expect(writes[1]).toMatchObject({id:'00000000-0000-4000-8000-000000000001',brand:'Brand A',model:'Phone 16+',storage:'32 GB',value:111,active:true});
});
