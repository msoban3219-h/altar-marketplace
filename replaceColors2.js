const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

const colorReplacements = [
    { regex: /\[#0B0F19\]/g, replacement: 'black' },
    { regex: /\[#111827\]/g, replacement: 'black' },
    { regex: /emerald-/g, replacement: 'green-' },
];

walkDir(srcDir, function(filePath) {
    if (filePath.endsWith('.js') || filePath.endsWith('.css')) {
        let content = fs.readFileSync(filePath, 'utf8');
        let modified = content;
        
        for (let rule of colorReplacements) {
            modified = modified.replace(rule.regex, rule.replacement);
        }
        
        if (content !== modified) {
            fs.writeFileSync(filePath, modified);
            console.log(`Updated Phase 2: ${filePath}`);
        }
    }
});
console.log('Phase 2 Done.');
