# Lush Audio Visualizer

An interactive audio visualizer with floating particles that react to music in real-time.

## How to Run

Due to browser CORS restrictions with local files, you need to run a local web server:

### Option 1: Python HTTP Server (Recommended)
```bash
python3 -m http.server 8000
```

Then open in your browser:
```
http://localhost:8000
```

### Option 2: Node.js HTTP Server
```bash
npx http-server -p 8000
```

Then open: `http://localhost:8000`

### Option 3: VS Code Live Server
- Install the "Live Server" extension in VS Code
- Right-click on `index.html` and select "Open with Live Server"

## Usage

1. Start the local web server
2. Open the page in your browser
3. Click the "START" button
4. Enjoy the visual experience!

## Features

- 150 floating particles in blues and greens
- Real-time audio analysis (bass, mid, high frequencies)
- Particle size and brightness react to audio intensity
- Dynamic connections between particles
- Dreamy trail effects
- Full-screen canvas experience
