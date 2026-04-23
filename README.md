# BGremover Pro 🎨

BGremover Pro is an advanced, 100% client-side AI background removal tool built with **React**, **Vite**, and **WebAssembly**. It leverages state-of-the-art edge AI models to instantly separate foregrounds from backgrounds with complete privacy—no images are ever uploaded to a server!

## ✨ Features

- **🚀 100% Client-Side Processing**: All AI processing happens directly in your browser ensuring absolute privacy and zero server costs.
- **🧠 Advanced AI Model (`isnet`)**: Uses the highest-quality Edge AI model for precise object segmentation, handling complex edges like hair and fur.
- **🖌️ Magic Brush Tools**: 
  - **Eraser**: Manually brush away unwanted artifacts left by the AI.
  - **Restore**: Easily paint over mistakenly removed areas to restore the original image pixels.
- **✂️ Alpha Thresholding (Edge Hardness)**: Fix semi-transparent or blurry edges instantly with a dedicated precision slider, perfect for vector/illustration cutouts.
- **🖼️ Dynamic Drop Shadows**: Add professional drop shadows or neon glows to your cutouts with real-time preview and export.
- **🎯 GPU-Accelerated Live Cursor**: Features a high-performance 60fps dynamic brush cursor that scales proportionally to your canvas zoom.
- **💾 High-Res Export**: Download your final composition (including manual edits, shadows, and background colors) in perfect PNG quality.

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite
- **Styling**: Vanilla CSS with modern Glassmorphism UI
- **Icons**: Lucide React
- **AI Core**: `@imgly/background-removal` (ONNX / WebAssembly)

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/tuncmstf/Image-BG-Remover.git
   ```
2. Navigate to the project directory:
   ```bash
   cd Image-BG-Remover
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open your browser and navigate to `http://localhost:5173`.

> **Note:** The first time you upload an image, the application will download the AI models (~80MB) into your browser's cache. Subsequent uses will be instant.

## 📜 License

This project is open-source and available under the MIT License.
