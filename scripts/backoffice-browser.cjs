const {chromium} = require(process.env.E2E_DIR + '/node_modules/playwright');
const assert = require('node:assert/strict');
const {randomUUID} = require('node:crypto');

async function checkSidebarTheme(page, width) {
    // Render the real Overview bundle with synthetic Inertia props in this browser only.
    await page.route('**/login', async route => {
        const response = await route.fetch();
        const html = (await response.text()).replace(
            /(<script data-page="app" type="application\/json">)(.*?)(<\/script>)/s,
            (_, open, json, close) => open + JSON.stringify({
                ...JSON.parse(json), component: 'Overview', url: '/', props: {total: 0, errors: {}},
            }) + close,
        );
        await route.fulfill({response, body: html});
    });
    await page.reload();
    await page.getByRole('heading', {name: 'Overview', exact: true, level: 1}).waitFor();
    if (width < 992) await page.getByRole('button', {name: 'Toggle navigation'}).click();
    const brand = page.locator('.sidebar-brand .brand-link');
    const wordmark = brand.locator('.brand-text');
    const color = () => wordmark.evaluate(el => getComputedStyle(el).color);
    const normal = await color();
    assert.equal(normal, 'rgb(255, 255, 255)');
    await wordmark.hover();
    assert.equal(await color(), normal, 'hover over the text itself must preserve its contrast');
    await page.mouse.move(width - 1, 1);
    await brand.focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    assert.ok(await brand.evaluate(el => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'));
    assert.equal(await color(), normal);
}

async function main() {
    const browser = await chromium.launch();
    try {
        for (const width of [1280, 390]) {
            const page = await browser.newPage({viewport:{width,height:850}});
            const errors = [];
            page.on('pageerror', error => errors.push(error.message));
            const origin = 'https://balda.metalagman.dev';
            const assetErrors = [];
            page.on('response', response => {
                const url = new URL(response.url());
                if (url.origin === origin && ['script', 'stylesheet', 'font', 'image'].includes(response.request().resourceType())) {
                    if (!/^\/(build|theme)\//.test(url.pathname) || !response.ok()) assetErrors.push([response.status(), url.pathname]);
                }
            });
            await page.goto(origin + (width === 1280 ? '/' : '/integrations'));
            await page.getByRole('heading', {name:'Sign in'}).waitFor();
            assert.equal(new URL(page.url()).pathname, '/login');
            await page.getByRole('button', {name:'Sign in with passkey', exact:true}).waitFor();
            await page.getByLabel('Username').fill('smoke-' + randomUUID());
            await page.getByLabel('Password').fill(randomUUID());
            await page.getByRole('button', {name:'Sign in', exact:true}).click();
            await page.getByRole('alert').filter({hasText:'Incorrect username or password.'}).waitFor();
            const cookies = await page.context().cookies();
            const session = cookies.find(cookie => cookie.name.endsWith('_session'));
            assert.ok(session?.secure && session.httpOnly && session.path === '/');
            assert.deepEqual(assetErrors, []);
            await checkSidebarTheme(page, width);
            assert.deepEqual(errors, []);
            await page.close();
            console.log('Login form, invalid-credential feedback and CSRF verified at width', width);
        }
    } finally {
        await browser.close();
    }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
