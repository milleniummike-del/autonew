// steps 
// launch kaggle
// update GRADIO_URL with link
// use youtubeweek1.json for prompts

const GRADIO_URL = "https://44d29bbaf25c458a87.gradio.live/";
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const path = require('path');
const fs = require('fs');

const { getBrowser, safeRun, TIMEOUT } = require('./browser');
const { downloadDir, filepath, waitForKeypress, waitTime, blocks, projectFile } = require('./environment');
const matrix = require('./' + projectFile);

puppeteer.use(StealthPlugin());

(async () => {
    const browser = await getBrowser();
    const page = (await browser.pages())[0];

    for (day = 0; day < 7; day++) {
        try {
            const FILENAME = "videofile"+day+".mp4";
            const TITLE = matrix[day].title;
            const PROMPT = matrix[day].description;
            console.log(day);
            await page.goto(GRADIO_URL, {
                waitUntil: 'networkidle2',
                timeout: 60000
            });

            await page.click('input[aria-label="📐 Resolution"]');
            await page.waitForSelector('li[data-testid="dropdown-option"]', {
                visible: true
            });
            const firstOption = await page.$('li[data-testid="dropdown-option"]');
            await firstOption.click();
            console.log('✅ Selected first resolution (360p)');

            await page.click('input[aria-label="⏱️ Duration"]');
            await page.waitForSelector('li[data-testid="dropdown-option"]', {
                visible: true
            });
            const firstOption1 = await page.$('li[data-testid="dropdown-option"]');
            //await firstOption1.click();

            await page.click('li[data-testid="dropdown-option"][data-index="6"]');

            console.log('✅ Selected first option seconds');

            await page.locator('textarea[data-testid="textbox"]').fill(PROMPT);
            console.log("entered " + PROMPT);
            await page.waitForSelector('#component-78', { visible: true });
            await page.click('#component-78');
            console.log("Clicked Generate video");

            while (true) {
                const status = await page.$eval('#component-83 textarea', el => el.value);

                console.log('Status:', status);

                if (status.toLowerCase().includes('/kaggle/working/outputs')) {
                    console.log('✅ Video generation complete!');
                    const url = GRADIO_URL + 'aiq_video';
                    const output = downloadDir + '\\'+FILENAME;
                    console.log(url);

                    const response = await fetch(url);

                    if (!response.ok) {
                        throw new Error(`Download failed: ${response.status}`);
                    }

                    const buffer = Buffer.from(await response.arrayBuffer());

                    require('fs').writeFileSync(output, buffer);

                    console.log('✅ Downloaded:', output);
                    break;
                }

                await new Promise(resolve => setTimeout(resolve, 2000));
            }

        } catch (e) {
            console.error("🔥 Error:", e);
        } finally {
            console.log("ended...")
        }
    }
})();