# VisionSpace 🛋️✨

VisionSpace is an AI-powered interior design application that transforms 2D room photos into stunning redesigns and interactive 3D workspaces. 

Built with **React**, **Node.js**, and an advanced **ComfyUI (Stable Diffusion XL)** image-to-image pipeline, VisionSpace allows users to change room lighting, seamlessly swap out objects, totally reimagine the interior style, and explore their room dynamically in 3D.

---

## 🚀 Features

* **4 Intelligent Redesign Modes:**
  * 💡 **Lighting**: Adjust the time of day, add dramatic shadows, and introduce new lighting atmospheres without moving your furniture.
  * 🎨 **Style**: Completely change the interior design style (e.g., modern, rustic, luxury) while preserving the 3D structure and geometry of your room.
  * 🛋️ **Object Inpainting**: Highlight an object to perfectly remove it or replace it with something else.
  * 🌟 **Full Redesign**: A wildly creative mode that transforms the room entirely based on your prompt.
* **Spatial AI Pipeline & 3D Workspace:**
  * Evaluates depth using **MiDaS (Depth Anything V2)** and dynamically segments furniture instances using **SAM2**.
  * Reconstructs the camera vanishing point using OpenCV and projects your room into an interactive React Three Fiber (R3F) 3D environment.
  * Drag, swap, and recolor matching parametric furniture items directly inside your browser.
* **Modern Interface**: A gorgeous, dark-themed, glassmorphic UI built in React designed to inspire creativity.

---

## 🏗️ Architecture

The application runs heavily local pipelines designed to fit into 8GB of VRAM.

* **Frontend:** React + Vite, Tailwind CSS, Framer Motion, React Three Fiber (Drei/Rapier).
* **Backend API:** Node.js + Express, Multer (Handles multipart photo parsing and Dynamic Denoise prompt logic).
* **AI Engine:** ComfyUI (Python/PyTorch) natively running customized workflows for SDXL Lightning, Depth ControlNets, and Canny Edge detection.

---

## 🛠️ Installation & Usage

**Prerequisites:** 
You need Node.js, Python 3.10+, and an NVIDIA GPU with at least 8GB of VRAM to run the ComfyUI engine.

### 1. Start the React Frontend
```bash
cd vision_space
npm install
npm run dev
```

### 2. Start the Node.js API server
```bash
cd vision_space/server
npm install
node index.js
```

### 3. Start the AI Engine (ComfyUI)
*Note: Make sure your SDXL models and ControlNet safetensors are placed in the `ComfyUI/models/` directories.*
```bash
cd vision_space/ComfyUI
python main.py --listen --lowvram --disable-smart-memory
```

*The frontend will natively proxy requests to `localhost:3001` (Backend), which routes inference requests directly into the ComfyUI API on `localhost:8188`.*

---

## 🤖 Models Used

VisionSpace's pipelines rely on the heavy lifting of these open-source titans:
- **RealVisXL V5.0 Lightning** (`realvisxlV50_v50LightningBakedvae.safetensors`)
- **RealVisXL V3.0 Inpaint** (`realvisxlV50_v30InpaintBakedvae.safetensors`)
- **ControlNet SDXL Canny** & **ControlNet SDXL Depth**
- **Depth Anything V2 Large**
- **Segment Anything 2 (SAM2 Large)**

---

## 📝 License
This project was initially built rapidly during a hackathon. Feel free to use the pipeline mappings and parametric 3D code for your own experimentation!
