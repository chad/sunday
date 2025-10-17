#!/usr/bin/env node

/**
 * Generate social media preview image for audio visualizer
 * Analyzes audio file to create unique visuals based on the music
 *
 * Usage: node generate-preview.js <title> <audio-path> <output-path> <bg-color>
 * Example: node generate-preview.js "Sunday" sunday.mp3 preview.jpg "rgb(10, 15, 25)"
 */

const fs = require('fs');
const { createCanvas } = require('canvas');

// Dynamic import for music-metadata (ESM-only package)
let parseFile;
async function loadMusicMetadata() {
    const mm = await import('music-metadata');
    parseFile = mm.parseFile;
}

// Parse arguments
const args = process.argv.slice(2);
if (args.length < 4) {
    console.error('Usage: node generate-preview.js <title> <audio-path> <output-path> <bg-color>');
    console.error('Example: node generate-preview.js "Sunday" sunday.mp3 preview.jpg "rgb(10, 15, 25)"');
    process.exit(1);
}

const title = args[0];
const audioPath = args[1];
const outputPath = args[2];
const bgColor = args[3];

// Canvas dimensions (1200x630 is optimal for Open Graph)
const width = 1200;
const height = 630;

async function generatePreview() {
    // Load music-metadata library
    await loadMusicMetadata();

    // Analyze audio file
    console.log(`🎵 Analyzing audio: ${audioPath}`);
    const metadata = await parseFile(audioPath);

    // Extract audio characteristics (with fallback defaults)
    const duration = metadata.format.duration || 180; // seconds
    const bitrate = metadata.format.bitrate || 128000;
    const sampleRate = metadata.format.sampleRate || 44100;

    // Create a "fingerprint" from the file data for consistent randomization
    const audioBuffer = fs.readFileSync(audioPath);
    let seed = 0;
    for (let i = 0; i < Math.min(audioBuffer.length, 10000); i += 100) {
        seed += audioBuffer[i];
    }

    // Seeded random function
    let randomSeed = seed;
    function seededRandom() {
        randomSeed = (randomSeed * 9301 + 49297) % 233280;
        return randomSeed / 233280;
    }

    // Derive visual parameters from audio
    // Longer tracks = more particles
    const particleCount = Math.floor(50 + (Math.min(duration, 300) / 300) * 100);

    // Higher bitrate = more saturated colors
    const saturation = Math.floor(40 + (Math.min(bitrate, 320000) / 320000) * 40);

    // Use seed to determine color palette shift
    const hueShift = (seed % 60) - 30; // -30 to +30 shift
    const baseHue = 200 + hueShift; // Blues and greens, shifted per track

    // Connection distance varies by track
    const connectionDistance = 100 + (seededRandom() * 100);

    // Particle size variation
    const sizeMultiplier = 0.8 + (seededRandom() * 0.6);

    console.log(`   Duration: ${duration.toFixed(1)}s → ${particleCount} particles`);
    console.log(`   Bitrate: ${(bitrate/1000).toFixed(0)}kbps → ${saturation}% saturation`);
    console.log(`   Color shift: ${hueShift > 0 ? '+' : ''}${hueShift}°`);
    console.log(`   Connection distance: ${connectionDistance.toFixed(0)}px`);

    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Parse RGB color
    const rgbMatch = bgColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    const [_, r, g, b] = rgbMatch.map(Number);

    // Fill background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, width, height);

    // Add subtle gradient overlay
    const gradient = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, width * 0.7);
    gradient.addColorStop(0, `rgba(${r + 20}, ${g + 20}, ${b + 20}, 0.3)`);
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Generate particle field based on audio analysis
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: seededRandom() * width,
            y: seededRandom() * height,
            size: (2 + seededRandom() * 6) * sizeMultiplier,
            hue: baseHue + (seededRandom() * 60) - 30, // Variation around base hue
            alpha: 0.3 + seededRandom() * 0.5
        });
    }

    // Draw particles with glow
    particles.forEach(p => {
        // Glow
        const glowGradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4);
        glowGradient.addColorStop(0, `hsla(${p.hue}, ${saturation}%, 60%, ${p.alpha * 0.8})`);
        glowGradient.addColorStop(1, `hsla(${p.hue}, ${saturation}%, 60%, 0)`);
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 4, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.fillStyle = `hsla(${p.hue}, ${saturation + 10}%, 70%, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    // Draw connections between nearby particles
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < connectionDistance) {
                const opacity = (1 - dist / connectionDistance) * 0.15;
                ctx.strokeStyle = `hsla(${baseHue}, ${saturation}%, 60%, ${opacity})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }

    // Draw title
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '100 80px "Courier New", monospace';

    // Title shadow/glow
    ctx.shadowColor = `hsla(${baseHue}, ${saturation}%, 60%, 0.5)`;
    ctx.shadowBlur = 30;
    ctx.fillStyle = `hsla(${baseHue}, ${saturation}%, 70%, 0.9)`;
    ctx.fillText(title.toLowerCase(), width / 2, height / 2 - 80);

    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Draw play button
    const playButtonY = height / 2 + 60;
    const playSize = 50;

    // Play button circle background
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.arc(width / 2, playButtonY, playSize, 0, Math.PI * 2);
    ctx.fill();

    // Play button border
    ctx.strokeStyle = `hsla(${baseHue}, ${saturation}%, 70%, 0.6)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(width / 2, playButtonY, playSize, 0, Math.PI * 2);
    ctx.stroke();

    // Play icon (triangle)
    const playIconSize = 18;
    const playIconX = width / 2 + 3; // Offset slightly right for visual centering

    ctx.fillStyle = `hsla(${baseHue}, ${saturation}%, 70%, 0.9)`;
    ctx.beginPath();
    ctx.moveTo(playIconX - playIconSize/2, playButtonY - playIconSize/2);
    ctx.lineTo(playIconX - playIconSize/2, playButtonY + playIconSize/2);
    ctx.lineTo(playIconX + playIconSize/2, playButtonY);
    ctx.closePath();
    ctx.fill();

    // Save to file
    const buffer = canvas.toBuffer('image/jpeg', { quality: 0.95 });
    fs.writeFileSync(outputPath, buffer);

    console.log(`✅ Preview image generated: ${outputPath}`);
    console.log(`   Dimensions: ${width}x${height}`);
    console.log(`   Title: "${title}"`);
}

generatePreview().catch(err => {
    console.error('❌ Error generating preview:', err);
    process.exit(1);
});
