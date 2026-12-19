/**
 * AvnoraMobile Core - Screen & Navigation Test Helper
 */
import assert from 'node:assert/strict';

export async function testScreen(router, path, assertions = {}) {
  const result = await router.navigate(path, assertions.params || {});
  if (assertions.title !== undefined) {
    assert.equal(result?.title, assertions.title);
  }
  if (assertions.current !== undefined) {
    assert.equal(router.current, assertions.current);
  }
  return result;
}
