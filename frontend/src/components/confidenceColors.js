/**
 * Confidence color coding utility.
 * Shared by PredictionRow, ExtractedGlyphs, and confidence bars.
 *
 * Thresholds:
 *   90%+      → #C9A84C gold with glow shadow
 *   70–90%    → #E8D5B0 normal text
 *   50–70%    → #8B7355 sand muted
 *   Below 50% → rgba(239, 68, 68, 0.7) red with ⚠ icon
 */

export function getConfidenceColor(confidence) {
  const pct = confidence * 100

  if (pct >= 90) {
    return {
      text: '#C9A84C',
      bar: 'linear-gradient(90deg, #9A7A34, #C9A84C, #D4B85C)',
      shadow: '0 0 8px rgba(201, 168, 76, 0.4)',
      icon: '',
    }
  }
  if (pct >= 70) {
    return {
      text: '#E8D5B0',
      bar: 'linear-gradient(90deg, #B89A60, #E8D5B0)',
      shadow: '',
      icon: '',
    }
  }
  if (pct >= 50) {
    return {
      text: '#8B7355',
      bar: 'linear-gradient(90deg, #6B5B45, #8B7355)',
      shadow: '',
      icon: '',
    }
  }
  return {
    text: 'rgba(239, 68, 68, 0.7)',
    bar: 'linear-gradient(90deg, rgba(239, 68, 68, 0.4), rgba(239, 68, 68, 0.7))',
    shadow: '',
    icon: '⚠ ',
  }
}

export function getConfidenceBarGradient(confidence) {
  return getConfidenceColor(confidence).bar
}
