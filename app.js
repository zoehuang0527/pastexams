'use strict'

const { papers, topics, questions, topicCategories = {} } = window.examBank
const explanationVideos = window.explanationVideos ?? {}
const writtenSolutions = window.writtenSolutions ?? {}
const optionFeedback = window.mathOptionFeedback ?? window.readingOptionFeedback ?? {}
const get = id => document.getElementById(id)
const controls = Object.fromEntries(['exam', 'paper', 'number', 'topic'].map(id => [id, get(id)]))
const topicGroup = get('topic-group')
const textbookFilters = window.textbookCurriculum && window.createTextbookFilters?.({
  questions, topics, topicCategories, writtenSolutions, setOptions,
  topic: controls.topic, category: topicGroup, onChange: () => filterQuestions(),
})
const attempts = new Map()
const reviewAttempts = new Map()
const reviewRecords = new Map()
const unsavedReviewIds = new Set()
const choiceQuestions = questions.filter(question => question.kind === 'choice')
const questionsById = new Map(questions.map(question => [question.id, question]))
const reviewKeyPrefix = document.documentElement.dataset.reviewKeyPrefix ?? 'pastexams:wrong-answer:v1:'
let mode = 'year'
let selectedId = ''
let matches = []
let reviewOpen = false
let showCorrected = false
let reviewSession = null
let practiceSelection = ''
let storageUnavailable = false
let projectedQuestions = []
let projectedIndex = 0

function readReviewRecord(id) {
  if (unsavedReviewIds.has(id)) return reviewRecords.get(id)

  let raw
  try {
    raw = localStorage.getItem(reviewKeyPrefix + id)
  } catch {
    storageUnavailable = true
    return reviewRecords.get(id)
  }

  try {
    const record = JSON.parse(raw)
    if (Number.isSafeInteger(record?.wrongCount) && record.wrongCount > 0 && typeof record.corrected === 'boolean') {
      return record
    }
  } catch {
    // A malformed record can be replaced by the next wrong answer.
  }
}

function syncReviewRecord(id) {
  const record = readReviewRecord(id)
  if (record) reviewRecords.set(id, record)
  else reviewRecords.delete(id)
}

async function recordReviewAnswer(id, correct) {
  const key = reviewKeyPrefix + id
  function update() {
    const previous = readReviewRecord(id) ?? (storageUnavailable ? reviewRecords.get(id) : undefined)
    if (correct && (!previous || previous.corrected)) return false

    const record = correct
      ? { ...previous, corrected: true }
      : { wrongCount: Math.min((previous?.wrongCount ?? 0) + 1, Number.MAX_SAFE_INTEGER), corrected: false }
    reviewRecords.set(id, record)
    try {
      localStorage.setItem(key, JSON.stringify(record))
      unsavedReviewIds.delete(id)
    } catch {
      unsavedReviewIds.add(id)
      storageUnavailable = true
    }
    return correct
  }

  // Serialize updates to the same question when two tabs check it at once.
  try {
    if (navigator.locks) return await navigator.locks.request(key, update)
  } catch {
    // The browser may block locks while still allowing storage.
  }
  return update()
}

function refreshReviewList() {
  matches = choiceQuestions.filter(question => reviewRecords.get(question.id)?.corrected === showCorrected)
  const correctedCount = [...reviewRecords.values()].filter(record => record.corrected).length
  const pendingCount = reviewRecords.size - correctedCount
  get('review-pending').textContent = `待重練（${pendingCount}）`
  get('review-corrected').textContent = `已訂正（${correctedCount}）`
  get('review-start').disabled = showCorrected || pendingCount === 0
  if (reviewSession?.finished) {
    const { answered, corrected, queue } = reviewSession
    get('review-result-detail').textContent = `本次完成 ${answered}／${queue.length} 題，訂正 ${corrected} 題。錯題本還有 ${pendingCount} 題待重練。`
  }
  get('review-storage').textContent = storageUnavailable
    ? '瀏覽器目前無法儲存錯題，新紀錄只能暫存在此分頁。'
    : '錯題紀錄保存在此瀏覽器。'
}

function selectReviewList(corrected) {
  reviewSession = null
  showCorrected = corrected
  get('review-pending').setAttribute('aria-pressed', String(!corrected))
  get('review-corrected').setAttribute('aria-pressed', String(corrected))
  reviewAttempts.clear()
  refreshReviewList()
  selectedId = matches[0]?.id ?? ''
  render()
}

function startReviewSession() {
  if (!reviewOpen || showCorrected || reviewSession || !matches.length) return
  reviewAttempts.clear()
  reviewSession = { queue: [...matches], answered: 0, corrected: 0, finished: false }
  openQuestion(reviewSession.queue[0].id, true)
}

function finishReviewSession() {
  reviewSession.finished = true
  refreshReviewList()
  render()
  get('review-result-title').focus()
}

function questionLabel(question) {
  return question.kind === 'written' ? `非選第 ${question.number} 題` : `第 ${question.number} 題`
}

function setOptions(select, firstLabel, options) {
  const value = select.value
  select.replaceChildren(new Option(firstLabel, ''), ...options.map(([key, name]) => new Option(name, key)))
  if (options.some(([key]) => key === value)) select.value = value
}

function filterQuestions({ keepQuestion = false, selectedTopic = controls.topic.value } = {}) {
  const examQuestions = questions.filter(question => !controls.exam.value || question.exam === controls.exam.value)
  const examPapers = Object.entries(papers).filter(([, paper]) => !controls.exam.value || paper.exam === controls.exam.value)
  setOptions(controls.paper, '所有年份與場次', examPapers.map(([key, paper]) => [key, paper.title]))

  const yearQuestions = examQuestions.filter(question => !controls.paper.value || question.paper === controls.paper.value)
  const distinctNumbers = new Map(yearQuestions.map(question => [`${question.kind}-${question.number}`, question]))
  const sortedNumbers = [...distinctNumbers].sort(([, a], [, b]) => a.kind.localeCompare(b.kind) || a.number - b.number)
  setOptions(controls.number, '所有題號', sortedNumbers.map(([key, question]) => [key, questionLabel(question)]))

  let topicQuestions
  if (textbookFilters) {
    topicQuestions = textbookFilters.filter(examQuestions, selectedTopic)
  } else {
    const category = topicGroup?.value
    const topicsInCategory = topicIds => topicIds.filter(key => !category || topicCategories[key] === category)
    const availableTopics = new Set(examQuestions.flatMap(question => topicsInCategory(question.topics)))
    const topicOptions = Object.entries(topics).filter(([key]) => availableTopics.has(key))
    setOptions(controls.topic, '所有知識點', topicOptions)
    if (availableTopics.has(selectedTopic)) controls.topic.value = selectedTopic
    topicQuestions = examQuestions.filter(question => {
      const questionTopics = topicsInCategory(question.topics)
      return controls.topic.value ? questionTopics.includes(controls.topic.value) : !category || questionTopics.length > 0
    })
  }

  matches = mode === 'year'
    ? yearQuestions.filter(question => !controls.number.value || `${question.kind}-${question.number}` === controls.number.value)
    : topicQuestions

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

function explanationPanel(question, panelId = 'answer-explanation') {
  const course = explanationVideos[question.paper]
  const videoEntry = (question.kind === 'written' ? course?.written : course?.videos)?.[question.number - 1]
  const video = typeof videoEntry === 'string' ? { id: videoEntry } : videoEntry
  const steps = writtenSolutions[question.id]
  const panel = document.createElement('section')
  panel.className = 'explanation'
  panel.hidden = true
  panel.id = panelId

  return {
    panel,
    show(visible, choice = '') {
      if (panel.hidden === !visible) return
      panel.hidden = !visible
      panel.replaceChildren()
      if (!visible) return

      const title = document.createElement('h4')
      title.id = `${panelId}-title`
      title.textContent = steps || video ? '本題詳解' : '本題參考答案'
      panel.setAttribute('aria-labelledby', title.id)
      panel.append(title)

      const reason = optionFeedback[question.id]?.[choice]
      if (reason) {
        const selectedTitle = document.createElement('h5')
        selectedTitle.textContent = `你選了 ${choice}`
        const selectedReason = document.createElement('p')
        selectedReason.className = 'option-feedback'
        selectedReason.textContent = reason
        panel.append(selectedTitle, selectedReason)
      }

      if (steps) {
        const stepsTitle = document.createElement('h5')
        stepsTitle.textContent = reason ? `正確答案是 ${question.answer}` : '解題步驟'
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
        const embed = new URL(`https://www.youtube-nocookie.com/embed/${video.id}`)
        if (video.start > 0) embed.searchParams.set('start', video.start)
        if (video.end > video.start) embed.searchParams.set('end', video.end)
        player.src = embed.href
        player.title = `${papers[question.paper].title} ${questionLabel(question)}影片詳解`
        player.referrerPolicy = 'strict-origin-when-cross-origin'
        player.allowFullscreen = true
        player.allow = 'encrypted-media; picture-in-picture'
        player.loading = 'lazy'
        panel.append(videoTitle, player)
      }

      const source = document.createElement('a')
      if (video && course.course) {
        source.href = `https://www.junyiacademy.org/video/${video.id}?parent-topic-id=${course.course}`
        source.textContent = '在均一教育平台開啟本題詳解 ↗'
      } else if (video) {
        const watch = new URL('https://www.youtube.com/watch')
        watch.searchParams.set('v', video.id)
        if (video.start > 0) watch.searchParams.set('t', video.start)
        source.href = watch.href
        source.textContent = video.wholeSection
          ? '在 YouTube 開啟整份非選擇題詳解 ↗'
          : `在 YouTube 開啟${video.credit ? `（${video.credit}）` : ''} ↗`
      } else {
        source.href = papers[question.paper].solutions
        source.textContent = papers[question.paper].sourceFormat === 'zip'
          ? '下載官方題本與答案（ZIP） ↗'
          : '查看官方參考答案 ↗'
      }
      source.target = '_blank'
      source.rel = 'noopener'
      panel.append(source)
    }
  }
}

function answerArea(question, target) {
  const activeAttempts = reviewOpen ? reviewAttempts : attempts
  const attempt = activeAttempts.get(question.id) ?? {}
  activeAttempts.set(question.id, attempt)

  if (question.kind === 'written') {
    const label = document.createElement('label')
    label.htmlFor = 'work'
    label.textContent = '寫下解題過程'
    const work = document.createElement('textarea')
    work.id = 'work'
    work.value = attempt.work ?? ''
    work.addEventListener('input', () => { attempt.work = work.value })
    if (writtenSolutions[question.id]) {
      const explanation = explanationPanel(question)
      const reveal = document.createElement('button')
      reveal.type = 'button'
      reveal.className = 'answer-action written-review'
      reveal.setAttribute('aria-controls', explanation.panel.id)
      const showExplanation = () => {
        const expanded = Boolean(attempt.showExplanation)
        explanation.show(expanded)
        reveal.setAttribute('aria-expanded', String(expanded))
        reveal.textContent = expanded ? '收起詳解' : '查看本題詳解'
      }
      reveal.addEventListener('click', () => {
        attempt.showExplanation = !attempt.showExplanation
        showExplanation()
      })
      target.append(label, work, reveal, explanation.panel)
      showExplanation()
      return
    }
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
  check.disabled = !attempt.choice || Boolean(attempt.checked)
  const feedback = document.createElement('p')
  feedback.className = 'feedback'
  feedback.setAttribute('role', 'status')
  const explanation = explanationPanel(question)
  const isCorrect = choice => question.allCredit || choice === question.answer

  function showFeedback() {
    const incorrect = Boolean(attempt.checked && !isCorrect(attempt.choice))
    const hasOptionFeedback = incorrect && optionFeedback[question.id]?.[attempt.choice]
    if (!attempt.checked) feedback.textContent = ''
    else if (question.allCredit) feedback.textContent = `本題官方一律給分。參考答案為 ${question.answer}。`
    else if (hasOptionFeedback) feedback.textContent = '這題答錯了。'
    else if (incorrect) feedback.textContent = `正確答案是 ${question.answer}，下方有本題的解題資源。`
    else feedback.textContent = attempt.corrected ? '答對了！這一題已標記為已訂正。' : '答對了！'
    feedback.classList.toggle('incorrect', incorrect)
    explanation.show(incorrect || Boolean(attempt.checked && question.allCredit), incorrect ? attempt.choice : '')
  }

  for (const letter of 'ABCD') {
    const label = document.createElement('label')
    label.className = 'option'
    const radio = document.createElement('input')
    radio.type = 'radio'
    radio.name = 'choice'
    radio.value = letter
    radio.checked = attempt.choice === letter
    radio.disabled = Boolean(reviewSession && attempt.checked)
    const text = document.createElement('span')
    text.textContent = letter
    radio.addEventListener('change', () => {
      attempt.choice = letter
      attempt.checked = false
      attempt.corrected = false
      check.disabled = false
      showFeedback()
    })
    label.append(radio, text)
    options.append(label)
  }

  check.addEventListener('click', async () => {
    const choice = attempt.choice
    const session = reviewSession
    check.disabled = true
    attempt.checked = true
    if (session) fieldset.disabled = true
    const corrected = await recordReviewAnswer(question.id, isCorrect(choice))
    if (attempt.checked && attempt.choice === choice) {
      attempt.corrected = corrected
      showFeedback()
    }
    if (session && session === reviewSession) {
      session.answered++
      if (corrected) session.corrected++
    }
    if (reviewOpen) {
      refreshReviewList()
      renderProgress(getSelectedQuestion())
    }
  })

  fieldset.append(legend, options)
  target.append(fieldset, check, feedback, explanation.panel)
  showFeedback()
}

function openQuestion(id, focusTitle = false) {
  if (reviewOpen) reviewAttempts.delete(id)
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
    list.textContent = reviewOpen ? '這個清單目前沒有題目。' : '沒有符合條件的題目。'
    return
  }
  for (const [paperId, group] of Map.groupBy(matches, question => question.paper)) {
    const section = document.createElement('section')
    section.className = 'index-group'
    const title = document.createElement('h3')
    title.textContent = papers[paperId].title
    const grid = document.createElement('div')
    grid.className = 'index-grid'
    grid.classList.toggle('review-index', reviewOpen)
    for (const question of group) {
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = reviewOpen
        ? questionLabel(question)
        : (question.kind === 'written' ? `非選 ${question.number}` : question.number)
      button.classList.toggle('written', question.kind === 'written')
      let label = `${title.textContent} ${questionLabel(question)}`
      if (reviewOpen) {
        const count = document.createElement('span')
        count.textContent = `答錯 ${reviewRecords.get(question.id).wrongCount} 次`
        button.append(count)
        label += `，${count.textContent}`
      }
      button.setAttribute('aria-label', label)
      if (question.id === selectedId) button.setAttribute('aria-current', 'true')
      button.addEventListener('click', () => {
        const jump = get('jump-dialog')
        if (jump.open) jump.close()
        openQuestion(question.id, true)
      })
      grid.append(button)
    }
    section.append(title, grid)
    list.append(section)
  }
}

function getSelectedQuestion() {
  return questionsById.get(selectedId)
}

function renderProgress(question) {
  const inSession = Boolean(reviewSession)
  const finished = Boolean(reviewSession?.finished)
  get('review-status-controls').hidden = inSession
  get('review-start').hidden = inSession
  get('review-end').hidden = !inSession
  get('review-end').textContent = finished ? '返回錯題本' : '結束重練'
  get('question-index').hidden = inSession
  get('question-nav').hidden = finished
  get('question').hidden = finished
  get('review-result').hidden = !finished
  get('previous').hidden = inSession
  if (reviewSession) {
    const { queue, answered } = reviewSession
    get('summary').textContent = finished ? '' : `本次重練共 ${queue.length} 題`
    get('position').textContent = finished ? '' : `${queue.indexOf(question) + 1} / ${queue.length}`
    get('next').disabled = !question || answered <= queue.indexOf(question)
    get('next').textContent = answered === queue.length ? '查看結果' : '重練下一題 →'
    return
  }
  const index = matches.findIndex(question => question.id === selectedId)
  get('summary').textContent = `共 ${matches.length} 題`
  get('position').textContent = index >= 0 ? `${index + 1} / ${matches.length}` : ''
  get('previous').disabled = index <= 0
  get('next').disabled = !question || index >= matches.length - 1
  get('next').textContent = reviewOpen && question && index < 0 ? '重練下一題 →' : '下一題 →'
  renderIndex()
}

function render() {
  const question = getSelectedQuestion()
  const target = get('question')
  renderProgress(question)
  if (reviewSession?.finished) {
    target.replaceChildren()
    return
  }
  if (!question) {
    target.textContent = reviewOpen
      ? (showCorrected ? '還沒有已訂正的題目。' : '目前沒有待重練的題目。答錯的題目會自動出現在這裡。')
      : '沒有符合條件的試題，請試著調整篩選。'
    return
  }

  const paper = papers[question.paper]
  const fragment = get('question-template').content.cloneNode(true)
  fragment.querySelector('.paper-title').textContent = paper.title
  fragment.querySelector('h3').textContent = questionLabel(question)
  const sourceLink = fragment.querySelector('.source-link')
  sourceLink.href = paper.source
  if (paper.exam === 'bct' || paper.sourceFormat === 'zip') sourceLink.textContent = '官方題本 ZIP ↗'
  const content = fragment.querySelector('.question-content')
  renderQuestionContent(question, content)
  const download = fragment.querySelector('.download-question')
  if (download && mode === 'topic' && !reviewOpen && textbookFilters?.hasUnit() && window.downloadPracticeQuestion) {
    const status = fragment.querySelector('.download-status')
    download.hidden = false
    download.addEventListener('click', async () => {
      const steps = writtenSolutions[question.id]
      if (!steps?.length) {
        status.textContent = '本題解析尚未載入，請重新整理後再下載。'
        return
      }
      download.disabled = true
      download.textContent = '製作 PDF 中…'
      status.textContent = ''
      try {
        await window.downloadPracticeQuestion({
          subject: download.dataset.subject,
          paper: paper.title,
          label: questionLabel(question),
          question,
          steps,
        })
      } catch (error) {
        console.error('Question PDF download failed', error)
        status.textContent = 'PDF 下載失敗，請再試一次。'
      } finally {
        download.disabled = false
        download.textContent = '下載題目'
      }
    })
  }
  fragment.querySelector('.project').addEventListener('click', () => openProjection(question))
  const jump = fragment.querySelector('.jump')
  jump.hidden = Boolean(reviewSession)
  jump.addEventListener('click', openJumpIndex)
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
  answerArea(question, fragment.querySelector('.answer'))
  const links = fragment.querySelector('.topic-links')
  for (const key of question.topics) {
    const chip = document.createElement('button')
    chip.type = 'button'
    chip.textContent = topics[key]
    chip.addEventListener('click', () => {
      if (reviewOpen) toggleReview()
      selectedId = question.id
      setMode('topic')
      if (!textbookFilters && topicGroup) topicGroup.value = topicCategories[key] ?? ''
      const selectedTopic = textbookFilters ? textbookFilters.selectTopic(question, key) : key
      filterQuestions({ keepQuestion: true, selectedTopic })
      const destination = controls.topic.disabled ? get('textbook-version') : controls.topic
      destination?.focus()
    })
    links.append(chip)
  }
  target.replaceChildren(fragment)
}

function renderQuestionContent(question, content) {
  if (question.passage?.length) {
    const passage = document.createElement('details')
    passage.open = true
    const summary = document.createElement('summary')
    summary.textContent = '題組閱讀材料'
    passage.append(summary)
    question.passage.forEach((path, index) => {
      passage.append(questionImage(path, `題組閱讀材料（${index + 1}/${question.passage.length}）`))
    })
    content.append(passage)
  }
  question.images.forEach((path, index) => {
    const label = question.images.length > 1
      ? `${questionLabel(question)}題面（${index + 1}/${question.images.length}）`
      : `${questionLabel(question)}原卷題面與附圖`
    content.append(questionImage(path, label))
  })
}

function openJumpIndex() {
  const dialog = get('jump-dialog')
  const body = get('jump-body')
  body.append(get('question-list'))
  dialog.showModal()
  body.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' })
}

get('jump-dialog').addEventListener('close', () => {
  if (!get('jump-dialog').open) get('question-index').append(get('question-list'))
})

function renderProjection() {
  const question = projectedQuestions[projectedIndex]
  const body = get('projection-body')
  const content = document.createElement('div')
  content.className = 'question-content'
  renderQuestionContent(question, content)
  const solution = document.createElement('section')
  solution.id = 'projection-solution'
  solution.hidden = true
  body.replaceChildren(content, solution)
  body.scrollTop = 0
  get('projection-title').textContent = `${papers[question.paper].title}・${questionLabel(question)}`
  get('projection-previous').disabled = projectedIndex === 0
  get('projection-next').disabled = projectedIndex === projectedQuestions.length - 1
  get('projection-reveal').setAttribute('aria-expanded', 'false')
  get('projection-reveal').textContent = question.kind === 'written' ? '顯示詳解' : '顯示答案與詳解'
}

function openProjection(question) {
  projectedQuestions = !reviewSession && matches.includes(question) ? [...matches] : [question]
  projectedIndex = projectedQuestions.indexOf(question)
  renderProjection()
  get('projection').showModal()
  get('projection-body').scrollTop = 0
}

function stepProjection(direction) {
  const next = projectedIndex + direction
  if (next < 0 || next >= projectedQuestions.length) return
  const focusedControl = document.activeElement
  projectedIndex = next
  renderProjection()
  if (focusedControl?.disabled) get('projection-body').focus({ preventScroll: true })
}

get('projection-previous').addEventListener('click', () => stepProjection(-1))
get('projection-next').addEventListener('click', () => stepProjection(1))
get('projection-reveal').addEventListener('click', () => {
  const question = projectedQuestions[projectedIndex]
  const solution = get('projection-solution')
  const expanded = solution.hidden
  const button = get('projection-reveal')
  solution.hidden = !expanded
  button.setAttribute('aria-expanded', String(expanded))
  button.textContent = `${expanded ? '收起' : '顯示'}${question.kind === 'written' ? '' : '答案與'}詳解`
  solution.replaceChildren()
  if (!expanded) {
    get('projection-body').scrollTop = 0
    return
  }
  if (question.kind === 'choice') {
    const answer = document.createElement('p')
    answer.className = 'projection-answer'
    answer.textContent = question.allCredit ? `本題官方一律給分。參考答案為 ${question.answer}。` : `正確答案是 ${question.answer}`
    solution.append(answer)
  }
  const explanation = explanationPanel(question, 'projected-explanation')
  explanation.show(true)
  solution.append(explanation.panel)
  solution.scrollIntoView({ block: 'start' })
})
get('projection').addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || get('image-viewer').open) return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    stepProjection(event.key === 'ArrowLeft' ? -1 : 1)
  }
})
get('projection').addEventListener('close', () => {
  if (!get('projection').open) get('projection-body').replaceChildren()
})

function questionImage(path, label) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'question-image'
  button.setAttribute('aria-label', `放大${label}`)
  button.setAttribute('aria-haspopup', 'dialog')
  const image = document.createElement('img')
  image.src = path
  image.alt = label
  button.append(image)
  button.addEventListener('click', () => {
    const viewer = get('image-viewer')
    const preview = get('image-viewer-preview')
    get('image-viewer-title').textContent = label
    preview.src = image.src
    preview.alt = label
    viewer.showModal()
    preview.parentElement.scrollTop = 0
  })
  return button
}

function toggleReview() {
  reviewOpen = !reviewOpen
  get('review-toggle').setAttribute('aria-pressed', String(reviewOpen))
  get('practice-filters').hidden = reviewOpen
  get('review-filters').hidden = !reviewOpen
  get('workspace-title').textContent = reviewOpen ? '錯題本' : '歷屆試題練習'
  if (reviewOpen) {
    practiceSelection = selectedId
    selectReviewList(false)
  } else {
    reviewSession = null
    selectedId = practiceSelection
    filterQuestions({ keepQuestion: true })
  }
}

get('review-toggle').addEventListener('click', toggleReview)
get('review-pending').addEventListener('click', () => selectReviewList(false))
get('review-corrected').addEventListener('click', () => selectReviewList(true))
get('review-start').addEventListener('click', startReviewSession)
get('review-end').addEventListener('click', () => {
  if (reviewSession?.finished) {
    selectReviewList(false)
    get('review-pending').focus()
  } else if (reviewSession) {
    finishReviewSession()
  }
})

window.addEventListener('storage', event => {
  if (event.storageArea !== localStorage) return
  if (event.key === null) {
    for (const question of choiceQuestions) syncReviewRecord(question.id)
  } else if (event.key.startsWith(reviewKeyPrefix)) {
    const id = event.key.slice(reviewKeyPrefix.length)
    if (questionsById.get(id)?.kind !== 'choice') return
    syncReviewRecord(id)
  } else {
    return
  }
  if (reviewOpen) {
    if (selectedId) {
      refreshReviewList()
      renderProgress(getSelectedQuestion())
    } else {
      selectReviewList(showCorrected)
    }
  }
})

get('by-year').addEventListener('click', () => { setMode('year'); filterQuestions() })
get('by-topic').addEventListener('click', () => { setMode('topic'); filterQuestions() })
controls.exam.addEventListener('change', () => { controls.paper.value = ''; controls.number.value = ''; filterQuestions() })
controls.paper.addEventListener('change', () => { controls.number.value = ''; filterQuestions() })
controls.number.addEventListener('change', () => filterQuestions())
controls.topic.addEventListener('change', () => filterQuestions())
topicGroup?.addEventListener('change', () => filterQuestions())
get('reset').addEventListener('click', () => {
  for (const control of Object.values(controls)) control.value = ''
  if (topicGroup) topicGroup.value = ''
  textbookFilters?.reset()
  filterQuestions()
})
get('previous').addEventListener('click', () => {
  const previous = matches[matches.findIndex(question => question.id === selectedId) - 1]
  if (previous) openQuestion(previous.id)
})
get('next').addEventListener('click', () => {
  if (reviewSession) {
    const next = reviewSession.queue[reviewSession.answered]
    if (next) openQuestion(next.id, true)
    else finishReviewSession()
    return
  }
  const next = matches[matches.findIndex(question => question.id === selectedId) + 1]
  if (next) openQuestion(next.id)
})

for (const question of choiceQuestions) syncReviewRecord(question.id)
filterQuestions()
