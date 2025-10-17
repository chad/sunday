# Audio Visualizer Build System

A creative build system that generates unique, adaptive audio visualizers from any MP3 file with customizable title treatments.

## Quick Start

```bash
# Install Node.js if needed (the script uses it)
# Then run:
node build.js your-music.mp3 "Your Title"
```

That's it! Each build is unique and different from the last.

## Usage

```bash
node build.js <mp3-file> <title> [output-directory]
```

### Parameters

- **mp3-file** (required): Path to your MP3 audio file
- **title** (required): The title text to display (use quotes if it contains spaces)
- **output-directory** (optional): Where to save the build (default: `./builds`)

### Examples

```bash
# Basic usage
node build.js mytrack.mp3 "Midnight Dreams"

# Custom output directory
node build.js jazz.mp3 "Blue Note" ~/my-visualizers

# Simple title
node build.js ambient.mp3 Ethereal
```

## What Makes Each Build Unique?

Every build randomly selects from multiple variation systems:

### 1. Title Treatments (6 variations)

Each build gets a random title animation style:

- **letter-by-letter**: Classic reveal, one character at a time
- **word-flip**: Words flip in/out with 3D rotation effect
- **glitch-reveal**: Digital glitch/corruption aesthetic
- **wave-cascade**: Letters cascade in like a wave with delays
- **typewriter**: Character-by-character typewriter effect
- **split-mirror**: Title splits from center and mirrors

### 2. Visual Variations

**Background Colors** (5 options):
- Deep blue-black (default)
- Deep purple-black (moody)
- Deep teal-black (cool)
- Deep red-black (warm/intense)
- Deep green-black (organic)

**Trail Styles** (4 options):
- Long trails (2.0x life) - dreamy, flowing
- Short trails (0.5x life) - crisp, clear
- No trails (0.001x) - sharp, minimal
- Heavy trails (3.0x life) - ethereal, layered

**Memory Flashback Timing** (5 patterns):
- Early, mid, late (3 times)
- Thirds (2 times at 33%, 66%)
- Quarters (4 times evenly spaced)
- Once at middle (50%)
- Offset thirds (3 times at 15%, 45%, 75%)

## Build Output

Each build creates a self-contained directory:

```
builds/
└── your-title-a3f9b2c1/
    ├── index.html      # The visualizer with social meta tags
    ├── your-music.mp3  # Your audio file (copied)
    ├── preview.jpg     # Social media preview image (1200x630)
    └── README.md       # Build configuration details
```

### Social Media Preview

Each build automatically generates a `preview.jpg` optimized for social media:
- **Dimensions:** 1200x630 pixels (perfect for Open Graph)
- **Content:** Particle visualization, title text, and play button interface
- **Style:** Matches the build's background color and aesthetic
- **Platforms:** Optimized for Twitter, Facebook, LinkedIn, Discord, etc.

### Build ID

Each build gets a unique 8-character hex ID (e.g., `a3f9b2c1`) that's embedded in:
- The output directory name
- HTML comments at the top of the file
- The README

This lets you track which variations were used in each build.

## Running a Build

```bash
cd builds/your-title-a3f9b2c1
python3 -m http.server 8000
# Open http://localhost:8000 in your browser
```

## Build Metadata

Each build's `README.md` contains:
- Build ID and timestamp
- Selected title treatment
- Background color
- Trail style
- Flashback timing pattern
- Instructions for running

## Adaptive Music Features

All builds include the full adaptive music analysis system:

- **Tempo Detection**: Learns BPM and adapts particle physics
- **Spectral Analysis**: Adapts color palette to music brightness
- **Onset Detection**: Particle bursts on drum hits
- **Dynamic Range**: Adapts zoom range to music dynamics
- **Density Analysis**: Adjusts particle count to music complexity

The visualizer analyzes the first 30 seconds and then smoothly adapts.

## Auto-Pilot Mode

All builds include an autonomous interaction system:

- **Activates after 15 seconds** of user inactivity
- **6 gesture types**: smooth movements, circular patterns, drag painting, dramatic clicks, zoom cycles, figure-eight motions
- **Full audio effects**: filter sweeps, echo/delay during auto gestures
- **Instant handoff**: automatically disables when user interacts
- Perfect for gallery displays, demos, or ambient viewing

## Creative Philosophy

The build system ensures variety:

1. **No two builds look the same** - Random selection from 6 × 5 × 4 × 5 = 600 possible combinations
2. **Title becomes part of the art** - 6 different creative treatments
3. **Subtle variations** - Background colors and trails create different moods
4. **Timing diversity** - Memory flashbacks at different moments
5. **Music-driven adaptation** - Each song's character shapes the final look

## Example Builds

```bash
# Dreamy ambient track
node build.js ambient-dawn.mp3 "Dawn"
# Might get: wave-cascade title, teal background, heavy trails

# High-energy EDM
node build.js festival-banger.mp3 "ENERGY"
# Might get: glitch-reveal title, purple background, short trails

# Emotional ballad
node build.js heartbreak.mp3 "Fading Light"
# Might get: typewriter title, blue background, long trails

# Jazz standard
node build.js blue-note.mp3 "Midnight Blue"
# Might get: split-mirror title, red background, medium trails
```

## Technical Details

### Requirements
- Node.js (for running build script)
- Python 3 (for local web server)
- Modern web browser
- canvas npm package (for preview image generation): `npm install canvas`

### Template Source
The build system uses `index.html` as the template and performs intelligent replacements:
- MP3 file reference
- Title text and HTML structure
- Background colors throughout
- Trail parameters
- Flashback timing arrays
- Build metadata comments

### File Operations
1. Validates MP3 file exists
2. Reads template HTML
3. Applies randomized modifications (title, colors, timing, etc.)
4. Updates social media meta tags (Open Graph, Twitter Cards)
5. Creates output directory
6. Writes modified HTML
7. Copies MP3 file
8. Generates social media preview image (preview.jpg)
9. Generates README with build details

## Troubleshooting

**"MP3 file not found"**
- Check the file path is correct
- Use absolute path or ensure you're in the right directory

**"node: command not found"**
- Install Node.js: https://nodejs.org/

**Build works but no sound**
- Make sure you're using a local web server (python3 -m http.server)
- File:// URLs don't work due to CORS restrictions

**Want to customize variations?**
- Edit `build.js`
- Modify the `titleTreatments` or `visualVariations` objects
- Add your own creative treatments!

## Future Enhancements

Potential additions to the build system:
- Command-line flags for forcing specific variations
- Config file support (JSON/YAML)
- Batch processing multiple MP3s
- Preview mode to see variations before building
- CSS/JS minification for production builds
- Integration with music metadata (artist, album, etc.)

## License

Generated builds inherit the license of the original visualizer code.

---

Built with ❤️ using adaptive music visualization technology
