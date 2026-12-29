'use strict'

const { year, parts, questions } = window.listeningPaper
const get = id => document.getElementById(id)
const params = new URLSearchParams(location.search)
const partNumber = [1, 2, 3].includes(Number(params.get('part'))) ? Number(params.get('part')) : 1
const part = parts[partNumber - 1]
const requestedQuestion = Number(params.get('question'))
const currentQuestion = partNumber === 3 && Number.isInteger(requestedQuestion) &&
  requestedQuestion >= part.first && requestedQuestion <= part.last ? requestedQuestion : part.first
const showCorrected = params.get('review') === 'corrected'
const reviewOpen = showCorrected || params.get('review') === 'pending'
const keyPrefix = `pastexams:english-listening:wrong-answer:v1:cap${year}-q`
const unsavedReviews = new Map()
let storageUnavailable = false

function partUrl(partIndex, questionNumber) {
  return `?part=${partIndex}${questionNumber ? `&question=${questionNumber}` : ''}`
}

function questionUrl(number) {
  const index = parts.findIndex(group => number >= group.first && number <= group.last) + 1
  return index === 3 ? partUrl(index, number) : `${partUrl(index)}#q${number}`
}

function readReview(number) {
  if (unsavedReviews.has(number)) return unsavedReviews.get(number)
  let value
  try {
    value = localStorage.getItem(keyPrefix + number)
  } catch {
    storageUnavailable = true
    return
  }
  try {
    const record = JSON.parse(value)
    if (Number.isSafeInteger(record?.wrongCount) && record.wrongCount > 0 &&
        typeof record.corrected === 'boolean') return record
  } catch {
    // An invalid record will be replaced if the question is answered incorrectly.
  }
}

async function recordAnswer(question, correct) {
  const number = question.number
  const key = keyPrefix + number
  function save() {
    const prior = readReview(number)
    if (correct && (!prior || prior.corrected)) return
    const wrongCount = correct ? prior.wrongCount :
      Math.min((prior?.wrongCount ?? 0) + 1, Number.MAX_SAFE_INTEGER)
    const record = { wrongCount, corrected: correct }
    try {
      localStorage.setItem(key, JSON.stringify(record))
      unsavedReviews.delete(number)
    } catch {
      unsavedReviews.set(number, record)
      storageUnavailable = true
    }
  }
  try {
    if (navigator.locks) return await navigator.locks.request(key, save)
  } catch {
    // The browser may allow storage even when locks are unavailable.
  }
  save()
}

function link(text, href, current = false) {
  const anchor = document.createElement('a')
  anchor.textContent = text
  anchor.href = href
  if (current) anchor.setAttribute('aria-current', 'page')
  return anchor
}

function renderNotebook() {
  const records = questions.flatMap(question => {
    const record = readReview(question.number)
    return record ? [{ question, record }] : []
  })
  const pending = records.filter(({ record }) => !record.corrected).length
  get('pending-link').textContent = `待重練（${pending}）`
  get('corrected-link').textContent = `已訂正（${records.length - pending}）`
  get('storage-note').textContent = storageUnavailable
    ? '瀏覽器目前無法儲存錯題。'
    : '英聽錯題儲存在這個瀏覽器。'

  const target = get('review-list')
  const visible = records.filter(({ record }) => record.corrected === showCorrected)
  if (!visible.length) {
    target.textContent = showCorrected ? '還沒有已訂正的題目。' : '目前沒有待重練的題目。交卷後，答錯的題目會出現在這裡。'
    return
  }

  const list = document.createElement('ul')
  for (const { question, record } of visible) {
    const group = parts.find(item => question.number >= item.first && question.number <= item.last)
    const item = document.createElement('li')
    item.append(link(`第 ${question.number} 題 · ${group.title}`, questionUrl(question.number)),
      `（答錯 ${record.wrongCount} 次）`)
    list.append(item)
  }
  target.replaceChildren(list)
}

function questionField(question) {
  const field = document.createElement('fieldset')
  field.className = 'panel listening-question'
  field.id = `q${question.number}`
  const title = document.createElement('legend')
  title.textContent = `第 ${question.number} 題`
  const choices = document.createElement('div')
  choices.className = question.images ? 'listening-choices images' : 'listening-choices'
  for (const [index, letter] of [...'ABC'].entries()) {
    const option = document.createElement('label')
    option.className = question.images ? 'listening-choice image-option' : 'listening-choice'
    const input = document.createElement('input')
    input.type = 'radio'
    input.name = `q${question.number}`
    input.value = letter
    input.required = true
    option.append(input, document.createTextNode(letter))
    if (question.images) {
      const image = document.createElement('img')
      image.src = `images/q-${question.number}-${letter.toLowerCase()}.webp`
      image.alt = question.images[index]
      image.width = 435
      image.height = 435
      option.append(image)
    } else {
      option.append(document.createTextNode(`. ${question.options[index]}`))
    }
    choices.append(option)
  }
  field.append(title, choices)
  return field
}

function showAnswer(question, choice) {
  const correct = choice === question.answer
  const field = get(`q${question.number}`)
  field.querySelector(`input[value="${question.answer}"]`).closest('label').dataset.correct = ''
  if (!correct) field.querySelector(`input[value="${choice}"]`).closest('label').dataset.incorrect = ''
  const feedback = document.createElement('div')
  feedback.className = 'listening-answer'
  const answer = document.createElement('strong')
  answer.textContent = correct
    ? `答對了！正確答案是 ${question.answer}。`
    : `你選了 ${choice}，正確答案是 ${question.answer}。`
  const explanation = document.createElement('p')
  explanation.textContent = question.explanation
  feedback.append(answer, explanation)
  field.append(feedback)
  return correct
}

function renderQuiz() {
  const onLastPart = partNumber === 3
  get('part-title').textContent = `第${'一二三'[partNumber - 1]}部分 · ${part.title}`
  get('instructions').textContent = `${part.instruction} 每題播音兩次。選好答案後按「交卷」。`
  get('recording-label').textContent = onLastPart
    ? `第 ${currentQuestion} 題官方音檔`
    : `第 ${part.first}–${part.last} 題官方播音`
  const audio = get('recording')
  audio.src = onLastPart ? `audio/q-${currentQuestion}.mp3` : `audio/part-${partNumber}.mp3`
  audio.addEventListener('error', () => { get('audio-error').hidden = false })
  window.addEventListener('pagehide', () => audio.pause())

  const pageQuestions = questions.filter(question => onLastPart
    ? question.number === currentQuestion
    : question.number >= part.first && question.number <= part.last)
  get('questions').replaceChildren(...pageQuestions.map(questionField))
  if (location.hash && /^#q\d+$/.test(location.hash)) {
    get(location.hash.slice(1))?.scrollIntoView({ block: 'start' })
  }
  const nav = get('quiz-nav')
  if (onLastPart && currentQuestion > part.first) {
    nav.append(link('← 上一題', partUrl(3, currentQuestion - 1)))
  }
  if (onLastPart && currentQuestion < part.last) {
    const next = link('下一題 →', partUrl(3, currentQuestion + 1))
    next.className = 'next-link'
    nav.append(next)
  } else if (!onLastPart) {
    const next = link(partNumber === 1 ? '前往第二部分 →' : '前往第三部分 →', partUrl(partNumber + 1))
    next.className = 'next-link'
    nav.append(next)
  }

  const form = get('quiz-form')
  const submit = get('submit-quiz')
  const retry = get('retry-link')
  retry.href = onLastPart ? partUrl(3, currentQuestion) : partUrl(partNumber)
  form.addEventListener('submit', async event => {
    event.preventDefault()
    if (submit.disabled) return
    submit.disabled = true
    audio.pause()
    const entries = new FormData(form)
    const graded = pageQuestions.map(question => {
      const answer = entries.get(`q${question.number}`)
      get(`q${question.number}`).disabled = true
      return { question, correct: showAnswer(question, answer) }
    })
    await Promise.all(graded.map(({ question, correct }) => recordAnswer(question, correct)))
    const score = graded.filter(item => item.correct).length
    const result = get('quiz-result')
    result.textContent = `答對 ${score}／${graded.length} 題。` +
      (storageUnavailable ? '瀏覽器目前無法儲存錯題。' : score === graded.length ? '' : '答錯的題目已加入英聽錯題本。')
    submit.hidden = true
    retry.hidden = false
    result.focus({ preventScroll: true })
  })
}

const partLabels = ['第一部分', '第二部分', '第三部分']
get('parts').replaceChildren(...parts.map((entry, index) => link(
  `${partLabels[index]} · ${entry.title}`, partUrl(index + 1), !reviewOpen && index + 1 === partNumber
)))
get('quiz').hidden = reviewOpen
get('notebook').hidden = !reviewOpen

if (reviewOpen) {
  get('review-link').setAttribute('aria-current', 'page')
  get(showCorrected ? 'corrected-link' : 'pending-link').setAttribute('aria-current', 'page')
  renderNotebook()
  window.addEventListener('storage', event => {
    if (event.key === null || event.key.startsWith(keyPrefix)) renderNotebook()
  })
} else {
  renderQuiz()
}
