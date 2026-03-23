/**
 * Analyzes user prompt + explicit changeType to determine workflow params.
 * changeType (from frontend): 'lighting' | 'style' | 'object' | 'full'
 */

// Per changeType config
const CHANGE_CONFIGS = {
  lighting: {
    workflow: 'depth',
    denoise: 0.75,
    controlnetStrength: 0.60,
    label: 'Lighting adjustment',
    promptPrefix: '',
    promptSuffix: 'photorealistic interior photography, high quality, same furniture same layout'
  },
  style: {
    workflow: 'depth',       // depth locks spatial structure
    denoise: 0.72,
    controlnetStrength: 0.65,
    label: 'Style change',
    promptPrefix: 'same room structure, same furniture positions, change only colors and materials,',
    promptSuffix: 'interior design, professional photography, high quality, 8k, photorealistic'
  },
  object: {
    workflow: 'depth',
    denoise: 0.85,
    controlnetStrength: 0.45,
    label: 'Object modification',
    promptPrefix: 'same room same layout same furniture except for the specific object being changed,',
    promptSuffix: 'interior design, seamless integration, professional photography, high quality, photorealistic, 8k'
  },
  full: {
    workflow: 'img2img',  // no ControlNet — allows full furniture/layout changes
    denoise: null,        // dynamically calculated from prompt
    controlnetStrength: 0, // unused for img2img
    label: 'Full redesign',
    promptPrefix: 'completely redesigned interior, all new furniture, new decor, new color scheme, new layout,',
    promptSuffix: 'interior design, professional photography, high quality, 8k, photorealistic, keep same room walls and ceiling structure'
  }
};

// Style expansion map — converts vague style words into rich interior design descriptions
const STYLE_EXPANSIONS = {
  japanese:   'Japanese wabi-sabi interior, low wooden furniture, tatami-style floor, shoji screen panels, bamboo accents, neutral earth tones, zen minimalism, bonsai plant, paper lanterns',
  scandinavian: 'Scandinavian hygge interior, light birch wood, white walls, cozy textiles, minimalist furniture, neutral palette, natural light, linen cushions, simple clean lines',
  industrial:  'industrial loft interior, exposed brick wall, dark metal frames, concrete floor, Edison bulb lighting, leather sofa, raw wood accents, urban aesthetic',
  bohemian:   'bohemian eclectic interior, layered colorful rugs, macrame wall art, rattan furniture, warm earthy tones, plants everywhere, mixed patterns, cozy and relaxed',
  luxury:     'luxury high-end interior, marble surfaces, gold accents, velvet upholstery, crystal chandelier, rich jewel tones, designer furniture, opulent and sophisticated',
  modern:     'modern contemporary interior, clean lines, neutral palette, sleek furniture, minimal decor, open space, geometric shapes, monochrome with accent colors',
  coastal:    'coastal beach house interior, white and blue palette, natural linen, driftwood accents, woven textures, light airy feel, nautical touches, sandy tones',
  traditional: 'traditional classic interior, rich wood furniture, ornate details, warm colors, patterned rugs, antique accents, crown molding, timeless elegant style',
  rustic:     'rustic farmhouse interior, reclaimed wood, stone fireplace, warm amber lighting, plaid textiles, vintage decor, cozy and homey feel',
  mediterranean: 'Mediterranean interior, terracotta tiles, whitewashed walls, arched doorways, mosaic accents, warm ochre and blue tones, wrought iron details',
  dark:       'dark moody interior, deep charcoal walls, dramatic lighting, rich jewel tones, velvet textures, candlelight ambiance, sophisticated and atmospheric',
  minimalist: 'minimalist interior, pure white walls, almost empty space, single statement furniture piece, hidden storage, monochrome palette, zen-like calm',
};

function expandStylePrompt(prompt) {
  const p = prompt.toLowerCase();
  for (const [keyword, expansion] of Object.entries(STYLE_EXPANSIONS)) {
    if (p.includes(keyword)) {
      return `${prompt}, ${expansion}`;
    }
  }
  return prompt;
}
const KEYWORDS = {
  lighting: ['light', 'lighting', 'bright', 'dark', 'warm', 'cool', 'cozy', 'ambient',
    'mood', 'atmosphere', 'glow', 'dim', 'sunlight', 'shadow', 'color temperature',
    'orange', 'yellow light', 'blue light', 'moody', 'dramatic light'],
  style: ['style', 'modern', 'minimal', 'luxury', 'scandinavian', 'industrial',
    'bohemian', 'rustic', 'coastal', 'contemporary', 'classic', 'vintage',
    'decor', 'theme', 'aesthetic', 'wood', 'marble', 'fabric', 'texture'],
  object: ['remove', 'delete', 'erase', 'get rid', 'take out', 'without',
    'replace', 'swap', 'add a', 'put a', 'place a', 'insert'],
  full: ['completely', 'entirely', 'total', 'transform', 'makeover',
    'redesign', 'renovate', 'overhaul', 'change everything', 'redo']
};

function detectIntent(prompt) {
  const p = prompt.toLowerCase();
  const scores = { lighting: 0, style: 0, object: 0, full: 0 };
  for (const [cat, kws] of Object.entries(KEYWORDS)) {
    for (const kw of kws) {
      if (p.includes(kw)) scores[cat]++;
    }
  }
  const top = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
  return top[1] > 0 ? top[0] : 'style';
}

// Estimate denoise for full redesign based on prompt intensity
function calcFullDenoise(prompt) {
  const p = prompt.toLowerCase();
  if (p.includes('slightly') || p.includes('subtle') || p.includes('little')) return 0.80;
  // For img2img without ControlNet, we can push denoise much higher
  if (p.includes('completely') || p.includes('totally') || p.includes('entirely') || p.includes('transform') || p.includes('redesign')) return 0.98;
  // Style-specific — high denoise to actually change furniture
  if (p.includes('traditional') || p.includes('japanese') || p.includes('bohemian') || p.includes('industrial') || p.includes('scandinavian') || p.includes('luxury') || p.includes('coastal') || p.includes('rustic') || p.includes('mediterranean') || p.includes('minimalist') || p.includes('dark')) return 0.95;
  if (p.includes('modern') || p.includes('style') || p.includes('theme')) return 0.92;
  return 0.93; // default full redesign — high by default
}

export function analyzePrompt(prompt, roomType = 'Living Room', changeType = null) {
  // Use explicit selection if provided, otherwise auto-detect
  const intent = changeType || detectIntent(prompt);
  const config = CHANGE_CONFIGS[intent] || CHANGE_CONFIGS.style;

  // Dynamic denoise for full redesign
  const denoise = config.denoise === null ? calcFullDenoise(prompt) : config.denoise;

  // Expand vague style prompts for full/style modes
  const expandedPrompt = (intent === 'full' || intent === 'style') ? expandStylePrompt(prompt) : prompt;

  const roomContext = roomType.toLowerCase();
  const parts = [config.promptPrefix, expandedPrompt, config.promptSuffix, roomContext]
    .filter(Boolean).join(', ');

  return {
    intent,
    workflow: config.workflow,
    denoise,
    controlnetStrength: config.controlnetStrength,
    label: config.label,
    enhancedPrompt: parts
  };
}
