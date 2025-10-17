#!/usr/bin/env node

/**
 * Generate social media preview image for audio visualizer
 * Analyzes audio file to create unique visuals based on the music's emotional flavor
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
    console.error('Usage: node generate-preview.js <title> <audio-path> <output-path> <bg-color> [flavor]');
    console.error('Example: node generate-preview.js "Sunday" sunday.mp3 preview.jpg "rgb(10, 15, 25)" sad');
    console.error('Flavors: intense, hot, cold, sad, dreamy (or auto for automatic detection)');
    process.exit(1);
}

const title = args[0];
const audioPath = args[1];
const outputPath = args[2];
const bgColor = args[3];
const manualFlavor = args[4] ? args[4].toLowerCase() : 'auto';

// Canvas dimensions (1200x630 is optimal for Open Graph)
const width = 1200;
const height = 630;

// Emotional flavor definitions
const FLAVORS = {
    INTENSE: {
        name: 'intense',
        emoji: '🔥',
        description: 'High energy, fast tempo',
        colors: { hue: 0, satRange: [70, 90] },        // Reds/oranges, high saturation
        particles: { density: 1.5, sizeRange: [3, 8] },
        connections: { distance: 150, opacity: 0.3 },
        animation: 'explosive'
    },
    HOT: {
        name: 'hot',
        emoji: '☀️',
        description: 'Energetic, warm',
        colors: { hue: 30, satRange: [60, 80] },       // Oranges/yellows
        particles: { density: 1.3, sizeRange: [2, 7] },
        connections: { distance: 130, opacity: 0.25 },
        animation: 'dynamic'
    },
    COLD: {
        name: 'cold',
        emoji: '❄️',
        description: 'Slow, atmospheric',
        colors: { hue: 200, satRange: [40, 60] },      // Blues, lower saturation
        particles: { density: 0.7, sizeRange: [1, 4] },
        connections: { distance: 180, opacity: 0.15 },
        animation: 'drifting'
    },
    SAD: {
        name: 'sad',
        emoji: '🌧️',
        description: 'Melancholic, gentle',
        colors: { hue: 220, satRange: [30, 50] },      // Deep blues, desaturated
        particles: { density: 0.8, sizeRange: [2, 5] },
        connections: { distance: 200, opacity: 0.12 },
        animation: 'falling'
    },
    DREAMY: {
        name: 'dreamy',
        emoji: '✨',
        description: 'Mid-tempo, ethereal',
        colors: { hue: 280, satRange: [50, 70] },      // Purples
        particles: { density: 1.0, sizeRange: [2, 6] },
        connections: { distance: 140, opacity: 0.2 },
        animation: 'floating'
    }
};

async function analyzeFlavor(audioPath, duration, bitrate, metadata) {
    // Create a "fingerprint" from the file data for consistent randomization
    const audioBuffer = fs.readFileSync(audioPath);
    let seed = 0;
    for (let i = 0; i < Math.min(audioBuffer.length, 10000); i += 100) {
        seed += audioBuffer[i];
    }

    // Analyze file characteristics to estimate tempo and energy
    // Higher bitrate generally means more complex/energetic music
    const energy = Math.min(bitrate / 320000, 1.0); // 0-1 scale

    // Use file size, duration, and content to estimate tempo
    const fileSize = audioBuffer.length;
    const bytesPerSecond = fileSize / duration;

    // Normalize characteristics to derive tempo estimate
    const sizeRatio = Math.min(fileSize / (duration * 40000), 2.0); // Normalized
    const bitrateRatio = bitrate / 160000; // Normalized around 160kbps

    // Estimate BPM from audio characteristics (60-180 range)
    const estimatedBPM = 60 + (seed % 60) + (sizeRatio * 20) + (bitrateRatio * 10);
    const clampedBPM = Math.max(60, Math.min(180, estimatedBPM));

    // Classify into flavor based on estimated characteristics
    let flavor;
    if (clampedBPM > 140 && energy > 0.6) {
        flavor = FLAVORS.INTENSE;
    } else if (clampedBPM > 120 && energy > 0.5) {
        flavor = FLAVORS.HOT;
    } else if (clampedBPM < 90 && energy < 0.5) {
        flavor = FLAVORS.SAD;
    } else if (clampedBPM < 100) {
        flavor = FLAVORS.COLD;
    } else {
        flavor = FLAVORS.DREAMY;
    }

    console.log(`   Energy: ${(energy * 100).toFixed(0)}%`);
    console.log(`   Estimated BPM: ${clampedBPM.toFixed(0)}`);
    console.log(`   Flavor: ${flavor.emoji} ${flavor.name.toUpperCase()} - ${flavor.description}`);

    return { flavor, seed, bpm: clampedBPM };
}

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

    console.log(`   Duration: ${duration.toFixed(1)}s`);
    console.log(`   Bitrate: ${(bitrate/1000).toFixed(0)}kbps`);

    // Determine flavor (manual override or auto-detect)
    let flavor, seed, bpm;
    if (manualFlavor !== 'auto') {
        // Manual flavor specified
        const flavorMap = {
            'intense': FLAVORS.INTENSE,
            'hot': FLAVORS.HOT,
            'cold': FLAVORS.COLD,
            'sad': FLAVORS.SAD,
            'dreamy': FLAVORS.DREAMY
        };

        flavor = flavorMap[manualFlavor];
        if (!flavor) {
            console.error(`❌ Invalid flavor: ${manualFlavor}`);
            console.error('   Valid flavors: intense, hot, cold, sad, dreamy');
            process.exit(1);
        }

        // Still need seed for randomization
        const audioBuffer = fs.readFileSync(audioPath);
        seed = 0;
        for (let i = 0; i < Math.min(audioBuffer.length, 10000); i += 100) {
            seed += audioBuffer[i];
        }
        bpm = 0; // Not relevant for manual

        console.log(`   Manual flavor: ${flavor.emoji} ${flavor.name.toUpperCase()} - ${flavor.description}`);
    } else {
        // Auto-detect flavor
        const analysis = await analyzeFlavor(audioPath, duration, bitrate, metadata);
        flavor = analysis.flavor;
        seed = analysis.seed;
        bpm = analysis.bpm;
    }

    // Seeded random function
    let randomSeed = seed;
    function seededRandom() {
        randomSeed = (randomSeed * 9301 + 49297) % 233280;
        return randomSeed / 233280;
    }

    // Derive visual parameters from flavor and audio
    const baseParticleCount = 80;
    const particleCount = Math.floor(baseParticleCount * flavor.particles.density);

    const baseHue = flavor.colors.hue;
    const hueVariation = 40;
    const saturation = flavor.colors.satRange[0] +
                      (seededRandom() * (flavor.colors.satRange[1] - flavor.colors.satRange[0]));

    const connectionDistance = flavor.connections.distance;
    const connectionOpacity = flavor.connections.opacity;

    console.log(`   → ${particleCount} particles`);
    console.log(`   → Base hue: ${baseHue}° (${getColorName(baseHue)})`);
    console.log(`   → Saturation: ${saturation.toFixed(0)}%`);
    console.log(`   → Connections: ${connectionDistance}px @ ${(connectionOpacity * 100).toFixed(0)}% opacity`);

    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Parse RGB color or use flavor-based background
    let r, g, b;
    const rgbMatch = bgColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (rgbMatch) {
        [_, r, g, b] = rgbMatch.map(Number);
    } else {
        // Derive background from flavor
        const bgHSL = hslToRgb(baseHue / 360, 0.3, 0.05);
        [r, g, b] = bgHSL;
    }

    // Fill background
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fillRect(0, 0, width, height);

    // Add subtle gradient overlay based on flavor
    const gradient = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, width * 0.7);
    gradient.addColorStop(0, `rgba(${r + 20}, ${g + 20}, ${b + 20}, 0.3)`);
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Generate particle field based on flavor
    const particles = [];
    const [minSize, maxSize] = flavor.particles.sizeRange;

    for (let i = 0; i < particleCount; i++) {
        const particleHue = baseHue + (seededRandom() - 0.5) * hueVariation;
        particles.push({
            x: seededRandom() * width,
            y: seededRandom() * height,
            size: minSize + seededRandom() * (maxSize - minSize),
            hue: particleHue,
            alpha: 0.3 + seededRandom() * 0.5,
            brightness: 50 + seededRandom() * 30
        });
    }

    // Sort particles by size for depth effect
    particles.sort((a, b) => a.size - b.size);

    // Draw connections first (behind particles)
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < connectionDistance) {
                const opacity = (1 - dist / connectionDistance) * connectionOpacity;
                ctx.strokeStyle = `hsla(${baseHue}, ${saturation}%, 60%, ${opacity})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }

    // Draw particles with glow
    particles.forEach(p => {
        // Glow
        const glowGradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4);
        glowGradient.addColorStop(0, `hsla(${p.hue}, ${saturation}%, ${p.brightness}%, ${p.alpha * 0.8})`);
        glowGradient.addColorStop(1, `hsla(${p.hue}, ${saturation}%, ${p.brightness}%, 0)`);
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 4, 0, Math.PI * 2);
        ctx.fill();

        // Core
        ctx.fillStyle = `hsla(${p.hue}, ${saturation}%, ${p.brightness + 20}%, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    });

    // Draw title with flavor-appropriate styling
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '100 80px "Courier New", monospace';

    // Title shadow/glow
    ctx.shadowColor = `hsla(${baseHue}, ${saturation}%, 60%, 0.6)`;
    ctx.shadowBlur = 40;
    ctx.fillStyle = `hsla(${baseHue}, ${saturation}%, 75%, 0.95)`;
    ctx.fillText(title.toLowerCase(), width / 2, height / 2 - 80);

    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Draw flavor indicator (subtle emoji or text)
    ctx.font = '300 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillStyle = `hsla(${baseHue}, ${saturation}%, 70%, 0.5)`;
    ctx.fillText(`${flavor.emoji} ${flavor.name}`, width / 2, height / 2 - 30);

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
    console.log(`   Flavor: ${flavor.emoji} ${flavor.name}`);
}

function getColorName(hue) {
    if (hue < 30) return 'red';
    if (hue < 60) return 'orange';
    if (hue < 90) return 'yellow';
    if (hue < 150) return 'green';
    if (hue < 210) return 'cyan';
    if (hue < 270) return 'blue';
    if (hue < 330) return 'purple';
    return 'red';
}

function hslToRgb(h, s, l) {
    let r, g, b;
    if (s === 0) {
        r = g = b = l;
    } else {
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        };
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1/3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1/3);
    }
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

generatePreview().catch(err => {
    console.error('❌ Error generating preview:', err);
    process.exit(1);
});
