"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StartSurvival = void 0;
function StartSurvival(message) {
    message.reply({ content: 'starting survival' });
    const fs = require('fs'); // file system
    if (!fs.existsSync(process.env.MCStartRoute)) {
        message.reply('route for mc survival is not found, please change route in env');
        return;
    } // check route
    var exec = require('child_process').exec; // get terminal
    var myShellScript = exec('start.bat', { cwd: process.env.MCStartRoute });
    // on server shutdown.
    myShellScript.on('exit', function () {
        message.reply({ content: 'survival server is offline!' });
        BackupSurvival(message, fs);
    });
}
exports.StartSurvival = StartSurvival;
function BackupSurvival(message, fs) {
    message.reply({ content: 'Creating Backup' });
    if (!fs.existsSync(process.env.MCBackupRoute)) {
        message.reply('route for backup is not found, please change route in env');
        return;
    } // check route
    var currentdate = new Date();
    var datetime = currentdate.getDate() + "-"
        + (currentdate.getMonth() + 1) + "-"
        + currentdate.getFullYear() + " @ "
        + currentdate.getHours() + "-"
        + currentdate.getMinutes() + "-"
        + currentdate.getSeconds();
    const archiver = require('archiver'); // load the zipper
    const output = fs.createWriteStream(process.env.MCBackupRoute + '/' + datetime + '.zip'); // target direct to export zip to with name.
    const archive = archiver('zip'); // select what type of zip je want
    output.on('close', () => {
        message.reply({ content: 'Backup have been made succesfully!' });
    });
    archive.on('error', (err) => {
        console.log(err);
    });
    archive.pipe(output);
    archive.directory(process.env.MCStartRoute, false); // select folder you want to zip
    archive.finalize();
}
