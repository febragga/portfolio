export const paper = Object.freeze({
  min: 1.5, max: 17, sheet: 0.2, cover: 2.2, lateral: 0.84, drop: 0.52,
})

// First left and final right are the boards' inner faces. Each other
// right face turns onto the following left face, including continuations.
export function binding(pages) {
  const positions = []
  let leaves = 0
  for (let i = 0; i < pages.length; i++) {
    if (i && pages[i].side === 'left' && pages[i - 1].side === 'right') leaves++
    positions.push(leaves)
  }
  const step = Math.min(paper.sheet, (paper.max - paper.min) / Math.max(1, leaves))
  return { positions, leaves, step }
}

export function thickness({ leaves, step }, position) {
  return [paper.min + step * position, paper.min + step * (leaves - position)]
}

export function paintVolume(stacks, model, position) {
  const depths = thickness(model, position)
  stacks.forEach((stack, i) => {
    const d = depths[i]
    stack.style.transform = `translate3d(${(i ? 1 : -1) * paper.lateral * d}px,${paper.drop * d}px,0)`
  })
}

// Stable clearance on both sides, even when one stack is empty.
export const clearance = {
  x: Math.ceil(paper.max * paper.lateral + paper.cover + 2),
  y: Math.ceil(paper.max * paper.drop + paper.cover + 2),
}
