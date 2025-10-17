# Lush Audio Visualizer

Create an interactive audio visualizer with floating particles that react to music in real-time.

## Project Structure

Create the following files:
- `index.html` - Main HTML file with embedded audio visualizer
- `sunday.mp3` - The user's music file (to be provided)

## Requirements

The visualizer should:

1. **Visual Style**
   - 150 floating particles in blues (hue 200-240) and greens (hue 160-200)
   - Soft glowing halos around each particle using radial gradients
   - Graceful sine-wave floating motion
   - Connecting lines between nearby particles during audio peaks
   - Dark blue-black background (rgb 10, 15, 25)
   - Persistent trails with low alpha for dreamy effect

2. **Audio Reactivity**
   - Analyze audio in real-time using Web Audio API
   - Split frequency analysis into low (bass), mid, and high bands
   - Different particles respond to different frequency bands
   - Particle size increases with audio intensity
   - Brightness bursts on peaks (avgFreq > 0.6)
   - Connecting lines appear more prominently during loud passages
   - Vertical bounce influenced by audio amplitude

3. **Particle Behavior**
   - Each particle has: x, y, baseY, vx, vy, size, baseSize, hue, brightness, phase, speed
   - Graceful floating with sine wave: `y = baseY + sin(phase) * (20 + audioInfluence)`
   - Horizontal drift with subtle oscillation
   - Gentle bounce at canvas edges
   - Size range: 1-4px base, expands with audio
   - Alpha transparency: 0.3 to 0.8 based on audio

4. **Technical Details**
   - Use Canvas API for rendering
   - Web Audio API with AnalyserNode (fftSize: 256, smoothing: 0.8)
   - 60fps animation loop with requestAnimationFrame
   - Responsive canvas that fills viewport
   - Auto-play audio on page load (with user interaction fallback if needed)

## Implementation Notes

- The audio file `sunday.mp3` should be in the same directory as `index.html`
- Use `<audio>` element with autoplay (after user clicks to start)
- Create MediaElementSource from audio element
- Connect: source → analyser → destination
- Frequency bands: low (0-8), mid (8-32), high (32-64) from 128-length data array
- Draw particles with 4x size glow radius
- Connect particles within 100-150px distance (varies with audio)
- Trail effect: fill canvas with `rgba(10, 15, 25, 0.15)` each frame

## Color Palette

- Background: `rgb(10, 15, 25)`
- Particle hues: Blues `200-240`, Greens `160-200`
- Particle saturation: `50-70%`
- Particle lightness: `50-80%` (bursts to +30% on peaks)
- Connection lines: `hsl(180, 60%, 60%)` with low alpha

## User Interaction

- Simple "Start" button overlay on initial load
- Button disappears after click and audio begins
- No other controls needed - let the music play through
- Full-screen canvas experience

## Deliverables

The final `index.html` should be a single self-contained file that:
- Embeds all JavaScript inline
- References `sunday.mp3` in the same directory
- Works when opened directly in any modern browser
- Provides an immersive, emotional visual experience that matches the lush, sad quality of the music
- from now on all features are for the build-version of this unless otherwise stated.