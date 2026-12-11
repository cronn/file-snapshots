/**
 * Creates an object without prototype, so that a `__proto__` key is stored as
 * an own property instead of invoking the `Object.prototype.__proto__` setter.
 */
export function createRecord(): Record<string, unknown> {
  return Object.create(null) as Record<string, unknown>;
}
