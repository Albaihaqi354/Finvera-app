/**
 * cn — tiny clsx-like class name combiner (no external dependency).
 * Accepts strings, numbers, arrays, and { className: boolean } objects.
 *
 * Example: cn("a", isActive && "b", { "c": cond }, ["d", null]) // "a b c d"
 */
export function cn(...args) {
  const out = []
  for (const arg of args) {
    if (arg === false || arg == null) continue
    if (typeof arg === 'string' || typeof arg === 'number') {
      const s = String(arg)
      if (s) out.push(s)
    } else if (Array.isArray(arg)) {
      const s = cn(...arg)
      if (s) out.push(s)
    } else if (typeof arg === 'object') {
      for (const key in arg) {
        if (arg[key]) out.push(key)
      }
    }
  }
  return out.join(' ')
}

export default cn
