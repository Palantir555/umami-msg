import { expect, test } from '@playwright/test';
import { authHeaders, loginPage } from './helpers';

test('adds a column and saves independent row height and column widths', async ({
  page,
  request,
}) => {
  const headers = authHeaders(await loginPage(page, request));
  const result = await request.post('/api/boards', {
    headers,
    data: {
      name: 'Layout test',
      type: 'mixed',
      parameters: {
        rows: [
          {
            id: 'row',
            columns: [
              { id: 'left', component: { type: 'TextBlock', props: { text: 'Left panel' } } },
            ],
          },
        ],
      },
    },
  });
  expect(result.ok()).toBe(true);
  const { id } = await result.json();
  try {
    await page.goto(`/boards/${id}/design`);
    await page.getByRole('button', { name: 'Add column' }).click();
    const divider = page.getByTitle('Drag to resize columns');
    await expect(divider).toBeVisible();
    const box = await divider.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + 115, box.y + box.height / 2, { steps: 10 });
    await page.mouse.up();
    await page.getByRole('slider', { name: /Height/ }).press('ArrowRight');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/boards/${id}$`));
    const {
      parameters: { rows },
    } = await (await request.get(`/api/boards/${id}`, { headers })).json();
    expect(rows[0].columns).toHaveLength(2);
    expect(rows[0].columns[0].size).toBeGreaterThan(55);
    expect(rows[0].height).toBe(350);
    await page.reload();
    await expect(page.getByText('Left panel')).toBeVisible();
    await page.getByRole('button', { name: 'Wall mode' }).click();
    await expect(page.getByRole('button', { name: 'Exit wall mode' })).toBeVisible();
    await expect(page.getByText('Live', { exact: true })).toHaveCount(0);
  } finally {
    await request.delete(`/api/boards/${id}`, { headers });
  }
});
