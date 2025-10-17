#!/usr/bin/env node

/**
 * Build System for Audio Visualizer Generator
 *
 * Usage: node build.js <mp3-file> <title> [output-dir]
 * Example: node build.js mytrack.mp3 "Midnight Dreams" ./builds
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execSync } = require('child_process');

// Parse command line arguments
const args = process.argv.slice(2);
if (args.length < 2) {
    console.error('Usage: node build.js <mp3-file> <title> [output-dir] [flavor] [base-url]');
    console.error('Example: node build.js mytrack.mp3 "Midnight Dreams" ./builds sad');
    console.error('Example with URL: node build.js mytrack.mp3 "Midnight Dreams" ./builds sad https://mysite.com');
    console.error('Flavors: intense, hot, cold, sad, dreamy (or auto for automatic detection)');
    process.exit(1);
}

const mp3File = args[0];
const title = args[1];
const outputDir = args[2] || './builds';
const flavor = args[3] || 'auto';
const baseUrl = args[4] || '';  // Empty string for local testing
const buildId = crypto.randomBytes(4).toString('hex');

// Validate MP3 file exists
if (!fs.existsSync(mp3File)) {
    console.error(`Error: MP3 file not found: ${mp3File}`);
    process.exit(1);
}

// Title treatment variations - each build gets a random one
const titleTreatments = [
    {
        name: 'letter-by-letter',
        description: 'Letters appear one at a time',
        generateHTML: (title) => {
            return title.toLowerCase().split('').map(char =>
                char === ' ' ? '<span class="space"> </span>' : `<span>${char}</span>`
            ).join('');
        },
        css: `
            display: flex;
            gap: clamp(15px, 3vw, 40px);
            letter-spacing: 0;
        `,
        animation: 'letterByLetter'
    },
    {
        name: 'word-flip',
        description: 'Words flip in/out vertically',
        generateHTML: (title) => {
            return title.toLowerCase().split(' ').map(word =>
                `<span class="word">${word}</span>`
            ).join(' ');
        },
        css: `
            display: flex;
            gap: clamp(20px, 4vw, 60px);
            letter-spacing: clamp(5px, 1vw, 15px);
        `,
        animation: 'wordFlip'
    },
    {
        name: 'glitch-reveal',
        description: 'Glitchy digital reveal effect',
        generateHTML: (title) => {
            return `<span class="glitch" data-text="${title.toLowerCase()}">${title.toLowerCase()}</span>`;
        },
        css: `
            letter-spacing: clamp(10px, 2vw, 30px);
            position: relative;
        `,
        animation: 'glitch'
    },
    {
        name: 'wave-cascade',
        description: 'Letters cascade in like a wave',
        generateHTML: (title) => {
            return title.toLowerCase().split('').map((char, i) =>
                char === ' ' ? '<span class="space"> </span>' :
                `<span style="animation-delay: ${i * 0.1}s">${char}</span>`
            ).join('');
        },
        css: `
            display: flex;
            gap: clamp(12px, 2.5vw, 35px);
        `,
        animation: 'waveCascade'
    },
    {
        name: 'typewriter',
        description: 'Appears character by character like typing',
        generateHTML: (title) => {
            return `<span class="typewriter">${title.toLowerCase()}</span>`;
        },
        css: `
            letter-spacing: clamp(8px, 2vw, 25px);
            overflow: hidden;
            border-right: 2px solid rgba(100, 180, 200, 0.7);
            white-space: nowrap;
        `,
        animation: 'typewriter'
    },
    {
        name: 'split-mirror',
        description: 'Splits from center and mirrors',
        generateHTML: (title) => {
            const mid = Math.floor(title.length / 2);
            const left = title.substring(0, mid).toLowerCase();
            const right = title.substring(mid).toLowerCase();
            return `<span class="left">${left}</span><span class="right">${right}</span>`;
        },
        css: `
            display: flex;
            letter-spacing: clamp(10px, 2vw, 30px);
        `,
        animation: 'splitMirror'
    }
];

// Visual variation parameters - randomized per build
const visualVariations = {
    particleShapes: ['circle', 'square', 'triangle', 'star'],
    connectionStyles: ['straight', 'curved', 'dashed', 'none'],
    trailStyles: ['long', 'short', 'none', 'heavy'],
    backgroundColors: [
        'rgb(10, 15, 25)',      // Deep blue-black
        'rgb(15, 10, 20)',      // Deep purple-black
        'rgb(5, 15, 15)',       // Deep teal-black
        'rgb(20, 10, 10)',      // Deep red-black
        'rgb(10, 20, 15)'       // Deep green-black
    ],
    memoryFlashbackTimes: [
        [0.25, 0.55, 0.82],     // Early, mid, late
        [0.33, 0.66],           // Thirds
        [0.20, 0.40, 0.60, 0.80], // Quarters
        [0.50],                 // Once at middle
        [0.15, 0.45, 0.75]      // Offset thirds
    ]
};

// Select random variations
const selectedTreatment = titleTreatments[Math.floor(Math.random() * titleTreatments.length)];
const selectedBgColor = visualVariations.backgroundColors[Math.floor(Math.random() * visualVariations.backgroundColors.length)];
const selectedFlashbackTimes = visualVariations.memoryFlashbackTimes[Math.floor(Math.random() * visualVariations.memoryFlashbackTimes.length)];
const selectedTrailStyle = visualVariations.trailStyles[Math.floor(Math.random() * visualVariations.trailStyles.length)];

// Trail multipliers based on style
const trailMultipliers = {
    'long': 2.0,
    'short': 0.5,
    'none': 0.001,
    'heavy': 3.0
};
const trailLife = trailMultipliers[selectedTrailStyle];

console.log(`\n🎨 Generating visualizer build: ${buildId}`);
console.log(`📁 Output directory: ${outputDir}`);
console.log(`🎵 MP3 file: ${mp3File}`);
console.log(`📝 Title: "${title}"`);
console.log(`✨ Title treatment: ${selectedTreatment.name} - ${selectedTreatment.description}`);
console.log(`🎨 Background color: ${selectedBgColor}`);
console.log(`⏱️  Memory flashbacks: ${selectedFlashbackTimes.length} times at ${selectedFlashbackTimes.map(t => Math.round(t*100) + '%').join(', ')}`);
console.log(`🌟 Trail style: ${selectedTrailStyle}`);
console.log(`🎭 Flavor: ${flavor === 'auto' ? 'auto-detect' : flavor}`);

// Read template
const templatePath = path.join(__dirname, 'index.html');
let template = fs.readFileSync(templatePath, 'utf8');

// Generate build-specific modifications
const modifications = {
    mp3File: path.basename(mp3File),
    title: title,
    titleHTML: selectedTreatment.generateHTML(title),
    titleCSS: selectedTreatment.css,
    titleAnimation: selectedTreatment.animation,
    bgColor: selectedBgColor,
    flashbackTimes: selectedFlashbackTimes,
    trailLife: trailLife,
    buildId: buildId
};

// Apply replacements
template = template.replace(/src="sunday\.mp3"/, `src="${modifications.mp3File}"`);
template = template.replace(/<title>.*?<\/title>/, `<title>${modifications.title} - Audio Visualizer</title>`);

// Replace background color
template = template.replace(/background: rgb\(10, 15, 25\);/, `background: ${modifications.bgColor};`);
template = template.replace(/rgba\(10, 15, 25,/g, `rgba(${modifications.bgColor.match(/\d+/g).join(', ')},`);

// Replace trail life
template = template.replace(/life: 2\.0,  \/\/ 2x longer life/, `life: ${modifications.trailLife},  // ${selectedTrailStyle} trails`);

// Replace title HTML structure
const titleRegex = /<div id="sundayText">[\s\S]*?<\/div>/;
const newTitleHTML = `<div id="sundayText" data-treatment="${selectedTreatment.name}">
        ${modifications.titleHTML}
    </div>`;
template = template.replace(titleRegex, newTitleHTML);

// Add custom title CSS
const titleCSSRegex = /#sundayText \{[\s\S]*?\}/;
const newTitleCSS = `#sundayText {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: clamp(40px, 10vw, 120px);
            font-weight: 100;
            text-transform: lowercase;
            z-index: 1500;
            pointer-events: none;
            font-family: 'Courier New', monospace;
            white-space: nowrap;
            ${modifications.titleCSS}
            opacity: 1;
            transition: opacity 2s ease-out;
        }`;
template = template.replace(titleCSSRegex, newTitleCSS);

// Replace flashback times
const flashbackTimesCode = selectedFlashbackTimes.map((time, i) =>
    `{ time: ${time.toFixed(2)} + Math.random() * 0.04, id: ${i + 1} }`
).join(',\n                ');
template = template.replace(
    /const triggers = \[[\s\S]*?\];/,
    `const triggers = [\n                ${flashbackTimesCode}\n            ];`
);

// Construct URLs for social media
const buildDirName = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${buildId}`;
const pageUrl = baseUrl ? `${baseUrl}/${buildDirName}/` : '';
const imageUrl = baseUrl ? `${baseUrl}/${buildDirName}/preview.jpg` : 'preview.jpg';
const audioUrl = baseUrl ? `${baseUrl}/${buildDirName}/${modifications.mp3File}` : modifications.mp3File;

// Update meta tags for social media
template = template.replace(/<meta name="title" content=".*?">/, `<meta name="title" content="${modifications.title}">`);
template = template.replace(/<meta name="description" content=".*?">/, `<meta name="description" content="Interactive audio visualizer with adaptive music analysis. Click to play and experience ${modifications.title}.">`);
template = template.replace(/<meta property="og:url" content=".*?">/, `<meta property="og:url" content="${pageUrl}">`);
template = template.replace(/<meta property="og:title" content=".*?">/, `<meta property="og:title" content="${modifications.title}">`);
template = template.replace(/<meta property="og:description" content=".*?">/, `<meta property="og:description" content="Interactive audio visualizer with adaptive music analysis. Click to play and experience ${modifications.title}.">`);
template = template.replace(/<meta property="og:image" content=".*?">/, `<meta property="og:image" content="${imageUrl}">`);
template = template.replace(/<meta property="og:audio" content=".*?">/, `<meta property="og:audio" content="${audioUrl}">`);
template = template.replace(/<meta property="twitter:url" content=".*?">/, `<meta property="twitter:url" content="${pageUrl}">`);
template = template.replace(/<meta property="twitter:title" content=".*?">/, `<meta property="twitter:title" content="${modifications.title}">`);
template = template.replace(/<meta property="twitter:description" content=".*?">/, `<meta property="twitter:description" content="Interactive audio visualizer with adaptive music analysis. Click to play and experience ${modifications.title}.">`);
template = template.replace(/<meta property="twitter:image" content=".*?">/, `<meta property="twitter:image" content="${imageUrl}">`);
template = template.replace(/<meta property="twitter:player" content=".*?">/, `<meta property="twitter:player" content="${pageUrl}">`);

// Add build ID comment at top
template = template.replace(
    '<!DOCTYPE html>',
    `<!DOCTYPE html>\n<!-- Generated by Audio Visualizer Build System -->\n<!-- Build ID: ${buildId} -->\n<!-- Title: ${title} -->\n<!-- Treatment: ${selectedTreatment.name} -->\n<!-- Generated: ${new Date().toISOString()} -->`
);

// Create output directory
const buildDir = path.join(outputDir, `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${buildId}`);
fs.mkdirSync(buildDir, { recursive: true });

// Write generated HTML
const outputHTML = path.join(buildDir, 'index.html');
fs.writeFileSync(outputHTML, template, 'utf8');

// Copy MP3 file
const outputMP3 = path.join(buildDir, path.basename(mp3File));
fs.copyFileSync(mp3File, outputMP3);

// Generate preview image (requires canvas package)
console.log('📸 Generating preview image...');
try {
    const previewPath = path.join(buildDir, 'preview.jpg');
    const generatePreviewScript = path.join(__dirname, 'generate-preview.js');

    execSync(`node "${generatePreviewScript}" "${title}" "${outputMP3}" "${previewPath}" "${selectedBgColor}" "${flavor}"`, {
        stdio: 'inherit'
    });
} catch (error) {
    console.log('⚠️  Preview generation skipped (install canvas package: npm install canvas)');
    console.log('   Social media embeds will work but without custom preview image');
}

// Create README for this build
const readme = `# ${title} - Audio Visualizer

Generated: ${new Date().toISOString()}
Build ID: ${buildId}

## Configuration

- **MP3 File**: ${path.basename(mp3File)}
- **Title**: "${title}"
- **Title Treatment**: ${selectedTreatment.name} - ${selectedTreatment.description}
- **Background Color**: ${selectedBgColor}
- **Trail Style**: ${selectedTrailStyle}
- **Memory Flashbacks**: ${selectedFlashbackTimes.length} times at ${selectedFlashbackTimes.map(t => Math.round(t*100) + '%').join(', ')}

## How to Run

1. Start a local web server:
   \`\`\`bash
   python3 -m http.server 8000
   \`\`\`

2. Open in browser:
   \`\`\`
   http://localhost:8000
   \`\`\`

3. Click anywhere to start the visualization

## Features

- Adaptive music analysis (learns from first 30 seconds)
- Tempo detection and BPM synchronization
- Spectral analysis for color palette adaptation
- Onset detection for particle bursts
- Dynamic range adaptation
- Co-authorship through mouse interaction
- Auto-pilot mode (activates after 15 seconds of inactivity)
- Unique title treatment: ${selectedTreatment.name}

---
Generated by Audio Visualizer Build System
`;

fs.writeFileSync(path.join(buildDir, 'README.md'), readme, 'utf8');

console.log(`\n✅ Build complete!`);
console.log(`📂 Output: ${buildDir}`);
console.log(`\nFiles created:`);
console.log(`  - index.html (with social media meta tags)`);
console.log(`  - ${path.basename(mp3File)}`);
console.log(`  - preview.jpg (social media preview image)`);
console.log(`  - README.md`);
console.log(`\n🚀 To run:`);
console.log(`   cd ${buildDir}`);
console.log(`   python3 -m http.server 8000`);
console.log(`   Open: http://localhost:8000`);
console.log(`\n📱 Social media ready:`);
if (baseUrl) {
    console.log(`   ✓ URLs configured for: ${baseUrl}`);
    console.log(`   ✓ Page URL: ${pageUrl}`);
    console.log(`   ✓ Preview image: ${imageUrl}`);
    console.log(`   Share your URL on Twitter, Facebook, etc.`);
} else {
    console.log(`   ⚠️  No base URL provided - social media previews won't work`);
    console.log(`   To fix: Rebuild with your deployed URL`);
    console.log(`   Example: node build.js "${mp3File}" "${title}" ./builds ${flavor} https://yoursite.com`);
}
console.log();
