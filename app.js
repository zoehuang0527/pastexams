'use strict'

const { papers, topics, questions } = window.examBank
const explanationVideos = window.explanationVideos ?? {}
const writtenSolutions = window.writtenSolutions ?? {}
const get = id => document.getElementById(id)
const controls = Object.fromEntries(['exam', 'paper', 'number', 'topic'].map(id => [id, get(id)]))
const attempts = new Map()
let mode = 'year'
let selectedId = ''
let matches = []

function questionLabel(question) {
  return question.kind === 'written' ? `非選第 ${question.number} 題` : `第 ${question.number} 題`
}

function setOptions(select, firstLabel, options) {
  const value = select.value
  select.replaceChildren(new Option(firstLabel, ''), ...options.map(([key, name]) => new Option(name, key)))
  if (options.some(([key]) => key === value)) select.value = value
}

function filterQuestions({ keepQuestion = false } = {}) {
  const examQuestions = questions.filter(question => !controls.exam.value || question.exam === controls.exam.value)
  const examPapers = Object.entries(papers).filter(([, paper]) => !controls.exam.value || paper.exam === controls.exam.value)
  setOptions(controls.paper, '所有年份與場次', examPapers.map(([key, paper]) => [key, paper.title]))

  const yearQuestions = examQuestions.filter(question => !controls.paper.value || question.paper === controls.paper.value)
  const distinctNumbers = new Map(yearQuestions.map(question => [`${question.kind}-${question.number}`, question]))
  const sortedNumbers = [...distinctNumbers].sort(([, a], [, b]) => a.kind.localeCompare(b.kind) || a.number - b.number)
  setOptions(controls.number, '所有題號', sortedNumbers.map(([key, question]) => [key, questionLabel(question)]))

  const availableTopics = new Set(examQuestions.flatMap(question => question.topics))
  const topicOptions = Object.entries(topics).filter(([key]) => availableTopics.has(key))
  setOptions(controls.topic, '所有知識點', topicOptions)

  matches = mode === 'year'
    ? yearQuestions.filter(question => !controls.number.value || `${question.kind}-${question.number}` === controls.number.value)
    : examQuestions.filter(question => !controls.topic.value || question.topics.includes(controls.topic.value))

  if (!keepQuestion || !matches.some(question => question.id === selectedId)) selectedId = matches[0]?.id ?? ''
  render()
}

function setMode(value) {
  mode = value
  get('by-year').setAttribute('aria-pressed', String(mode === 'year'))
  get('by-topic').setAttribute('aria-pressed', String(mode === 'topic'))
  get('year-fields').hidden = mode !== 'year'
  get('topic-fields').hidden = mode !== 'topic'
}

function explanationPanel(question) {
  const course = explanationVideos[question.paper]
  const video = course?.videos[question.number - 1]
  const steps = writtenSolutions[question.id]
  const panel = document.createElement('section')
  panel.className = 'explanation'
  panel.hidden = true
  panel.id = 'answer-explanation'

  return {
    panel,
    show(visible) {
      if (panel.hidden === !visible) return
      panel.hidden = !visible
      panel.replaceChildren()
      if (!visible) return

      const title = document.createElement('h4')
      title.id = 'explanation-title'
      title.textContent = steps || video ? '本題詳解' : '本題參考答案'
      panel.setAttribute('aria-labelledby', title.id)
      panel.append(title)

      if (steps) {
        const stepsTitle = document.createElement('h5')
        stepsTitle.textContent = '解題步驟'
        const list = document.createElement('ol')
        list.className = 'solution-steps'
        for (const step of steps) {
          const item = document.createElement('li')
          item.textContent = step
          list.append(item)
        }
        panel.append(stepsTitle, list)
      }

      if (video) {
        const videoTitle = document.createElement('h5')
        videoTitle.textContent = '影片詳解'
        const player = document.createElement('iframe')
        player.src = `https://www.youtube-nocookie.com/embed/${video}`
        player.title = `${papers[question.paper].title} ${questionLabel(question)}影片詳解`
        player.referrerPolicy = 'strict-origin-when-cross-origin'
        player.allowFullscreen = true
        player.allow = 'encrypted-media; picture-in-picture'
        player.loading = 'lazy'
        panel.append(videoTitle, player)
      }

      const source = document.createElement('a')
      source.href = video
        ? `https://www.junyiacademy.org/video/${video}?parent-topic-id=${course.course}`
        : papers[question.paper].solutions
      source.textContent = video ? '在均一教育平台開啟本題詳解 ↗' : '查看官方參考答案 ↗'
      source.target = '_blank'
      source.rel = 'noopener'
      panel.append(source)
    }
  }
}

function answerArea(question, target) {
  const attempt = attempts.get(question.id) ?? {}
  attempts.set(question.id, attempt)

  if (question.kind === 'written') {
    const label = document.createElement('label')
    label.htmlFor = 'work'
    label.textContent = '寫下解題過程'
    const work = document.createElement('textarea')
    work.id = 'work'
    work.value = attempt.work ?? ''
    work.addEventListener('input', () => { attempt.work = work.value })
    const guide = document.createElement('p')
    guide.append('完成後可核對')
    const link = document.createElement('a')
    link.href = papers[question.paper].solutions
    link.target = '_blank'
    link.rel = 'noopener'
    link.textContent = '官方參考答案 ↗'
    guide.append(link)
    target.append(label, work, guide)
    return
  }

  const fieldset = document.createElement('fieldset')
  const legend = document.createElement('legend')
  legend.textContent = '選擇你的答案'
  const options = document.createElement('div')
  options.className = 'answer-options'
  const check = document.createElement('button')
  check.type = 'button'
  check.className = 'answer-action'
  check.textContent = '核對答案'
  check.disabled = !attempt.choice
  const feedback = document.createElement('p')
  feedback.className = 'feedback'
  feedback.setAttribute('role', 'status')
  const explanation = explanationPanel(question)

  function showFeedback() {
    const correct = attempt.choice === question.answer
    const incorrect = Boolean(attempt.checked && !correct)
    feedback.textContent = attempt.checked ? (correct ? '答對了！' : `正確答案是 ${question.answer}，下方有本題的解題資源。`) : ''
    feedback.classList.toggle('incorrect', incorrect)
    explanation.show(incorrect)
  }

  for (const letter of 'ABCD') {
    const label = document.createElement('label')
    label.className = 'option'
    const radio = document.createElement('input')
    radio.type = 'radio'
    radio.name = 'choice'
    radio.value = letter
    radio.checked = attempt.choice === letter
    const text = document.createElement('span')
    text.textContent = letter
    radio.addEventListener('change', () => {
      attempt.choice = letter
      attempt.checked = false
      check.disabled = false
      showFeedback()
    })
    label.append(radio, text)
    options.append(label)
  }

  check.addEventListener('click', () => {
    attempt.checked = true
    showFeedback()
  })

  fieldset.append(legend, options)
  target.append(fieldset, check, feedback, explanation.panel)
  showFeedback()
}

function openQuestion(id, focusTitle = false) {
  selectedId = id
  render()
  if (focusTitle) {
    const title = get('active-question-title')
    title.tabIndex = -1
    title.focus()
    title.closest('article').scrollIntoView({ block: 'nearest' })
  }
}

function renderIndex() {
  const list = get('question-list')
  list.replaceChildren()
  if (!matches.length) {
    list.textContent = '沒有符合條件的題目。'
    return
  }
  for (const [paperId, group] of Map.groupBy(matches, question => question.paper)) {
    const section = document.createElement('section')
    section.className = 'index-group'
    const title = document.createElement('h3')
    title.textContent = papers[paperId].title
    const grid = document.createElement('div')
    grid.className = 'index-grid'
    for (const question of group) {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = question.kind === 'written' ? `非選 ${question.number}` : question.number
      button.classList.toggle('written', question.kind === 'written')
      button.setAttribute('aria-label', `${title.textContent} ${questionLabel(question)}`)
      if (question.id === selectedId) button.setAttribute('aria-current', 'true')
      button.addEventListener('click', () => openQuestion(question.id, true))
      grid.append(button)
    }
    section.append(title, grid)
    list.append(section)
  }
}

function render() {
  const index = matches.findIndex(question => question.id === selectedId)
  const question = matches[index]
  get('summary').textContent = `共 ${matches.length} 題`
  get('position').textContent = question ? `${index + 1} / ${matches.length}` : ''
  get('previous').disabled = index <= 0
  get('next').disabled = index < 0 || index >= matches.length - 1
  const target = get('question')
  renderIndex()
  if (!question) {
    target.textContent = '沒有符合條件的試題，請試著調整篩選。'
    return
  }

  const paper = papers[question.paper]
  const fragment = get('question-template').content.cloneNode(true)
  fragment.querySelector('.paper-title').textContent = paper.title
  fragment.querySelector('h3').textContent = questionLabel(question)
  const sourceLink = fragment.querySelector('.source-link')
  sourceLink.href = paper.source
  if (paper.exam === 'bct') sourceLink.textContent = '官方題本 ZIP ↗'
  const content = fragment.querySelector('.question-content')
  const zoom = fragment.querySelector('.zoom')
  zoom.addEventListener('click', () => {
    const expanded = content.classList.toggle('zoomed')
    zoom.setAttribute('aria-pressed', String(expanded))
    zoom.textContent = expanded ? '縮回題面' : '放大題面'
    if (expanded) {
      content.tabIndex = 0
      content.setAttribute('role', 'region')
      content.setAttribute('aria-label', '放大的題面')
    } else {
      content.removeAttribute('tabindex')
      content.removeAttribute('role')
      content.removeAttribute('aria-label')
      content.scrollLeft = 0
    }
  })
  question.images.forEach((path, imageIndex) => {
    const image = document.createElement('img')
    image.src = path
    image.alt = question.images.length > 1
      ? `${questionLabel(question)}題面（${imageIndex + 1}/${question.images.length}）`
      : `${questionLabel(question)}原卷題面與附圖`
    content.append(image)
  })
  answerArea(question, fragment.querySelector('.answer'))
  const links = fragment.querySelector('.topic-links')
  for (const key of question.topics) {
    const chip = document.createElement('button')
    chip.type = 'button'
    chip.textContent = topics[key]
    chip.addEventListener('click', () => {
      setMode('topic')
      controls.topic.value = key
      filterQuestions({ keepQuestion: true })
      controls.topic.focus()
    })
    links.append(chip)
  }
  target.replaceChildren(fragment)
}

get('by-year').addEventListener('click', () => { setMode('year'); filterQuestions() })
get('by-topic').addEventListener('click', () => { setMode('topic'); filterQuestions() })
controls.exam.addEventListener('change', () => { controls.paper.value = ''; controls.number.value = ''; filterQuestions() })
controls.paper.addEventListener('change', () => { controls.number.value = ''; filterQuestions() })
controls.number.addEventListener('change', () => filterQuestions())
controls.topic.addEventListener('change', () => filterQuestions())
get('reset').addEventListener('click', () => {
  for (const control of Object.values(controls)) control.value = ''
  filterQuestions()
})
get('previous').addEventListener('click', () => {
  const previous = matches[matches.findIndex(question => question.id === selectedId) - 1]
  if (previous) openQuestion(previous.id)
})
get('next').addEventListener('click', () => {
  const next = matches[matches.findIndex(question => question.id === selectedId) + 1]
  if (next) openQuestion(next.id)
})

filterQuestions()
