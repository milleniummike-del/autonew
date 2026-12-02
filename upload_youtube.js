/**
 * YouTube Upload Automation (STABLE + VERSION SAFE)
 */

const channels = [
    'https://studio.youtube.com/channel/UCwUI5e_vV229JZZcTLoIdgg',
    'https://studio.youtube.com/channel/UCotGGoP_MQUh6lgB1smxrfw',
    'https://studio.youtube.com/channel/UC5A2FeUQSnut7JqHRNGGmBA'
];

const channel = channels[2];
const SCHEDULEDAY = 2;
const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const path = require('path');
const fs = require('fs');


const { getBrowser, safeRun, TIMEOUT } = require('./browser');
const { downloadDir, filepath, waitForKeypress, waitTime, blocks, projectFile } = require('./environment');

const directory = require('./directory.js');

const DEBUG = true;
const matrix = require('./' + projectFile);

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// ---------------------------------------------------------
// CLI PARSER
// ---------------------------------------------------------
function getArg(name, fallback = '') {
    const arg = process.argv.find(a => a.startsWith(`--${name}=`));
    if (!arg) return fallback;
    return arg.split('=').slice(1).join('=');
}

// ---------------------------------------------------------
// FILE READER
// ---------------------------------------------------------
function readTextFile(filePath, fallback = '') {
    try {
        if (fs.existsSync(filePath)) {
            return fs.readFileSync(filePath, 'utf8').trim();
        }
    } catch (err) {
        console.warn(`⚠️ Failed to read ${filePath}:`, err.message);
    }
    return fallback;
}

const TITLE_FILE = path.join(__dirname, 'youtube_title.txt');
const DESC_FILE = path.join(__dirname, 'youtube_description.txt');

const CHANNEL = getArg('channel', channel);

puppeteer.use(StealthPlugin());

(async () => {
    const browser = await getBrowser();
    // IMPORTANT: page must be OUTSIDE try/catch
    const page = (await browser.pages())[0];

    for (day = 0; day < 1; day++) {
        try {

            await page.goto(channel, {
                waitUntil: 'networkidle2',
                timeout: 60000
            });

            console.log(matrix[day]);

            const FILE_PATH = getArg('file', filepath + 'video' + day + '.mp4');
            //const TITLE = matrix[day].title;
            //const DESCRIPTION = matrix[day].description;
            const TITLE = `Calm Tiger Moments 🐅 Afro House Chill Mix`
            const DESCRIPTION = `Watch the grace and power of the tiger in these cinematic shots, set to smooth afro chill music. Sit back, relax, and let the rhythm carry you through the jungle.

🐅 Stunning wildlife footage of a tiger in its natural element
🎶 Laid-back afro chill grooves for study, work, relaxation, or just unwinding
🌿 Perfect background visuals for a calm, focused vibe

If you enjoy this video, please like, comment, and subscribe for more wildlife visuals paired with chill music.

📌 Music: [Track name / Artist / link]
📌 Footage: [Source / camera / credits]

💬 What's your favorite big cat? Tell me in the comments!`

            console.log("📂 File:", FILE_PATH);
            console.log("📝 Title:", TITLE);
            console.log("📄 Description:", DESCRIPTION);

            page.on('dialog', async dialog => {
                console.log("⚠️ Dialog:", dialog.message());
                try {
                    //await dialog.dismiss();
                    await dialog.accept();
                } catch (e) {
                    console.log(e);
                }
            });


            await page.waitForSelector("ytcp-icon-button#upload-icon", { timeout: 0 });

            console.log("✅ Upload button found");

            await page.click("ytcp-icon-button#upload-icon");

            const fileInput = await page.waitForSelector("input[type='file']");
            await fileInput.uploadFile(FILE_PATH);

            console.log("📤 Uploading... " + FILE_PATH);

            await page.waitForSelector("ytcp-video-title #textbox", { timeout: 60000 });

            const titleBox = await page.$("ytcp-video-title #textbox");

            await page.evaluate((el, text) => {
                el.focus();
                document.execCommand('selectAll', false, null);
                document.execCommand('delete', false, null);
                document.execCommand('insertText', false, text);
                el.dispatchEvent(new Event("input", { bubbles: true }));
            }, titleBox, TITLE);

            const descBox = await page.$("ytcp-video-description #textbox");

            await page.evaluate((el, text) => {
                el.focus();
                document.execCommand('selectAll', false, null);
                document.execCommand('delete', false, null);
                document.execCommand('insertText', false, text);
                el.dispatchEvent(new Event("input", { bubbles: true }));
            }, descBox, DESCRIPTION);

            console.log("✍️ Title + Description set");

            //await waitForKeypress();
            await waitTime(10000);
            console.log("➡️ Wizard steps...");
            nextBtn = await page.$('ytcp-button#next-button');
            await nextBtn.click();
            await nextBtn.click();
            await nextBtn.click();
            const expandButton = page.locator('#second-container-expand-button');

            await expandButton.wait();
            await expandButton.click();

            await page.waitForSelector('#datepicker-trigger', {
                visible: true,
                timeout: 10000
            });

            await page.click('#datepicker-trigger');
            // Calculate tomorrow's date
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + SCHEDULEDAY + day);

            // Format: Nov 28, 2026
            const dateText = tomorrow.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });

            const selector = 'input.tp-yt-paper-input[autofocus]';

            // Wait for date input
            await page.waitForSelector(selector, {
                visible: true,
                timeout: 10000
            });

            // Click input
            await page.click(selector);

            // Select all existing text
            await page.keyboard.down('Control');
            await page.keyboard.press('A');
            await page.keyboard.up('Control');

            // Delete existing text
            await page.keyboard.press('Backspace');

            // Type tomorrow's date
            await page.type(selector, dateText, {
                delay: 50
            });

            // Confirm
            await page.keyboard.press('Enter');

            console.log('🔥 Date entered:', dateText);

            // Wait for YouTube Studio update
            await new Promise(resolve => setTimeout(resolve, 1000));
            await page.waitForSelector('#done-button', {
                visible: true,
                timeout: 10000
            });

            await page.click('#done-button');
            await page.waitForSelector('button[aria-label="Got it"]', {
                visible: true,
                timeout: 10000
            });

            await page.click('button[aria-label="Got it"]');

        } catch (e) {
            console.error("🔥 Error:", e);
        } finally {
            console.log("ended...")
        }
    }
})();