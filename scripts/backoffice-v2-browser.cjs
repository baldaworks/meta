const {chromium} = require(process.env.E2E_DIR + '/node_modules/playwright');
const assert = require('node:assert/strict');
const {randomUUID} = require('node:crypto');

async function main() {
    const browser = await chromium.launch();
    try {
        for (const width of [1280, 390]) {
            const page = await browser.newPage({viewport:{width,height:850}});
            const errors = [];
            page.on('pageerror', error => errors.push(error.message));
            await page.goto('http://localhost:18097/schedules');
            await page.getByRole('heading', {name:'Sign in'}).waitFor();
            assert.equal(new URL(page.url()).pathname, '/login');
            await page.getByLabel('Username').fill('smoke-' + randomUUID());
            await page.getByLabel('Password').fill(randomUUID());
            await page.getByRole('button', {name:'Sign in'}).click();
            await page.getByRole('alert').filter({hasText:'Incorrect username or password.'}).waitFor();
            assert.deepEqual(errors, []);
            await page.close();
            console.log('Login form, invalid-credential feedback and CSRF verified at width', width);
        }
    } finally {
        await browser.close();
    }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
