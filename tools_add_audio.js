const { execFile } = require('child_process');
const path = require('path');
const { downloadDir, projectFile, filepath, audiopath } = require('./environment');
const scriptPath = path.join(__dirname, 'ps_audio_to_video.ps1');

execFile('powershell.exe', [
    '-NoProfile',
    '-ExecutionPolicy', 'Bypass',
    '-File', scriptPath,
    '-Video', filepath+'video2_orig.mp4',
    '-Audio', audiopath+'DOC.mp3'
], (error, stdout, stderr) => {

    if (stdout) console.log(stdout);
    if (stderr) console.error(stderr);

    if (error) {
        console.error('PowerShell error:', error.message);
        return;
    }

    console.log('Video processing completed.');
});