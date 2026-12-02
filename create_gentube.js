
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const fs = require('fs');
const path = require('path');
const { getBrowser, safeRun, TIMEOUT } = require('./browser');
const { downloadDir, filepath, waitForKeypress, waitTime, blocks, projectFile } = require('./environment');
const matrix = require('./' + projectFile);

puppeteer.use(StealthPlugin());

const URL = 'https://www.gentube.app/create';

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {

    const browser = await getBrowser();

    const matrix = require('./' + projectFile);

    //const page = await browser.newPage();
    const pages = await browser.pages();
    const page = pages[pages.length - 1];

    page.setDefaultTimeout(TIMEOUT);
    page.setDefaultNavigationTimeout(TIMEOUT);

    if (!fs.existsSync(downloadDir)) {
        fs.mkdirSync(downloadDir, { recursive: true });
    }

    // Save DATA URI image ONLY
    async function saveDataImage(src,title) {

        const match = src.match(/^data:(image\/[\w.+-]+);base64,(.*)$/);

        if (!match) return;

        const ext = match[1].split('/')[1].split('+')[0];
        const base64 = match[2];

        const buffer = Buffer.from(base64, 'base64');

        const filename = `${title}.${ext}`;
        const filepath = path.join(downloadDir, filename);

        fs.writeFileSync(filepath, buffer);

        console.log('[DATA] Saved:', filepath);
    }

    // Navigate
    console.log('[NAVIGATION] Opening Gentube...');

    const navigated = await safeRun('Open Gentube', async () => {

        await page.goto(URL, {
            waitUntil: 'domcontentloaded',
            timeout: TIMEOUT
        });

        return true;
    });

    if (!navigated) {
        console.error('[ERROR] Navigation failed.');
        console.log('Browser left open for inspection.');
        return;
    }

    console.log('[NAVIGATION] URL:', page.url());

    // WAIT FOR KEY BEFORE STARTING
    await waitForKeypress();

    console.log('Total prompts:', matrix.length);

    // MAIN LOOP
    for (let i = 0; i < matrix.length; i++) {

        console.log(`\nProcessing prompt ${i + 1}/${matrix.length}`);

        const success = await safeRun(`Prompt ${i + 1}`, async () => {

            const textareaSelector = 'textarea';

            await page.waitForSelector(textareaSelector, {
                visible: true,
                timeout: TIMEOUT
            });

            const text = JSON.stringify(
                matrix[i]
            );

            console.log(text);

            // Fill textarea
            await page.locator(textareaSelector).fill(text);
            await page.keyboard.press('Enter');// Wait for image generation
            await page.waitForSelector('button[aria-label="Create"]', { visible: true });

            await page.click('button[aria-label="Create"]');

            console.log('Create button clicked');

            await sleep(10000);

            // Capture largest data:image
            const dataImages = await page.evaluate(() => {

                return Array.from(document.querySelectorAll('img'))
                    .map(img => ({
                        src: img.src,
                        size: img.src.startsWith('data:image')
                            ? img.src.length
                            : 0
                    }))
                    .filter(obj => obj.size > 0);

            });

            if (dataImages.length === 0) {

                console.log('[DATA] No data images found for prompt', i + 1);

            } else {

                const largest = dataImages.reduce((a, b) =>
                    b.size > a.size ? b : a
                );

                await saveDataImage(largest.src,matrix[i].title);
            }

            // Clear button
            await page.waitForSelector(
                'button[aria-label="Clear"]',
                { visible: true, timeout: 15000 }
            );

            await page.click('button[aria-label="Clear"]');

            return true;
        });

        if (!success) {
            console.error(`[SKIPPED] Prompt ${i + 1} failed. Moving to next.`);
        }

        await sleep(2000);
    }

    console.log('\n[COMPLETE] All prompts processed.');
    console.log('[BROWSER] Disconnecting Puppeteer...');

    await browser.disconnect();

    console.log('[EXIT] Script finished.');

})().catch(error => {
    console.error('[FATAL]', error);
});
