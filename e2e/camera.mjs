export async function canvasPoint(page) {
  const canvas = page.locator('#viewport canvas')
  await canvas.scrollIntoViewIfNeeded()
  return canvas.evaluate(el => {
    const box = el.getBoundingClientRect()
    for (const row of [.35, .45, .55, .65]) {
      for (const column of [.3, .4, .5, .6, .7]) {
        const x = Math.round(box.x + box.width * column)
        const y = Math.round(box.y + box.height * row)
        if (document.elementFromPoint(x, y) === el) return { x, y }
      }
    }
    throw new Error('Could not reach the canvas through the scene controls.')
  })
}
