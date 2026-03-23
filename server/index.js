import express from 'express';
import multer from 'multer';
import cors from 'cors';
import fetch from 'node-fetch';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import { createRequire } from 'module';
import { analyzePrompt } from './promptAnalyzer.js';

const require = createRequire(import.meta.url);
const Database = require('better-sqlite3');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const upload = multer({ dest: 'uploads/' });

// ──────────────────────── SQLite DB ────────────────────────
const db = new Database(path.join(__dirname, 'designs.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS designs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    style TEXT,
    room TEXT,
    date TEXT,
    image TEXT,
    originalImage TEXT,
    prompt TEXT,
    createdAt INTEGER DEFAULT (strftime('%s','now'))
  )
`);


app.use(cors());
app.use(express.json({ limit: '50mb' }));

const COMFY_URL = 'http://127.0.0.1:8188';
const WORKFLOWS_DIR = path.join(__dirname, '../ComfyUI');
const PYTHON_PATH = 'C:\\Users\\specu\\AppData\\Local\\Programs\\Python\\Python310\\python.exe';
const TRIPOSR_PIPELINE = path.join(WORKFLOWS_DIR, 'triposr_pipeline.py');
const OBJECTS_OUTPUT_DIR = path.join(WORKFLOWS_DIR, 'output', '3d_objects');

// ──────────────────────── Serve static GLB files ────────────────────────
app.use('/3d_objects', express.static(OBJECTS_OUTPUT_DIR, {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.glb')) res.set('Content-Type', 'model/gltf-binary');
    res.set('Access-Control-Allow-Origin', '*');
  }
}));

// Serve saved original design images
app.use('/design_assets', express.static(path.join(__dirname, '..', 'ComfyUI', 'output', 'designs')));

// ──────────────────────── ComfyUI helpers ────────────────────────

function loadWorkflow(name) {
  return JSON.parse(fs.readFileSync(path.join(WORKFLOWS_DIR, `${name}_workflow.json`), 'utf8'));
}

async function uploadToComfy(filePath, filename) {
  const form = new FormData();
  form.append('image', fs.createReadStream(filePath), filename);
  form.append('overwrite', 'true');
  const res = await fetch(`${COMFY_URL}/upload/image`, { method: 'POST', body: form });
  return res.json();
}

async function waitForResult(promptId, timeoutMs = 120000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    await new Promise(r => setTimeout(r, 1500));
    const res = await fetch(`${COMFY_URL}/history/${promptId}`);
    const history = await res.json();
    if (history[promptId]) {
      const outputs = history[promptId].outputs;
      const images = [];
      for (const nodeId in outputs) {
        if (outputs[nodeId].images) {
          outputs[nodeId].images.forEach(img => images.push(img));
        }
      }
      return images;
    }
  }
  throw new Error('Generation timed out after 2 minutes');
}

function buildWorkflow(workflowName, enhancedPrompt, denoise, controlnetStrength) {
  const fileName = workflowName === 'controlnet' ? 'controlnet' :
                   workflowName === 'inpaint' ? 'inpainting' :
                   workflowName === 'ipadapter' ? 'ipadapter' :
                   workflowName === 'inpaint_ipadapter' ? 'inpaint_ipadapter' :
                   workflowName === 'img2img' ? 'img2img' : workflowName;
  const workflow = loadWorkflow(fileName);

  if (workflow['2']) workflow['2'].inputs.text = enhancedPrompt;
  if (workflow['6']) {
    workflow['6'].inputs.denoise = denoise;
    workflow['6'].inputs.seed = Math.floor(Math.random() * 999999999);
  }
  if (workflow['11'] && workflow['11'].inputs.strength !== undefined) {
    workflow['11'].inputs.strength = controlnetStrength;
    if (controlnetStrength >= 0.85) {
      workflow['11'].inputs.end_percent = 1.0;
    }
  }

  return workflow;
}

// ──────────────────────── 3D Processing State ────────────────────────

let processing3D = {
  active: false,
  stage: 'idle',
  message: '',
  progress: 0,
  result: null,
  error: null
};

function resetProcessing3D() {
  processing3D = {
    active: false,
    stage: 'idle',
    message: '',
    progress: 0,
    result: null,
    error: null
  };
}

// ──────────────────────── POST /process3d ────────────────────────

app.post('/process3d', upload.single('image'), async (req, res) => {
  if (processing3D.active) {
    return res.status(409).json({ error: '3D processing already in progress' });
  }

  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: 'Image file required' });
  }

  // Clean previous output
  if (fs.existsSync(OBJECTS_OUTPUT_DIR)) {
    const oldFiles = fs.readdirSync(OBJECTS_OUTPUT_DIR);
    for (const f of oldFiles) {
      try { fs.unlinkSync(path.join(OBJECTS_OUTPUT_DIR, f)); } catch(e) {}
    }
  }
  fs.mkdirSync(OBJECTS_OUTPUT_DIR, { recursive: true });

  // Copy uploaded file to a stable location
  const inputPath = path.join(OBJECTS_OUTPUT_DIR, 'input_room.png');
  fs.copyFileSync(file.path, inputPath);
  fs.unlinkSync(file.path);

  processing3D.active = true;
  processing3D.stage = 'starting';
  processing3D.message = 'Starting 3D processing pipeline...';
  processing3D.progress = 0;
  processing3D.result = null;
  processing3D.error = null;

  // Respond immediately - client will poll /process3d/status
  res.json({ success: true, message: 'Processing started. Poll /process3d/status for updates.' });

  // Spawn Python pipeline in background
  const env = { ...process.env, PYTHONPATH: path.join(WORKFLOWS_DIR, 'TripoSR') };
  const maxObjects = req.body?.maxObjects || 4;

  console.log(`[process3d] Starting pipeline with image: ${inputPath}`);

  const pyProcess = spawn(PYTHON_PATH, [
    TRIPOSR_PIPELINE,
    '--image', inputPath,
    '--output', OBJECTS_OUTPUT_DIR,
    '--max-objects', String(maxObjects)
  ], { env, cwd: WORKFLOWS_DIR });

  pyProcess.stdout.on('data', (data) => {
    const lines = data.toString().split('\n').filter(l => l.trim());
    for (const line of lines) {
      if (line.startsWith('PROGRESS:')) {
        try {
          const progress = JSON.parse(line.slice(9));
          processing3D.stage = progress.stage;
          processing3D.message = progress.message;
          if (progress.progress !== undefined) processing3D.progress = progress.progress;
          console.log(`[process3d] ${progress.stage}: ${progress.message} (${progress.progress}%)`);
        } catch (e) { /* ignore parse errors */ }
      } else if (line.startsWith('RESULT:')) {
        try {
          const result = JSON.parse(line.slice(7));
          processing3D.result = result;
          console.log(`[process3d] Pipeline complete: ${result.count} objects`);
        } catch (e) { /* ignore parse errors */ }
      } else {
        console.log(`[process3d:stdout] ${line}`);
      }
    }
  });

  pyProcess.stderr.on('data', (data) => {
    console.error(`[process3d:stderr] ${data.toString()}`);
  });

  pyProcess.on('close', (code) => {
    processing3D.active = false;
    if (code !== 0 && !processing3D.result) {
      processing3D.stage = 'error';
      processing3D.message = `Pipeline exited with code ${code}`;
      processing3D.error = `Exit code: ${code}`;
      console.error(`[process3d] Pipeline failed with exit code ${code}`);
    } else {
      processing3D.stage = 'complete';
      processing3D.message = 'Processing complete!';
      processing3D.progress = 100;

      // Read objects.json if result wasn't captured via stdout
      if (!processing3D.result) {
        const metaPath = path.join(OBJECTS_OUTPUT_DIR, 'objects.json');
        if (fs.existsSync(metaPath)) {
          try {
            const data = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
            // New pipeline outputs {success, camera, objects, count}
            if (data.objects) {
              processing3D.result = data;
            } else if (Array.isArray(data)) {
              // Legacy format: plain array
              processing3D.result = { success: true, objects: data, count: data.length };
            }
          } catch (e) { /* ignore */ }
        }
      }
    }
  });
});

// ──────────────────────── GET /process3d/status ────────────────────────

app.get('/process3d/status', (req, res) => {
  const response = {
    active: processing3D.active,
    stage: processing3D.stage,
    message: processing3D.message,
    progress: processing3D.progress,
  };

  if (processing3D.result) {
    // Attach crop image URLs for the frontend panel
    const objects = (processing3D.result.objects || []).map(obj => ({
      ...obj,
      cropUrl: `http://localhost:3001/3d_objects/${obj.crop}`
    }));
    response.result = {
      ...processing3D.result,
      objects,
      floorColor: processing3D.result.floorColor || null,
      wallColor: processing3D.result.wallColor || null,
    };
  }

  if (processing3D.error) {
    response.error = processing3D.error;
  }

  res.json(response);
});

// ──────────────────────── POST /render3d ────────────────────────

app.post('/render3d', upload.single('image'), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'Image required' });

    const userPrompt     = req.body.prompt    || '';
    const wallColor      = req.body.wallColor  || 'white';
    const floorColor     = req.body.floorColor || 'brown';
    const denoise        = parseFloat(req.body.denoise            || '0.74');
    const controlStrength = parseFloat(req.body.controlnetStrength || '0.85');

    // Rich quality prompt — anchors colors + pushes for photorealism
    const positivePrompt = [
      userPrompt,
      `${wallColor} walls, ${floorColor} hardwood floor`,
      'photorealistic interior design, architectural visualization, professional interior photography',
      'soft natural lighting, ambient occlusion, subsurface scattering on fabrics',
      'sharp focus, ultra detailed textures, 8k resolution, RAW photo, masterpiece',
      'cozy warm atmosphere, no people, no text',
    ].filter(Boolean).join(', ');

    const negativePrompt = [
      '3d render, cgi, cartoon, anime, painting, sketch, illustration, drawing',
      'ugly, blurry, distorted, low quality, deformed, watermark, text, logo',
      'oversaturated, overexposed, flat lighting, plastic, fake, unrealistic',
      'people, person, human, face, hands',
    ].join(', ');

    await uploadToComfy(file.path, 'input_room.png');
    fs.unlinkSync(file.path);

    // Build workflow from depth template but override key quality settings
    const workflow = loadWorkflow('depth');

    // Prompts
    if (workflow['2']) workflow['2'].inputs.text = positivePrompt;
    if (workflow['3']) workflow['3'].inputs.text = negativePrompt;

    // KSampler — quality settings
    if (workflow['6']) {
      workflow['6'].inputs.denoise      = denoise;
      workflow['6'].inputs.seed         = Math.floor(Math.random() * 999999999);
      workflow['6'].inputs.steps        = 25;           // more steps = sharper
      workflow['6'].inputs.cfg          = 7.0;          // higher CFG = more prompt adherence
      workflow['6'].inputs.sampler_name = 'dpmpp_2m';   // best quality sampler
      workflow['6'].inputs.scheduler    = 'karras';     // karras noise schedule
    }

    // ControlNet — strong but not absolute so realism can come through
    if (workflow['11']) {
      workflow['11'].inputs.strength      = controlStrength;
      workflow['11'].inputs.start_percent = 0.0;
      workflow['11'].inputs.end_percent   = 0.85;  // release at 85% so final steps add detail
    }

    // Submit first pass
    const submit1 = await fetch(`${COMFY_URL}/prompt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: workflow })
    });
    const { prompt_id: pid1 } = await submit1.json();
    if (!pid1) throw new Error('ComfyUI rejected prompt');

    const images = await waitForResult(pid1, 240000);
    const rendered = images.filter(img => !img.filename.startsWith('depth_map'));

    if (rendered.length === 0) throw new Error('No output image from render');

    // ── Hi-res fix pass: upscale rendered image 1.5x with low denoise ──
    const hiresWorkflow = loadWorkflow('depth');
    const renderedFilename = rendered[0].filename;

    // Point input to the rendered result
    if (hiresWorkflow['4']) hiresWorkflow['4'].inputs.image = renderedFilename;

    if (hiresWorkflow['9']) {
      hiresWorkflow['9'].inputs.width  = 1536;
      hiresWorkflow['9'].inputs.height = 1536;
    }
    if (hiresWorkflow['2']) hiresWorkflow['2'].inputs.text = positivePrompt;
    if (hiresWorkflow['3']) hiresWorkflow['3'].inputs.text = negativePrompt;
    if (hiresWorkflow['6']) {
      hiresWorkflow['6'].inputs.denoise      = 0.30;   // very low — just sharpen
      hiresWorkflow['6'].inputs.seed         = Math.floor(Math.random() * 999999999);
      hiresWorkflow['6'].inputs.steps        = 15;
      hiresWorkflow['6'].inputs.cfg          = 6.0;
      hiresWorkflow['6'].inputs.sampler_name = 'dpmpp_2m';
      hiresWorkflow['6'].inputs.scheduler    = 'karras';
    }
    // Weaker ControlNet on hires pass — just for consistency
    if (hiresWorkflow['11']) {
      hiresWorkflow['11'].inputs.strength      = 0.5;
      hiresWorkflow['11'].inputs.start_percent = 0.0;
      hiresWorkflow['11'].inputs.end_percent   = 0.6;
    }
    if (hiresWorkflow['8']) hiresWorkflow['8'].inputs.filename_prefix = 'hires_room';
    if (hiresWorkflow['18']) delete hiresWorkflow['18']; // skip depth map save

    const submit2 = await fetch(`${COMFY_URL}/prompt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: hiresWorkflow })
    });
    const { prompt_id: pid2 } = await submit2.json();

    let finalImages = rendered;
    if (pid2) {
      try {
        const hiresImages = await waitForResult(pid2, 180000);
        const hiresFiltered = hiresImages.filter(img => img.filename.startsWith('hires_room'));
        if (hiresFiltered.length > 0) finalImages = hiresFiltered;
      } catch (e) {
        console.warn('[render3d] Hi-res pass failed, using first pass result:', e.message);
      }
    }

    const imageUrls = finalImages.map(img =>
      `${COMFY_URL}/view?filename=${img.filename}&subfolder=${img.subfolder}&type=${img.type}`
    );

    res.json({ success: true, images: imageUrls });

  } catch (err) {
    console.error('[render3d error]', err);
    res.status(500).json({ error: err.message });
  }
});


app.post('/generate', upload.fields([{ name: 'image' }, { name: 'objectImage' }, { name: 'mask' }]), async (req, res) => {
  try {
    const { prompt, roomType = 'Living Room', changeType = null } = req.body;
    const file = req.files['image']?.[0];
    const objectFile = req.files['objectImage']?.[0];
    const maskFile = req.files['mask']?.[0];

    if (!file || !prompt) return res.status(400).json({ error: 'Image and prompt required' });

    const analysis = analyzePrompt(prompt, roomType, changeType);

    // Override denoise with user intensity
    // Full redesign: intensity maps to 0.75–1.0 (always dramatic)
    // Other modes: intensity maps to 0.40–1.0
    const intensityRaw = parseFloat(req.body.intensity);
    if (!isNaN(intensityRaw)) {
      if (analysis.intent === 'full') {
        analysis.denoise = parseFloat((0.75 + (intensityRaw / 100) * 0.25).toFixed(2));
      } else {
        analysis.denoise = parseFloat((0.40 + (intensityRaw / 100) * 0.60).toFixed(2));
      }
    }

    // If object mode + mask provided, use inpainting workflow
    if (analysis.intent === 'object' && maskFile) {
      if (objectFile) {
        analysis.workflow = 'inpaint_ipadapter'; // mask + reference image
      } else {
        analysis.workflow = 'inpaint'; // mask only, text-guided
      }
      analysis.denoise = 1.0;
    } else if (analysis.intent === 'object' && objectFile) {
      analysis.workflow = 'ipadapter'; // no mask, style transfer only
    }
    console.log(`[generate] Intent: ${analysis.intent} | Workflow: ${analysis.workflow} | Denoise: ${analysis.denoise}`);

    await uploadToComfy(file.path, 'input_room.png');
    if (objectFile) await uploadToComfy(objectFile.path, 'input_object.png');
    if (maskFile) await uploadToComfy(maskFile.path, 'input_mask.png');

    const workflow = buildWorkflow(
      analysis.workflow,
      analysis.enhancedPrompt,
      analysis.denoise,
      analysis.controlnetStrength
    );

    const submitRes = await fetch(`${COMFY_URL}/prompt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: workflow })
    });

    const submitData = await submitRes.json();
    if (!submitData.prompt_id) throw new Error('ComfyUI rejected the prompt: ' + JSON.stringify(submitData));

    const images = await waitForResult(submitData.prompt_id);
    fs.unlinkSync(file.path);
    if (objectFile) fs.unlinkSync(objectFile.path);

    const imageUrls = images.map(img =>
      `${COMFY_URL}/view?filename=${img.filename}&subfolder=${img.subfolder}&type=${img.type}`
    );

    res.json({
      success: true,
      images: imageUrls,
      analysis: {
        intent: analysis.intent,
        label: analysis.label,
        denoise: analysis.denoise,
        workflow: analysis.workflow
      }
    });

  } catch (err) {
    console.error('[generate error]', err);
    res.status(500).json({ error: err.message });
  }
});

// ──────────────────────── POST /inpaint ────────────────────────

app.post('/inpaint', upload.fields([{ name: 'image' }, { name: 'mask' }]), async (req, res) => {
  try {
    const { prompt, roomType = 'Living Room' } = req.body;
    const imageFile = req.files['image']?.[0];
    const maskFile = req.files['mask']?.[0];

    if (!imageFile || !maskFile || !prompt) return res.status(400).json({ error: 'Image, mask and prompt required' });

    await uploadToComfy(imageFile.path, 'input_room.png');
    await uploadToComfy(maskFile.path, 'input_mask.png');

    const workflow = loadWorkflow('inpainting');
    const enhancedPrompt = `${prompt}, ${roomType.toLowerCase()}, interior design, professional photography, seamless, high quality`;
    if (workflow['2']) workflow['2'].inputs.text = enhancedPrompt;
    if (workflow['6']) workflow['6'].inputs.seed = Math.floor(Math.random() * 999999999);

    const submitRes = await fetch(`${COMFY_URL}/prompt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: workflow })
    });

    const { prompt_id } = await submitRes.json();
    const images = await waitForResult(prompt_id);

    fs.unlinkSync(imageFile.path);
    fs.unlinkSync(maskFile.path);

    const imageUrls = images.map(img =>
      `${COMFY_URL}/view?filename=${img.filename}&subfolder=${img.subfolder}&type=${img.type}`
    );

    res.json({ success: true, images: imageUrls });

  } catch (err) {
    console.error('[inpaint error]', err);
    res.status(500).json({ error: err.message });
  }
});

// ──────────────────────── Designs API ────────────────────────

app.get('/designs', (req, res) => {
  const rows = db.prepare('SELECT * FROM designs ORDER BY createdAt DESC').all();
  res.json(rows);
});

app.post('/designs', (req, res) => {
  const { name, style, room, date, image, originalImage, prompt } = req.body;
  if (!image) return res.status(400).json({ error: 'image required' });

  // Save originalImage base64 to disk — keeps DB lean
  let origRef = null;
  if (originalImage && originalImage.startsWith('data:')) {
    const ext = originalImage.split(';')[0].split('/')[1] || 'png';
    const fname = `orig_${Date.now()}.${ext}`;
    const designsDir = path.join(__dirname, '..', 'ComfyUI', 'output', 'designs');
    fs.mkdirSync(designsDir, { recursive: true });
    fs.writeFileSync(path.join(designsDir, fname), Buffer.from(originalImage.split(',')[1], 'base64'));
    origRef = `http://localhost:3001/design_assets/${fname}`;
  } else {
    origRef = originalImage || null;
  }

  const stmt = db.prepare(
    'INSERT INTO designs (name, style, room, date, image, originalImage, prompt) VALUES (?,?,?,?,?,?,?)'
  );
  const info = stmt.run(
    name || room || 'Design', style || null, room || null,
    date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    image, origRef, prompt || null
  );
  res.json({ success: true, id: info.lastInsertRowid });
});

app.delete('/designs/:id', (req, res) => {
  db.prepare('DELETE FROM designs WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.delete('/designs', (req, res) => {
  db.prepare('DELETE FROM designs').run();
  res.json({ success: true });
});

// ──────────────────────── Health check ────────────────────────

app.get('/health', (_, res) => res.json({ status: 'ok', comfy: COMFY_URL }));

app.listen(3001, () => console.log('Backend running on http://localhost:3001'));
