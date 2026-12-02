
const puppeteer = require("puppeteer-extra");
const StealthPlugin = require("puppeteer-extra-plugin-stealth");
const { getBrowser } = require("./browser");

const fs = require("fs");
const path = require("path");

puppeteer.use(StealthPlugin());

// --------------------------------------------------
// CONFIGURATION
// --------------------------------------------------

const VIDEO_URL =
    process.argv[2] ||
    "https://www.youtube.com/watch?v=pajfwfGsHRg";

const OUTPUT_DIR = path.join(__dirname, "subtitles");

const PLAYBACK_SPEED = 2;

const POLL_INTERVAL = 100;

const MAX_EXTRA_WAIT = 90000;

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function getVideoId(url) {
    const match = url.match(
        /(?:v=|youtu\.be\/|shorts\/)([a-zA-Z0-9_-]{11})/
    );

    return match ? match[1] : null;
}

function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return (
        String(hours).padStart(2, "0") + ":" +
        String(minutes).padStart(2, "0") + ":" +
        secs.toFixed(3).padStart(6, "0").replace(".", ",")
    );
}

function saveSubtitles(videoId, title, language, subtitles) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });

    const json = {
        videoId,
        title,
        language,
        extractionMethod: "YouTube rendered player captions",
        subtitleCount: subtitles.length,
        subtitles
    };

    fs.writeFileSync(
        path.join(OUTPUT_DIR, `${videoId}.json`),
        JSON.stringify(json, null, 2),
        "utf8"
    );

    fs.writeFileSync(
        path.join(OUTPUT_DIR, `${videoId}.txt`),
        subtitles.map(s => s.text).join("\n"),
        "utf8"
    );

    const srt = subtitles.map((s, index) => {
        return (
            `${index + 1}\n` +
            `${formatTime(s.start)} --> ${formatTime(s.start + s.duration)}\n` +
            `${s.text}\n`
        );
    }).join("\n");

    fs.writeFileSync(
        path.join(OUTPUT_DIR, `${videoId}.srt`),
        srt,
        "utf8"
    );

    console.log("\n----------------------------------");
    console.log("SUBTITLE FILES SAVED");
    console.log("----------------------------------");

    console.log(path.join(OUTPUT_DIR, `${videoId}.json`));
    console.log(path.join(OUTPUT_DIR, `${videoId}.txt`));
    console.log(path.join(OUTPUT_DIR, `${videoId}.srt`));
}

// --------------------------------------------------
// EXTRACT SUBTITLES FROM PLAYER
// --------------------------------------------------

async function extractSubtitles(url) {
    const videoId = getVideoId(url);

    if (!videoId) {
        throw new Error("Invalid YouTube URL");
    }

    let browser;
    let page;

    try {
        fs.mkdirSync(OUTPUT_DIR, { recursive: true });

        console.log("Connecting to Chrome...");

        browser = await getBrowser();

        page = await browser.newPage();

        page.setDefaultNavigationTimeout(120000);
        page.setDefaultTimeout(60000);

        // ------------------------------------------
        // OPEN VIDEO
        // ------------------------------------------

        console.log("Opening:", url);

        await page.goto(url, {
            waitUntil: "domcontentloaded",
            timeout: 120000
        });

        await page.waitForSelector("#movie_player video", {
            timeout: 60000
        });

        await new Promise(resolve => setTimeout(resolve, 4000));

        // ------------------------------------------
        // GET PLAYER AND CAPTION TRACKS
        // ------------------------------------------

        const videoInfo = await page.evaluate(() => {
            const player = document.querySelector("#movie_player");

            const response =
                player?.getPlayerResponse?.() ||
                window.ytInitialPlayerResponse;

            if (!response) {
                return { error: "Player response unavailable" };
            }

            const tracks =
                response.captions
                    ?.playerCaptionsTracklistRenderer
                    ?.captionTracks || [];

            return {
                title: response.videoDetails?.title || document.title,
                duration: Number(response.videoDetails?.lengthSeconds || 0),
                tracks: tracks.map(t => ({
                    languageCode: t.languageCode,
                    languageName: t.name?.simpleText || "",
                    kind: t.kind || "",
                    vssId: t.vssId || "",
                    baseUrl: t.baseUrl
                }))
            };
        });

        if (videoInfo.error) {
            throw new Error(videoInfo.error);
        }

        console.log("\nVideo:", videoInfo.title);
        console.log("Duration:", videoInfo.duration, "seconds");
        console.log("Caption tracks:", videoInfo.tracks.length);

        if (!videoInfo.tracks.length) {
            throw new Error(
                "YouTube does not expose any caption tracks for this video."
            );
        }

        // Select English if available, otherwise first available track.
        const track =
            videoInfo.tracks.find(t => t.languageCode === "en") ||
            videoInfo.tracks.find(t => t.languageCode?.startsWith("en-")) ||
            videoInfo.tracks[0];

        console.log("\nSelected language:", track.languageCode);
        console.log("Track name:", track.languageName);
        console.log("Track type:", track.kind || "manual");

        // ------------------------------------------
        // ENABLE CAPTIONS
        // ------------------------------------------

        console.log("\nEnabling YouTube captions...");

        const captionSetup = await page.evaluate(
            ({ languageCode, vssId, kind, playbackSpeed }) => {
                const player = document.querySelector("#movie_player");
                const video = document.querySelector("video");

                if (!player || !video) {
                    return { error: "Player or video element missing" };
                }

                // Try selecting the exact caption track.
                try {
                    player.setOption("captions", "track", {
                        languageCode,
                        vssId,
                        kind
                    });
                } catch (error) {
                    console.log("Track selection:", error.message);
                }

                // Enable captions using the player CC button.
                const ccButton = player.querySelector(
                    ".ytp-subtitles-button"
                );

                if (ccButton) {
                    const pressed =
                        ccButton.getAttribute("aria-pressed");

                    if (pressed !== "true") {
                        ccButton.click();
                    }
                }

                // Mute and reset playback.
                video.muted = true;
                video.volume = 0;
                video.currentTime = 0;

                // Set playback speed.
                try {
                    player.setPlaybackRate(playbackSpeed);
                } catch (_) {
                    video.playbackRate = playbackSpeed;
                }

                return {
                    ccButtonFound: !!ccButton,
                    ccPressed: ccButton?.getAttribute("aria-pressed"),
                    playbackRate: video.playbackRate,
                    duration: video.duration
                };

            },
            {
                languageCode: track.languageCode,
                vssId: track.vssId,
                kind: track.kind,
                playbackSpeed: PLAYBACK_SPEED
            }
        );

        console.log("Caption setup:", captionSetup);

        if (captionSetup.error) {
            throw new Error(captionSetup.error);
        }

        await new Promise(resolve => setTimeout(resolve, 2000));

        // ------------------------------------------
        // START VIDEO
        // ------------------------------------------

        console.log("\nStarting playback...");

        await page.evaluate(async () => {
            const video = document.querySelector("video");

            video.muted = true;

            await video.play();
        });

        // ------------------------------------------
        // CAPTURE RENDERED CAPTIONS
        // ------------------------------------------

        console.log("\nCapturing captions from video player...");
        console.log("Playback speed:", PLAYBACK_SPEED);

        const captureResult = await page.evaluate(
            async ({ pollInterval, maxExtraWait }) => {

                const video = document.querySelector("video");

                const player = document.querySelector("#movie_player");

                const subtitles = [];

                let lastText = "";
                let lastProgress = Date.now();

                const startedAt = Date.now();

                const maxDuration =
                    (video.duration * 1000 / video.playbackRate) +
                    maxExtraWait;

                function getCaptionText() {
                    const segments = player.querySelectorAll(
                        ".ytp-caption-segment"
                    );

                    return Array.from(segments)
                        .map(el => el.textContent.trim())
                        .filter(Boolean)
                        .join(" ")
                        .replace(/\s+/g, " ")
                        .trim();
                }

                while (true) {
                    const currentTime = video.currentTime;

                    const caption = getCaptionText();

                    if (caption && caption !== lastText) {

                        // Avoid duplicate consecutive caption entries.
                        subtitles.push({
                            start: currentTime,
                            duration: 0,
                            text: caption
                        });

                        lastText = caption;

                        lastProgress = Date.now();

                        console.log(
                            "CAPTION",
                            currentTime.toFixed(2),
                            caption
                        );

                    } else if (!caption) {
                        lastText = "";
                    }

                    // Video finished.
                    if (video.ended) {
                        break;
                    }

                    // Handle paused playback.
                    if (video.paused && !video.ended) {
                        await video.play().catch(() => {});
                    }

                    // Safety timeout.
                    if (Date.now() - startedAt > maxDuration) {
                        break;
                    }

                    // Detect playback failure.
                    if (
                        Date.now() - lastProgress > 30000 &&
                        currentTime < video.duration - 1
                    ) {
                        if (video.readyState < 2) {
                            await new Promise(resolve =>
                                setTimeout(resolve, pollInterval)
                            );

                            continue;
                        }

                        // Allow a little time for captions to appear.
                        if (Date.now() - startedAt > 45000) {
                            break;
                        }
                    }

                    await new Promise(resolve =>
                        setTimeout(resolve, pollInterval)
                    );
                }

                // Calculate durations from the next caption timestamp.
                for (let i = 0; i < subtitles.length; i++) {
                    const current = subtitles[i];
                    const next = subtitles[i + 1];

                    if (next) {
                        current.duration = Math.max(
                            0.1,
                            next.start - current.start
                        );
                    } else {
                        current.duration = 2;
                    }
                }

                return {
                    subtitles,
                    videoDuration: video.duration,
                    currentTime: video.currentTime,
                    ended: video.ended
                };

            },
            {
                pollInterval: POLL_INTERVAL,
                maxExtraWait: MAX_EXTRA_WAIT
            }
        );

        // ------------------------------------------
        // RESULTS
        // ------------------------------------------

        const subtitles = captureResult.subtitles;

        console.log("\n----------------------------------");
        console.log("CAPTURE COMPLETE");
        console.log("----------------------------------");

        console.log("Video duration:", captureResult.videoDuration);
        console.log("Playback reached:", captureResult.currentTime);
        console.log("Video ended:", captureResult.ended);
        console.log("Captured captions:", subtitles.length);

        if (!subtitles.length) {
            throw new Error(
                "No rendered captions were detected. " +
                "Check whether CC is enabled and captions are visible " +
                "in the YouTube player."
            );
        }

        saveSubtitles(
            videoId,
            videoInfo.title,
            track.languageCode,
            subtitles
        );

        console.log("\nEXTRACTION SUCCESSFUL");

        return subtitles;

    } finally {
        // Close the tab only.
        // Keep your shared Chrome browser running.

        if (page && !page.isClosed()) {
            await page.close().catch(() => {});
        }
    }
}

// --------------------------------------------------
// RUN
// --------------------------------------------------

extractSubtitles(VIDEO_URL).catch(error => {
    console.error("\nEXTRACTION FAILED:");
    console.error(error.stack || error.message);
    process.exitCode = 1;
});
