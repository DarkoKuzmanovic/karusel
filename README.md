# 🎠 KARUSEL - Modern GIF Maker

**Karusel** is a premium, web-based animated GIF maker that allows you to create stunning carousel-style transitions from your images. All processing happens entirely in your browser.

![Karusel UI](https://raw.githubusercontent.com/username/karusel/main/screenshot.png) (Replace with real URL after publishing)

## ✨ Features

- **Smooth Transitions**: 5 transition effects (Slide, Fade, Zoom, Push, None).
- **Multi-Directional**: 6 different sliding directions including diagonal options.
- **Full Control**: 
  - Adjustable frame duration and transition speed.
  - Custom output dimensions.
  - **FPS/Quality Control**: Balance file size and smoothness.
- **Background Customization**: Fill empty space around mismatched images with any color.
- **Intuitive UI**: Drag-and-drop image upload and thumbnail reordering.
- **Real-time Preview**: Live canvas preview of exactly what your GIF will look like.
- **Privacy Focused**: No server uploads; everything is processed locally on your machine.

## 🚀 Getting Started

Karusel needs to be run from an HTTP server to support Web Workers (required by the GIF encoding engine).

### Option 1: Python (Easiest)
If you have Python installed, run this command in the project folder:
```bash
python3 -m http.server 8080
```
Then open [http://localhost:8080](http://localhost:8080) in your browser.

### Option 2: Live Server (VS Code)
If you use VS Code, you can use the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension.

## 🛠️ Built With

- **HTML5 Canvas**: For high-performance animation rendering.
- **Vanilla CSS**: Premium dark theme with glassmorphism effects.
- **gif.js**: Powerful client-side GIF encoding helper.
- **JavaScript (ES6+)**: Scalable modular architecture.

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [gif.js](https://jnordberg.github.io/gif.js/) for the heavy lifting of GIF encoding.
- Google Fonts (Inter) for the typography.
