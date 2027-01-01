'use strict'

window.downloadPracticeQuestion = async function ({ subject, paper, label, question, steps }) {
  const { PDFDocument, PageSizes } = await import('./vendor/pdf-lib.esm.min.js')
  const pdf = await PDFDocument.create()
  const title = `${paper}・${subject}・${label}`
  pdf.setTitle(title)

  const width = 1488
  const height = 2104
  const margin = 100
  const contentWidth = width - margin * 2
  const contentTop = 246
  const contentBottom = height - 132
  const font = '"PingFang TC", "Noto Sans CJK TC", "Microsoft JhengHei", sans-serif'
  const pages = []
  let canvas
  let context
  let cursor

  function text(value, x, y, size = 40, weight = 400) {
    context.font = `${weight} ${size}px ${font}`
    context.fillText(value, x, y)
  }

  function newPage(section) {
    canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    context = canvas.getContext('2d', { alpha: false })
    context.fillStyle = '#fff'
    context.fillRect(0, 0, width, height)
    context.fillStyle = '#171717'
    context.textBaseline = 'top'
    text(title, margin, 94, 34, 600)
    text(section, margin, 151, 52, 700)
    context.fillRect(margin, 220, contentWidth, 3)
    cursor = contentTop
    pages.push(canvas)
  }

  function wrap(value, maxWidth) {
    context.font = `400 40px ${font}`
    const lines = []
    let line = ''
    for (const character of value) {
      if (line && context.measureText(line + character).width > maxWidth) {
        lines.push(line)
        line = ''
      }
      line += character
    }
    if (line) lines.push(line)
    return lines
  }

  function paragraph(value, number) {
    const indent = number ? 65 : 0
    const lines = wrap(value, contentWidth - indent)
    if (cursor > contentTop && cursor + lines.length * 58 > contentBottom) newPage('答案與解析')
    if (number) text(`${number}.`, margin, cursor)
    for (const line of lines) {
      if (cursor + 58 > contentBottom) newPage('答案與解析')
      text(line, margin + indent, cursor)
      cursor += 58
    }
    cursor += 28
  }

  async function addImage(path, caption) {
    const image = new Image()
    image.src = path
    await image.decode()
    const captionHeight = caption ? 56 : 0
    const scale = Math.min(contentWidth / image.naturalWidth,
      (contentBottom - contentTop - captionHeight) / image.naturalHeight)
    const imageWidth = Math.floor(image.naturalWidth * scale)
    const imageHeight = Math.floor(image.naturalHeight * scale)
    if (cursor + captionHeight + imageHeight > contentBottom) newPage('題目')
    if (caption) text(caption, margin, cursor, 34, 600)
    context.drawImage(image, margin + (contentWidth - imageWidth) / 2, cursor + captionHeight, imageWidth, imageHeight)
    cursor += captionHeight + imageHeight + 26
  }

  newPage('題目')
  for (const [index, image] of (question.passage ?? []).entries()) {
    await addImage(image, index ? '' : '題組閱讀材料')
  }
  for (const [index, image] of question.images.entries()) {
    await addImage(image, index === 0 && question.passage?.length ? '本題' : '')
  }

  newPage('答案與解析')
  if (question.kind === 'choice') {
    paragraph(question.allCredit ? `官方一律給分，參考答案為 ${question.answer}。` : `正確答案為 ${question.answer}。`)
  }
  steps.forEach((step, index) => paragraph(step, index + 1))

  for (const [index, pageCanvas] of pages.entries()) {
    context = pageCanvas.getContext('2d')
    text(`${index + 1} / ${pages.length}`, margin, height - 94, 30)
    const jpeg = await new Promise((resolve, reject) => {
      pageCanvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Unable to render the PDF page')), 'image/jpeg', 0.93)
    })
    const page = pdf.addPage(PageSizes.A4)
    const image = await pdf.embedJpg(await jpeg.arrayBuffer())
    page.drawImage(image, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() })
  }
  const blob = new Blob([await pdf.save()], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${title}.pdf`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
