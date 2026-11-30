# Laser Mirror Grid

An optical puzzle game built with HTML5, CSS3, and Vanilla JavaScript. Place and rotate angled mirrors, beam splitters, and blockers to guide a laser beam across the grid and activate every target sensor.

## Rules & Controls

- **Objective:** Route the laser beam from the emitter to illuminate all target sensors on the grid without tripping any thermal fuses.
- **Place a Piece:** Select an optical component from the tray and click any empty grid cell.
- **Rotate a Piece:** Click a placed mirror or beam splitter to rotate it 90° clockwise.
- **Remove a Piece:** Right-click a placed piece (or toggle **Remove Mode** and click it) to return it to your inventory.
- **Keyboard Shortcuts:** `1`–`3` select components, `X` toggles Remove Mode, and `R` resets the current board.

### Components

- **45° Mirror:** Single-sided mirror. The silver face reflects incoming beams by 90°, while the dark metal backing absorbs beams.
- **Beam Splitter:** Half-silvered prism that lets half the beam pass straight through and reflects half at 90°.
- **Beam Blocker:** Absorbs incoming beams to protect sensitive thermal fuses.
- **Target Sensor:** Lights up when struck by a laser beam while allowing the beam to pass through.

## GitHub Pages Deployment

This project uses relative paths and requires no build step or dependencies.

1. Push `index.html`, `style.css`, and `script.js` to a GitHub repository.
2. Open **Settings → Pages** in your repository.
3. Under **Build and deployment**, select **Deploy from a branch**, choose your main branch and `/ (root)` folder, and save.
