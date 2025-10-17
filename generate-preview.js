#!/usr/bin/env node

/**
 * Generate social media preview image for audio visualizer
 *
 * Usage: node generate-preview.js <title> <output-path> <bg-color>
 * Example: node generate-preview.js "Sunday" preview.jpg "rgb(10, 15, 25)"
 */

const fs = require('fs');
const { createCanvas } = require('canvas');

// Parse arguments
const args = process.argv.slice(2);
if (args.length < 3) {
    console.error('Usage: node generate-preview.js <title> <output-path> <bg-color>');
    console.error('Example: node generate-preview.js "Sunday" preview.jpg "rgb(10, 15, 25)"');
    process.exit(1);
}

const title = args[0];
const outputPath = args[1];
const bgColor = args[2];

// Canvas dimensions (1200x630 is optimal for Open Graph)
const width = 1200;
const height = 630;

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

// Generate particle field
const particleCount = 80;
const particles = [];

for (let i = 0; i < particleCount; i++) {
    particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 2 + Math.random() * 6,
        hue: 180 + Math.random() * 60,
        alpha: 0.3 + Math.random() * 0.5
    });
}

// Draw particles with glow
particles.forEach(p => {
    // Glow
    const glowGradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4);
    glowGradient.addColorStop(0, `hsla(${p.hue}, 60%, 60%, ${p.alpha * 0.8})`);
    glowGradient.addColorStop(1, `hsla(${p.hue}, 60%, 60%, 0)`);
    ctx.fillStyle = glowGradient;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 4, 0, Math.PI * 2);
    ctx.fill();

    // Core
    ctx.fillStyle = `hsla(${p.hue}, 70%, 70%, ${p.alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
});

// Draw some connections between nearby particles
for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 150) {
            const opacity = (1 - dist / 150) * 0.15;
            ctx.strokeStyle = `hsla(180, 60%, 60%, ${opacity})`;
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
ctx.shadowColor = 'rgba(100, 180, 200, 0.5)';
ctx.shadowBlur = 30;
ctx.fillStyle = 'rgba(100, 180, 200, 0.9)';
ctx.fillText(title.toLowerCase(), width / 2, height / 2 - 80);

// Reset shadow
ctx.shadowColor = 'transparent';
ctx.shadowBlur = 0;

// Draw play button container (like YouTube Music)
const playButtonY = height / 2 + 80;
const playButtonWidth = 200;
const playButtonHeight = 60;

// Play button background
ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
ctx.beginPath();
ctx.roundRect(width / 2 - playButtonWidth / 2, playButtonY - playButtonHeight / 2,
              playButtonWidth, playButtonHeight, 30);
ctx.fill();

// Play button border
ctx.strokeStyle = 'rgba(100, 180, 200, 0.6)';
ctx.lineWidth = 2;
ctx.stroke();

// Play icon (triangle)
const playIconSize = 20;
const playIconX = width / 2 - 15;
const playIconY = playButtonY;

ctx.fillStyle = 'rgba(100, 180, 200, 0.9)';
ctx.beginPath();
ctx.moveTo(playIconX, playIconY - playIconSize / 2);
ctx.lineTo(playIconX, playIconY + playIconSize / 2);
ctx.lineTo(playIconX + playIconSize, playIconY);
ctx.closePath();
ctx.fill();

// "PLAY MUSIC" text
ctx.font = '600 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
ctx.fillStyle = 'rgba(100, 180, 200, 0.9)';
ctx.textAlign = 'left';
ctx.fillText('PLAY MUSIC', playIconX + playIconSize + 15, playIconY + 1);

// Add "Interactive Visualizer" subtitle
ctx.font = '300 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
ctx.textAlign = 'center';
ctx.fillStyle = 'rgba(100, 180, 200, 0.5)';
ctx.fillText('interactive audio visualizer', width / 2, height / 2 - 10);

// Save to file
const buffer = canvas.toBuffer('image/jpeg', { quality: 0.95 });
fs.writeFileSync(outputPath, buffer);

console.log(`✅ Preview image generated: ${outputPath}`);
console.log(`   Dimensions: ${width}x${height}`);
console.log(`   Title: "${title}"`);
console.log(`   Background: ${bgColor}`);
