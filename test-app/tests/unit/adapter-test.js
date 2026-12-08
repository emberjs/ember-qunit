import { module, test } from 'qunit';
import { QUnitAdapter, nonTestDoneCallback } from 'ember-qunit';
import patchAssert from './utils/patch-assert-helper';

const NATIVE_PROMISE = Promise;

import { Promise } from 'rsvp';

/**
 * With the `EMBER_DROP_CLASSIC_FEATURES` build flag, the adapter is a
 * plain class with no `create()`.
 */
function createAdapter() {
  return typeof QUnitAdapter.create === 'function'
    ? QUnitAdapter.create()
    : new QUnitAdapter();
}

module('QUnitAdapter');

test('asyncStart waits for asyncEnd to finish a test', function (assert) {
  assert.expect(1);
  const adapter = createAdapter();

  adapter.asyncStart();
  setTimeout(function () {
    assert.ok(true);
    adapter.asyncEnd();
  }, 50);
});

test('asyncStart waits for equal numbers of asyncEnd to finish a test', function (assert) {
  assert.expect(1);
  const adapter = createAdapter();

  adapter.asyncStart();
  adapter.asyncStart();
  adapter.asyncEnd();

  setTimeout(function () {
    assert.ok(true);
    adapter.asyncEnd();
  }, 50);
});

test('asyncStart should handle skipped tests that has no assert', function (assert) {
  assert.expect(2);
  let FakeQUnitWithoutAssert = {
    config: {
      current: {},
    },
  };

  const adapter = createAdapter();
  adapter.qunit = FakeQUnitWithoutAssert;

  adapter.asyncStart();
  assert.strictEqual(adapter.doneCallbacks.length, 1);
  assert.deepEqual(adapter.doneCallbacks, [
    {
      test: FakeQUnitWithoutAssert.config.current,
      done: nonTestDoneCallback,
    },
  ]);
});

module('QUnitAdapter - Balanced async with native Promise', function () {
  const adapter = createAdapter();

  test('asyncStart invoked', function (assert) {
    assert.expect(1);
    adapter.asyncStart();

    assert.ok(true);

    patchAssert(assert);
    return NATIVE_PROMISE.reject('trolol');
  });

  test('asyncEnd invoked', function (assert) {
    assert.ok(true, 'fired!');
    setTimeout(() => {
      adapter.asyncEnd();
    });
  });
});

module('QUnitAdapter - Balanced async with RSVP.Promise', function () {
  const adapter = createAdapter();

  test('asyncStart invoked', function (assert) {
    assert.expect(1);
    adapter.asyncStart();

    assert.ok(true);

    patchAssert(assert);
    return Promise.reject('trolol');
  });

  test('asyncEnd invoked', function (assert) {
    assert.ok(true, 'fired!');
    setTimeout(() => {
      adapter.asyncEnd();
    });
  });
});
