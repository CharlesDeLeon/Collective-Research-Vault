// One-shot suppression for route transitions triggered by an in-page control
// that already animates itself (the gallery RubberSegment). The flag is bound
// to the destination location.key so StrictMode's double render is harmless.
let pendingKey = null
let claimedKey = null

export function skipNextPageAnimation() {
  pendingKey = 'pending'
}

export function shouldSkipPageAnimation(key) {
  if (!key) return false
  if (pendingKey === 'pending') {
    pendingKey = null
    claimedKey = key
    return true
  }
  return claimedKey === key
}
