// A few newer JavaScript helpers that old phones' web views lack (an Android 11 phone on Chrome 90 crashed on
// Trips and on navigation). Imported first, so the app's libraries have them too. The map's workers load this same file
// by itself (detailedMap.js), so it has no imports or exports.
function at(i) {
  const n = Math.trunc(i) || 0, k = n < 0 ? this.length + n : n
  return k < 0 || k >= this.length ? undefined : this[k]
}
const add = (obj, name, value) => obj[name] || Object.defineProperty(obj, name, { value, writable: true, configurable: true })
add(Array.prototype, 'at', at)
add(String.prototype, 'at', at)
add(Object, 'hasOwn', (o, k) => Object.prototype.hasOwnProperty.call(o, k))
add(Array.prototype, 'findLast', function (fn, self) {
  for (let i = this.length - 1; i >= 0; i--) if (fn.call(self, this[i], i, this)) return this[i]
})
add(Array.prototype, 'findLastIndex', function (fn, self) {
  for (let i = this.length - 1; i >= 0; i--) if (fn.call(self, this[i], i, this)) return i
  return -1
})
add(globalThis, 'structuredClone', (x) => (x === undefined ? x : JSON.parse(JSON.stringify(x)))) // (plain data is all the app clones)
