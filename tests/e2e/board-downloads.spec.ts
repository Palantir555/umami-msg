import { expect, test } from '@playwright/test';
import { uuid } from '../../src/lib/crypto';
import { authHeaders, deleteWebsite, loginPage } from './helpers';

test('downloads count visitors once across files and refresh when another visitor clicks', async ({
  page,
  request,
}) => {
  const auth = await loginPage(page, request);
  const headers = authHeaders(auth);
  const website = uuid();
  const hostname = 'downloads.example.com';
  const site = await request.post('/api/websites', {
    headers,
    data: { id: website, name: 'Downloads test', domain: hostname },
  });
  expect(site.ok()).toBe(true);
  let boardId: string;
  try {
    const component = {
      type: 'Downloads',
      entityType: 'website',
      entityId: website,
      props: { downloadEvent: 'Download', fileProperty: 'file' },
    };
    const board = await request.post('/api/boards', {
      headers,
      data: {
        name: 'Downloads test',
        type: 'mixed',
        parameters: { rows: [{ id: 'row', columns: [{ id: 'downloads', component }] }] },
      },
    });
    expect(board.ok()).toBe(true);
    boardId = (await board.json()).id;
    const track = async (id: string, file: string, name = 'Download') => {
      const response = await request.post('/api/send', {
        headers: {
          'User-Agent': await page.evaluate(() =>
            navigator.userAgent.replace('HeadlessChrome', 'Chrome'),
          ),
        },
        data: { type: 'event', payload: { website, hostname, url: '/', name, id, data: { file } } },
      });
      expect(response.ok()).toBe(true);
    };
    await page.goto(`/boards/${boardId}`);
    const counts = page.locator('dl dd');
    await expect(counts).toHaveText(['0', '0']);
    await track('one', 'windows.exe');
    await track('one', 'linux.tar.gz');
    await track('two', 'guide.pdf', 'Download guide');
    await page.reload();
    await expect(counts).toHaveText(['1', '2'], { timeout: 15000 });
    await track('two', 'windows.exe');
    await expect(counts).toHaveText(['2', '3'], { timeout: 20000 });
    await expect(
      page.getByRole('list', { name: 'Clicks by file' }).getByRole('listitem'),
    ).toHaveText(['windows.exe2', 'linux.tar.gz1']);
  } finally {
    if (boardId) await request.delete(`/api/boards/${boardId}`, { headers });
    await deleteWebsite(request, auth, website);
  }
});
