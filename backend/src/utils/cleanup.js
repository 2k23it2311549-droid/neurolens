const fs = require('fs');
const path = require('path');

/**
 * Purges files in the specified directory that are older than the given age.
 * 
 * @param {string} dirPath - Path to the directory to clean
 * @param {number} maxAgeHours - Maximum age of files in hours
 */
const cleanupOldFiles = (dirPath, maxAgeHours = 24) => {
    if (!fs.existsSync(dirPath)) {
        console.log(`Directory ${dirPath} does not exist, skipping cleanup.`);
        return;
    }

    const now = Date.now();
    const maxAgeMs = maxAgeHours * 60 * 60 * 1000;

    fs.readdir(dirPath, (err, files) => {
        if (err) {
            console.error(`Error reading directory ${dirPath}:`, err.message);
            return;
        }

        files.forEach(file => {
            const filePath = path.join(dirPath, file);
            fs.stat(filePath, (err, stats) => {
                if (err) {
                    console.error(`Error statting file ${filePath}:`, err.message);
                    return;
                }

                if (now - stats.mtimeMs > maxAgeMs) {
                    fs.unlink(filePath, (err) => {
                        if (err) {
                            console.error(`Error deleting file ${filePath}:`, err.message);
                        } else {
                            console.log(`🗑️ Deleted old temporary file: ${file}`);
                        }
                    });
                }
            });
        });
    });
};

module.exports = cleanupOldFiles;
