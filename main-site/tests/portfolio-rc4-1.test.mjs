import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPortfolioDocument, buildSpreadsFromDocument } from '../lib/portfolio/index.js'
import { binding, thickness, paper, clearance } from '../app/components/portfolio/magazine/book-volume.js'

test('RC4.1 · inside boards, printed faces and turns agree in both cameras', () => {
  const spreads = buildSpreadsFromDocument(buildPortfolioDocument({ locale: 'pt' }))
  const model = binding(spreads.flatMap(s => s.pages))
  assert.equal(model.leaves, spreads.length - 1)
  for (const spread of spreads) {
    assert.equal(model.positions[spread.pageLeft - 1], spread.spreadIndex)
    assert.equal(model.positions[spread.pageRight - 1], spread.spreadIndex)
  }
  assert.deepEqual(thickness(model, 0), thickness(model, model.leaves).reverse())
})

test('RC4.1 · fractional transfer conserves paper, even for compressed volumes', () => {
  for (const length of [2, 12, 2000]) {
    const model = binding(Array.from({ length }, (_, i) => ({ side: i % 2 ? 'right' : 'left' })))
    const total = thickness(model, 0).reduce((a, b) => a + b)
    for (const fraction of [0, 0.125, 0.5, 0.75, 1]) {
      const [left, right] = thickness(model, fraction * model.leaves)
      assert.ok(Math.abs(total - left - right) < 1e-9)
      assert.ok(left >= paper.min && right <= paper.max)
      assert.ok(left * paper.lateral + paper.cover < clearance.x)
      assert.ok(right * paper.drop + paper.cover < clearance.y)
    }
  }
})
