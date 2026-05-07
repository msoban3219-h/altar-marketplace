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
    // Backgrounds
    { regex: /bg-\[#0B0F19\]/g, replacement: 'bg-black' },
    { regex: /bg-\[#111827\]/g, replacement: 'bg-black' },
    { regex: /bg-\[#1E293B\]/g, replacement: 'bg-[#0a0a0a]' },
    { regex: /bg-\[#fafafa\]/g, replacement: 'bg-black' },
    
    // Grays to White Opacity
    { regex: /text-gray-500/g, replacement: 'text-white/60' },
    { regex: /text-gray-400/g, replacement: 'text-white/70' },
    { regex: /text-gray-300/g, replacement: 'text-white/80' },
    { regex: /text-gray-200/g, replacement: 'text-white' },
    { regex: /text-gray-100/g, replacement: 'text-white' },
    
    // Specific Accents to Green
    { regex: /text-cyan-400/g, replacement: 'text-green-400' },
    { regex: /text-indigo-400/g, replacement: 'text-green-400' },
    { regex: /text-purple-400/g, replacement: 'text-green-400' },
    { regex: /text-yellow-400/g, replacement: 'text-green-400' },
    { regex: /text-red-400/g, replacement: 'text-green-400' },
    
    { regex: /text-cyan-500/g, replacement: 'text-green-500' },
    { regex: /text-indigo-500/g, replacement: 'text-green-500' },
    { regex: /text-purple-500/g, replacement: 'text-green-500' },
    { regex: /text-yellow-500/g, replacement: 'text-green-500' },
    { regex: /text-red-500/g, replacement: 'text-green-500' },
    
    // Background Accents
    { regex: /bg-cyan-400/g, replacement: 'bg-green-400' },
    { regex: /bg-indigo-400/g, replacement: 'bg-green-400' },
    { regex: /bg-purple-400/g, replacement: 'bg-green-400' },
    { regex: /bg-yellow-400/g, replacement: 'bg-green-400' },
    { regex: /bg-red-400/g, replacement: 'bg-green-400' },
    
    { regex: /bg-cyan-500/g, replacement: 'bg-green-500' },
    { regex: /bg-indigo-500/g, replacement: 'bg-green-500' },
    { regex: /bg-purple-500/g, replacement: 'bg-green-500' },
    { regex: /bg-yellow-500/g, replacement: 'bg-green-500' },
    { regex: /bg-red-500/g, replacement: 'bg-green-500' },
    
    // Borders
    { regex: /border-cyan-500/g, replacement: 'border-green-500' },
    { regex: /border-indigo-500/g, replacement: 'border-green-500' },
    { regex: /border-purple-500/g, replacement: 'border-green-500' },
    { regex: /border-yellow-500/g, replacement: 'border-green-500' },
    { regex: /border-red-500/g, replacement: 'border-green-500' },
    
    { regex: /border-cyan-400/g, replacement: 'border-green-400' },
    { regex: /border-indigo-400/g, replacement: 'border-green-400' },
    { regex: /border-purple-400/g, replacement: 'border-green-400' },
    { regex: /border-yellow-400/g, replacement: 'border-green-400' },
    { regex: /border-red-400/g, replacement: 'border-green-400' },
    
    // Shadows
    { regex: /shadow-cyan-500/g, replacement: 'shadow-green-500' },
    { regex: /shadow-indigo-500/g, replacement: 'shadow-green-500' },
    { regex: /shadow-purple-500/g, replacement: 'shadow-green-500' },
    
    // Gradients
    { regex: /from-indigo-500/g, replacement: 'from-green-600' },
    { regex: /from-cyan-500/g, replacement: 'from-green-600' },
    { regex: /from-purple-500/g, replacement: 'from-green-600' },
    { regex: /from-indigo-400/g, replacement: 'from-green-500' },
    
    { regex: /to-cyan-400/g, replacement: 'to-green-400' },
    { regex: /to-cyan-500/g, replacement: 'to-green-400' },
    { regex: /to-indigo-500/g, replacement: 'to-green-400' },
    
    // Specific fixes
    { regex: /bg-clip-text bg-gradient-to-r from-green-500 to-cyan-400/g, replacement: 'bg-clip-text bg-gradient-to-r from-green-500 to-green-400' }
];

walkDir(srcDir, function(filePath) {
    if (filePath.endsWith('.js') || filePath.endsWith('.css')) {
        let content = fs.readFileSync(filePath, 'utf8');
        let modified = content;
        
        for (let rule of colorReplacements) {
            modified = modified.replace(rule.regex, rule.replacement);
        }
        
        // Let's also do a blanket replace for any stray cyan/indigo opacity like bg-indigo-500/20 -> bg-green-500/20
        modified = modified.replace(/cyan-([0-9]+)/g, 'green-$1');
        modified = modified.replace(/indigo-([0-9]+)/g, 'green-$1');
        modified = modified.replace(/purple-([0-9]+)/g, 'green-$1');
        
        if (content !== modified) {
            fs.writeFileSync(filePath, modified);
            console.log(`Updated: ${filePath}`);
        }
    }
});
console.log('Done.');
