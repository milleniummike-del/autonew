
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const EXIFTOOL="exiftool";
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);

const {
    getBrowser,
    safeRun,
    TIMEOUT
} = require('./browser');

const {
    downloadDir,
    filepath,
    waitForKeypress,
    waitTime,
    blocks,
    projectFile
} = require('./environment');

const matrix = require('./' + projectFile);

puppeteer.use(StealthPlugin());

const URL = 'https://www.gentube.app/create';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));



// --------------------------------------------------
// SAFE FILENAME
// --------------------------------------------------

function safeFilename(name) {

    return String(name || 'untitled')
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
        .replace(/[. ]+$/g, '')
        .trim() || 'untitled';
}


// --------------------------------------------------
// UPDATE WINDOWS IMAGE METADATA
// --------------------------------------------------

async function updateImageMetadata(imagePath, prompt) {

    const title = String(prompt.title || 'Untitled');

    const description = String(
        prompt.description || ''
    );

    // Store complete JSON prompt in Comments.
    const comment = JSON.stringify(prompt, null, 2);

    const keywords = [
        title,
        'AI Generated',
        'Gentube'
    ].join(';');

    console.log('[METADATA] Updating:', imagePath);

    await execFileAsync(EXIFTOOL, [

        '-overwrite_original',

        // Standard metadata
        `-Title=${title}`,
        `-Description=${description}`,
        `-Subject=${description}`,

        // Windows Explorer metadata
        `-XPTitle=${title}`,
        `-XPSubject=${description}`,
        `-XPComment=${comment}`,
        `-XPKeywords=${keywords}`,

        // Additional metadata
        '-Artist=AI Generated',
        '-Copyright=AI Generated',

        imagePath

    ], {
        windowsHide: true,
        maxBuffer: 10 * 1024 * 1024
    });

    console.log('[METADATA] Successfully updated');

    // Verify metadata.
    const verify = await execFileAsync(EXIFTOOL, [

        '-s',
        '-Title',
        '-Description',
        '-XPTitle',
        '-XPSubject',
        '-XPComment',
        '-XPKeywords',

        imagePath

    ], {
        windowsHide: true,
        maxBuffer: 10 * 1024 * 1024
    });

    console.log('[METADATA VERIFIED]');
    console.log(verify.stdout);

}


// --------------------------------------------------
// SAVE BASE64 IMAGE
// --------------------------------------------------

async function saveDataImage(src, prompt) {

    const match = src.match(
        /^data:(image\/[\w.+-]+);base64,(.*)$/
    );

    if (!match) {

        console.log('[DATA] Invalid image data URI');

        return false;
    }

    const mime = match[1];

    let ext = mime.split('/')[1].split('+')[0];

    if (ext === 'jpeg') {
        ext = 'jpg';
    }

    const title = safeFilename(prompt.title);

    const filename = `${title}.${ext}`;

    const imagePath = path.join(
        downloadDir,
        filename
    );

    const buffer = Buffer.from(match[2], 'base64');

    fs.writeFileSync(imagePath, buffer);

    console.log('[DATA] Image saved:', imagePath);

    // Update Windows-compatible metadata.
    await updateImageMetadata(imagePath, prompt);

    return true;
}


// --------------------------------------------------
// MAIN
// --------------------------------------------------

(async () => {
    const browser = await getBrowser();

    // Find existing Gentube tab.
    const pages = await browser.pages();

    const page = pages.find(p =>
        p.url().includes('gentube.app')
    ) || pages[pages.length - 1];

    if (!page) {
        throw new Error('No Chrome tab available');
    }

    page.setDefaultTimeout(TIMEOUT);
    page.setDefaultNavigationTimeout(TIMEOUT);

    // Create output directory.
    if (!fs.existsSync(downloadDir)) {

        fs.mkdirSync(downloadDir, {
            recursive: true
        });
    }

    // Navigate.
    console.log('[NAVIGATION] Opening Gentube...');

    const navigated = await safeRun(
        'Open Gentube',
        async () => {

            await page.goto(URL, {
                waitUntil: 'domcontentloaded',
                timeout: TIMEOUT
            });

            return true;
        }
    );

    if (!navigated) {

        console.error('[ERROR] Navigation failed.');

        console.log('Browser left open for inspection.');

        return;
    }

    console.log('[NAVIGATION] URL:', page.url());

    // Wait for user.
    await waitForKeypress();

    console.log('[START] Total prompts:', matrix.length);

    // --------------------------------------------------
    // MAIN LOOP
    // --------------------------------------------------

    for (let i = 0; i < matrix.length; i++) {

        console.log(
            `\nProcessing prompt ${i + 1}/${matrix.length}`
        );

        const success = await safeRun(
            `Prompt ${i + 1}`,
            async () => {

                const textareaSelector = 'textarea';

                await page.waitForSelector(
                    textareaSelector,
                    {
                        visible: true,
                        timeout: TIMEOUT
                    }
                );

                const prompt = matrix[i];

                const text = JSON.stringify(prompt);

                console.log('[PROMPT]', text);

                // Fill textarea.
                await page.locator(
                    textareaSelector
                ).fill(text);

                await page.keyboard.press('Enter');

                // Wait for Create button.
                await page.waitForSelector(
                    'button[aria-label="Create"]',
                    {
                        visible: true,
                        timeout: TIMEOUT
                    }
                );

                await page.click(
                    'button[aria-label="Create"]'
                );

                console.log('[CREATE] Button clicked');

                // Wait for generation.
                await sleep(10000);

                // Capture data URI images.
                const dataImages = await page.evaluate(() => {

                    return Array.from(
                        document.querySelectorAll('img')
                    )
                        .map(img => ({

                            src: img.src,

                            size: img.src.startsWith('data:image')
                                ? img.src.length
                                : 0

                        }))
                        .filter(obj => obj.size > 0);

                });

                if (dataImages.length === 0) {

                    console.log(
                        '[DATA] No data images found for prompt',
                        i + 1
                    );

                } else {

                    // Find largest image.
                    const largest = dataImages.reduce((a, b) =>
                        b.size > a.size ? b : a
                    );

                    await saveDataImage(
                        largest.src,
                        prompt
                    );
                }

                // Clear prompt.
                await page.waitForSelector(
                    'button[aria-label="Clear"]',
                    {
                        visible: true,
                        timeout: 15000
                    }
                );

                await page.click(
                    'button[aria-label="Clear"]'
                );

                return true;
            }
        );

        if (!success) {

            console.error(
                `[SKIPPED] Prompt ${i + 1} failed. Moving to next.`
            );
        }

        await sleep(2000);
    }

    // --------------------------------------------------
    // COMPLETE
    // --------------------------------------------------

    console.log('\n[COMPLETE] All prompts processed.');

    console.log('[BROWSER] Disconnecting Puppeteer...');

    await browser.disconnect();

    console.log('[EXIT] Script finished.');

})().catch(error => {

    console.error('[FATAL]', error);

});
