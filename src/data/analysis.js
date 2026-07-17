// API key should be set via environment variable VITE_OPENROUTER_KEY
const OR_KEY = import.meta.env.VITE_OPENROUTER_KEY || ''
const MODEL  = 'anthropic/claude-sonnet-4-5'

const DEMO_RESULTS = [
  { type: 'T-Shirt', brand: 'H&M', color: 'Navy Blue', material: 'Cotton', size: 'M', condition: 'Good', conditionDetail: 'Minor fading, no visible damage', confidence: { type: 0.97, brand: 0.88, color: 0.99, material: 0.85, size: 0.72, condition: 0.91 } },
  { type: 'Jeans', brand: "Levi's", color: 'Indigo', material: 'Denim / Cotton', size: '32', condition: 'Fair', conditionDetail: 'Light wear, small scuff on knee', confidence: { type: 0.99, brand: 0.95, color: 0.97, material: 0.93, size: 0.68, condition: 0.84 } },
  { type: 'Kurta', brand: 'FabIndia', color: 'Cream', material: 'Cotton', size: 'L', condition: 'Excellent', conditionDetail: 'Like new, no signs of wear', confidence: { type: 0.94, brand: 0.71, color: 0.98, material: 0.89, size: 0.75, condition: 0.96 } },
  { type: 'Dress', brand: 'Zara', color: 'Black', material: 'Polyester', size: 'S', condition: 'Excellent', conditionDetail: 'Like new, minimal use', confidence: { type: 0.98, brand: 0.86, color: 0.99, material: 0.81, size: 0.77, condition: 0.94 } },
  { type: 'Jacket', brand: 'Unknown', color: 'Olive Green', material: 'Polyester Blend', size: 'L', condition: 'Damaged', conditionDetail: 'Torn lining, broken zipper', confidence: { type: 0.96, brand: 0.12, color: 0.95, material: 0.78, size: 0.70, condition: 0.93 } },
  { type: 'Saree', brand: 'Unknown', color: 'Red & Gold', material: 'Silk Blend', size: 'Free', condition: 'Good', conditionDetail: 'Well maintained, minor fold creases', confidence: { type: 0.95, brand: 0.10, color: 0.98, material: 0.82, size: 0.90, condition: 0.88 } },
]

async function blobToBase64(url) {
  const res = await fetch(url)
  const blob = await res.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result.split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

const PROMPT = `You are analysing a garment for a clothing disposal app. Look carefully at the image and return ONLY a JSON object — no markdown, no explanation, just raw JSON.

{
  "type": "garment type e.g. T-Shirt / Jeans / Kurta / Dress / Jacket / Saree / Blazer / Shorts",
  "brand": "brand name if visible on label or logo, else Unknown",
  "color": "primary color(s)",
  "material": "fabric / material e.g. Cotton / Denim / Polyester / Silk",
  "size": "size if label visible, else Unknown",
  "condition": "one of: Excellent | Good | Fair | Damaged",
  "conditionDetail": "one sentence describing visible wear, damage, or cleanliness",
  "confidence": {
    "type": 0.0,
    "brand": 0.0,
    "color": 0.0,
    "material": 0.0,
    "size": 0.0,
    "condition": 0.0
  }
}

Condition guide: Excellent = like new, no wear. Good = minor fading/light use. Fair = visible wear but wearable. Damaged = torn/stained/broken.
Confidence is 0–1 float for how certain you are of each field.`

export async function analyzeGarment(imageUrl) {
  // Demo garments — no real image
  if (imageUrl.startsWith('demo:')) {
    await new Promise(r => setTimeout(r, 3200))
    const result = DEMO_RESULTS[Math.floor(Math.random() * DEMO_RESULTS.length)]
    return { ...result, imageUrl, analyzedAt: new Date().toISOString(), isSimulated: true }
  }

  // Real image — call Claude via OpenRouter
  const base64 = await blobToBase64(imageUrl)
  const mimeType = base64.startsWith('/9j') ? 'image/jpeg' : 'image/png'

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OR_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': window.location.origin,
      'X-Title': 'Reloop',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 512,
      messages: [{
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } },
          { type: 'text', text: PROMPT },
        ],
      }],
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    console.error('OpenRouter error:', err)
    // Graceful fallback to simulated
    const result = DEMO_RESULTS[Math.floor(Math.random() * DEMO_RESULTS.length)]
    return { ...result, imageUrl, analyzedAt: new Date().toISOString(), isSimulated: true }
  }

  const data = await res.json()
  const text = data.choices?.[0]?.message?.content || '{}'

  let parsed
  try {
    // Strip any accidental markdown fences
    const clean = text.replace(/```json|```/g, '').trim()
    parsed = JSON.parse(clean)
  } catch {
    console.error('Parse error:', text)
    const result = DEMO_RESULTS[Math.floor(Math.random() * DEMO_RESULTS.length)]
    return { ...result, imageUrl, analyzedAt: new Date().toISOString(), isSimulated: true }
  }

  return { ...parsed, imageUrl, analyzedAt: new Date().toISOString(), isSimulated: false }
}

export const conditionColor = c => ({ Excellent: '#16A34A', Good: '#2563EB', Fair: '#D97706', Damaged: '#DC2626' }[c] || '#6B7570')
export const conditionEmoji = c => ({ Excellent: '✨', Good: '👍', Fair: '🔸', Damaged: '🔧' }[c] || '•')
