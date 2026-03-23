# VisionSpace — Full Project Handoff

## Project Overview
AI-powered interior design app. User uploads a room photo, selects change type, writes a prompt → AI redesigns the room. Also has a 3D workspace for furniture rearrangement.

**Hackathon project. Speed is critical.**

---

## System Architecture

```
Frontend (React/Vite)     Backend (Node.js)      AI Engine (ComfyUI)
localhost:5173        →   localhost:3001      →   localhost:8188
                          server/index.js         Python process
```

---

## How to Start Everything

### 1. ComfyUI (AI Engine)
```bash
cd C:\Users\specu\OneDrive\Desktop\vision_space\ComfyUI
C:\Users\specu\AppData\Local\Programs\Python\Python310\python.exe main.py --listen --lowvram --disable-smart-memory
```

### 2. Node.js Backend
```bash
cd C:\Users\specu\OneDrive\Desktop\vision_space\server
node index.js
```

### 3. React Frontend
```bash
cd C:\Users\specu\OneDrive\Desktop\vision_space
npm run dev
```

### 4. Static 3D Viewer (optional)
```bash
cd C:\Users\specu\OneDrive\Desktop\vision_space\ComfyUI\output
C:\Users\specu\AppData\Local\Programs\Python\Python310\python.exe -m http.server 8080
```

---

## Project File Structure

```
vision_space/
├── src/                          # React frontend
│   ├── App.jsx                   # Router, auth guard, demo user seed
│   ├── pages/
│   │   ├── Home.jsx              # Landing page
│   │   ├── Dashboard.jsx         # Main design studio (upload + generate)
│   │   ├── MyDesigns.jsx         # Saved designs gallery
│   │   └── Auth.jsx              # Login/register (localStorage based)
│   └── components/
│       ├── Navbar.jsx
│       ├── HeroSection.jsx
│       ├── FeatureCards.jsx
│       ├── ThreeDWorkspace.jsx   # Full 3D room editor (React Three Fiber)
│       ├── Footer.jsx
│       └── ...
├── server/
│   ├── index.js                  # Express backend, API endpoints
│   ├── promptAnalyzer.js         # Prompt → workflow/denoise logic
│   ├── package.json
│   └── uploads/                  # Temp multer uploads
├── ComfyUI/
│   ├── img2img_workflow.json     # Basic style transfer
│   ├── controlnet_workflow.json  # Style + canny edge lock (used for lighting)
│   ├── depth_workflow.json       # Style + depth/3D lock (used for style/full)
│   ├── inpainting_workflow.json  # Object removal/replacement
│   ├── segmentation_workflow.json # SAM2 auto-segmentation
│   ├── triposr_pipeline.py       # Full Spatial 3D Pipeline (OpenCV Camera + MiDaS Depth + SAM2 + Classification)
│   ├── models/
│   │   ├── checkpoints/
│   │   │   ├── realvisxlV50_v50LightningBakedvae.safetensors  # Main model
│   │   │   └── realvisxlV50_v30InpaintBakedvae.safetensors    # Inpaint model
│   │   ├── controlnet/
│   │   │   ├── controlnet-canny-sdxl.safetensors
│   │   │   └── controlnet-depth-sdxl.safetensors
│   │   ├── depthanything/
│   │   │   └── depth_anything_v2_vitl_fp32.safetensors
│   │   ├── sam2/
│   │   │   └── sam2_hiera_large.pt
│   │   └── triposr/
│   │       └── (TripoSR removed - replaced with parametric approach)
│   ├── custom_nodes/
│   │   ├── ComfyUI-DepthAnythingV2/   # Depth estimation node
│   │   ├── ComfyUI-segment-anything-2/ # SAM2 segmentation node
│   │   └── comfyui_controlnet_aux/    # ControlNet preprocessors
│   └── output/
│       ├── viewer3d.html              # Depth-map based 3D viewer
│       ├── room_editor_3d.html        # GLB-based 3D room editor
│       └── 3d_objects/               # Spatial pipeline metadata and crops go here
├── package.json                  # Frontend deps (React, Three.js, Framer Motion)
└── vite.config.js
```

---

## AI Models Summary

| Model | File | Purpose | Location |
|-------|------|---------|----------|
| RealVisXL V5.0 Lightning | realvisxlV50_v50LightningBakedvae.safetensors | Main style transfer | models/checkpoints/ |
| RealVisXL V3.0 Inpaint | realvisxlV50_v30InpaintBakedvae.safetensors | Object removal/replace | models/checkpoints/ |
| ControlNet Canny SDXL | controlnet-canny-sdxl.safetensors | Lock edges (lighting mode) | models/controlnet/ |
| ControlNet Depth SDXL | controlnet-depth-sdxl.safetensors | Lock 3D structure | models/controlnet/ |
| Depth Anything V2 Large | depth_anything_v2_vitl_fp32.safetensors | Generate depth maps | models/depthanything/ |
| SAM2 Hiera Large | sam2_hiera_large.pt | Segment room objects | models/sam2/ |
| MiDaS small | Loaded via torch.hub | Pixel depth estimation for 3D placement | Downloaded on demand |
| OpenCV Hough Lines | cv2 | Vanishing point camera calibration | Installed globally |

---

## ComfyUI Workflows

### img2img_workflow.json
- Model: RealVisXL V5.0 Lightning
- Sampler: euler, sgm_uniform, 8 steps, cfg 1.8
- Denoise: 0.75 (default)
- Use: basic style transfer, no structure lock

### controlnet_workflow.json (used for LIGHTING mode)
- Same model + Canny edge detection → ControlNet
- Canny thresholds: 80/180
- ControlNet strength: 0.65 (overridden to 0.90 for lighting)
- end_percent: 0.85 (overridden to 1.0 for lighting)
- Denoise: 0.85 (overridden to 0.45 for lighting)
- Use: lighting changes — locks ALL edges so nothing moves

### depth_workflow.json (used for STYLE + FULL REDESIGN)
- Same model + Depth Anything V2 → ControlNet Depth
- ControlNet strength: 0.65
- Denoise: 0.85 (overridden dynamically)
- Saves TWO outputs: redesigned image + depth map
- Use: style changes and full redesigns — locks 3D spatial structure

### inpainting_workflow.json (used for OBJECT mode)
- Model: RealVisXL V3.0 Inpaint
- Sampler: dpmpp_2m, karras, 25 steps, cfg 7.0
- Denoise: 1.0
- Requires: input_room.png + input_mask.png (white = area to change)
- Use: remove/replace specific objects

### segmentation_workflow.json
- Uses SAM2 auto mask generator
- Input: input_room.png
- Output: segment_mask_*.png + segment_source_*.png
- Use: auto-segment room objects for 3D pipeline

---

## Backend API (server/index.js — port 3001)

### POST /generate
Accepts multipart form:
- `image` (file) — room photo
- `prompt` (string) — user description
- `roomType` (string) — "Living Room", "Bedroom" etc.
- `changeType` (string, optional) — "lighting" | "style" | "object" | "full"
- `objectImage` (file, optional) — object to insert (for object mode)

Returns:
```json
{
  "success": true,
  "images": ["http://127.0.0.1:8188/view?filename=..."],
  "analysis": {
    "intent": "lighting",
    "label": "Lighting adjustment",
    "denoise": 0.45,
    "workflow": "controlnet"
  }
}
```

### POST /inpaint
Accepts multipart form:
- `image` (file) — room photo
- `mask` (file) — black/white mask (white = area to change)
- `prompt` (string)
- `roomType` (string)

Returns same structure as /generate.

### GET /health
Returns `{ status: "ok", comfy: "http://127.0.0.1:8188" }`

---

## Prompt Analysis Logic (server/promptAnalyzer.js)

Change type → workflow mapping:

| changeType | Workflow | Denoise | ControlNet Strength | Notes |
|-----------|----------|---------|---------------------|-------|
| lighting | controlnet | 0.45 | 0.90 | Canny locks all edges |
| style | depth | 0.72 | 0.65 | Depth locks 3D structure |
| object | inpaint | 1.0 | 0.0 | Mask-based fill |
| full | depth | dynamic | 0.50 | Denoise from prompt keywords |

Full redesign dynamic denoise:
- "slightly/subtle/little" → 0.65
- "completely/totally/transform" → 0.95
- Style keywords (modern/luxury etc.) → 0.85
- Default → 0.80

If no changeType provided, auto-detects from prompt keywords.

---

## Frontend (React + Vite — port 5173)

### Key pages:
- `/` — Home landing page
- `/login` — Auth (localStorage, demo: demo@visionspace.com / password123)
- `/dashboard` — Main design studio (protected)
- `/designs` — Saved designs gallery (protected)

### Dashboard flow:
1. User uploads room photo (drag & drop or click)
2. Selects room type (dropdown)
3. Selects change type (4 buttons: Lighting / Style / Object / Full Redesign)
   - Object mode shows second upload for object image
4. Types prompt
5. Hits "Generate 2D Redesign" → POST /generate → shows result
6. Can save to My Designs (localStorage)
7. "Launch 3D Workspace" button → opens ThreeDWorkspace overlay

### ThreeDWorkspace component (src/components/ThreeDWorkspace.jsx):
- Full React Three Fiber 3D room
- Receives spatial `camera` parameters (position, FOV) and matched 3D coordinates.
- Uses Parametric Furniture Components (SofaMesh, TableMesh, LampMesh, etc.) constructed from Three.js primitives rather than heavy GLB meshes.
- Objects are dynamically scaled, rotated, and color-matched to the input image.
- Interactive: Draggable furniture, color pickers for room walls/floor.
- Accessible via "Launch 3D Workspace" button after uploading a photo.

---

## What's Working
- ComfyUI running with all models loaded
- All 4 workflows functional and tested
- Backend API wired to ComfyUI
- Frontend connected to backend (real AI generation, not mock)
- Change type selector in UI
- Dynamic denoise for full redesign
- Object mode shows second upload field
- 3D workspace with draggable placeholder furniture
- Depth map saved alongside redesigned image (for 3D viewer)
- SAM2 segmentation workflow ready
- TripoSR pipeline script ready (triposr_pipeline.py)

---

## What's NOT Done / In Progress

### 2D Generation Issues
- Lighting mode: still changing some furniture (denoise may need further tuning, try 0.35-0.40)
- Style mode: working but prompt adherence could be stronger
- Object mode: frontend sends object image but backend doesn't use it yet in the inpaint workflow (needs IP-Adapter or reference image node in ComfyUI)

### 3D Pipeline (FULLY BUILT & WIRED)
- TripoSR mapping approach was abandoned due to low quality and speed issues. 
- Implemented a purely code-based **Spatial AI Pipeline** (`triposr_pipeline.py`):
  1. **OpenCV Camera Estimation:** Detects vanishing points to restore the original photographer's specific FOV and Camera coordinates.
  2. **MiDaS Depth Estimation:** Generates a real Z-depth map.
  3. **SAM2 Segmentation:** Isolates furniture items.
  4. **Pinhole Projection & Rotation:** Solves the 2D pixel coordinates + Depth into perfectly scaled `(x, y, z)` room coordinates and `y` rotation. Includes collision avoidance logic and duplicate merging.
  5. **Heuristic Classification:** Analyzes size, depth, aspect ratio, and color to classify the object (e.g. Sofa, Ottoman, Artwork). 
- **Backend:** `POST /process3d` runs the pipeline in the background. Client polls `/process3d/status` for real-time progress.
- **Frontend:** Receives `objects.json` data and seamlessly renders matching lightweight parametric furniture components at correct spatial coordinates without ever generating GLB files.

### Auth
- Currently localStorage only, no real backend auth
- If real auth needed: add JWT + user DB to server/index.js

---

## Python Environment
- Python: `C:\Users\specu\AppData\Local\Programs\Python\Python310\python.exe`
- All packages installed globally (no venv)
- Key packages: torch 2.10.0+cu128, comfy, sam2, tsr, trimesh, safetensors, huggingface_hub

## Hardware
- GPU: NVIDIA RTX 5060 Laptop GPU (8GB VRAM)
- RAM: 16GB
- ComfyUI flags needed: `--listen --lowvram --disable-smart-memory`
- Generation time: ~17 seconds per image

---

## Known Issues / Gotchas
1. ComfyUI MUST be started with `--lowvram --disable-smart-memory` or it OOMs
2. Input images are auto-resized to 1024x1024 inside workflows (ImageScale node)
3. Depth Anything model must be in `models/depthanything/` not `models/checkpoints/`
4. TripoSR model must be in `models/triposr/` with both `model.ckpt` and `config.yaml`
5. SAM2 model must be in `models/sam2/sam2_hiera_large.pt`
6. The inpainting model is RealVisXL V3.0 (NOT V5.0) — different file
7. ComfyUI node `DepthAnything_V2` requires `DownloadAndLoadDepthAnythingV2Model` as loader first
8. Frontend auth uses localStorage — demo credentials: demo@visionspace.com / password123
9. Backend runs on port 3001, frontend proxies to it directly (no Vite proxy configured)
10. `stable-diffusion-webui/` folder exists but is ABANDONED — ignore it
