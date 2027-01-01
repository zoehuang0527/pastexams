'use strict'

window.createTextbookFilters = function ({ questions, topics, topicCategories, writtenSolutions, topic, category, setOptions, onChange }) {
  const { editions, refinements = {} } = window.textbookCurriculum
  const version = document.getElementById('textbook-version')
  const book = document.getElementById('textbook-book')
  const unit = document.getElementById('textbook-unit')
  const bookNames = ['第一冊・七上', '第二冊・七下', '第三冊・八上', '第四冊・八下', '第五冊・九上', '第六冊・九下']
  const labels = { ...topics }
  const groups = { ...topicCategories }
  for (const [base, entries] of Object.entries(refinements)) {
    for (const [key, [label]] of Object.entries(entries)) {
      labels[key] = label
      groups[key] = topicCategories[base]
    }
  }
  const questionTopics = new Map(questions.map(question => {
    const explanation = (writtenSolutions[question.id] ?? []).join(' ')
    const byBase = new Map(question.topics.map(base => {
      const keys = Object.entries(refinements[base] ?? {})
        .filter(([, [, pattern]]) => pattern.test(explanation))
        .map(([key]) => key)
      return [base, keys.length ? keys : [base]]
    }))
    return [question.id, byBase]
  }))
  const numbered = items => items.map((item, index) => [String(index + 1), item])
  const selectedBook = () => editions[version.value]?.books[Number(book.value) - 1] ?? []
  const selectedUnit = () => selectedBook()[Number(unit.value) - 1]
  const allQuestionKeys = question => [...questionTopics.get(question.id).values()].flat()
  const practiceControls = [book, unit, category, topic].filter(Boolean)

  setOptions(version, '選擇版本', Object.entries(editions).map(([key, edition]) => [key, edition.name]))
  for (const [index, control] of [version, book, unit].entries()) {
    control.addEventListener('change', () => {
      for (const downstream of practiceControls.slice(index)) downstream.value = ''
      onChange()
    })
  }

  function filter(examQuestions, selectedTopic) {
    const edition = editions[version.value]
    setOptions(book, edition ? '選擇冊別' : '請先選擇版本', numbered(edition ? bookNames : []))
    book.disabled = !edition
    const bookUnits = selectedBook()
    setOptions(unit, book.value ? '全冊單元' : '請先選擇冊別', numbered(bookUnits.map(([title]) => title)))
    unit.disabled = !book.value
    if (category) category.disabled = !book.value

    const unitData = selectedUnit()
    if (!book.value) {
      setOptions(topic, '請先選擇單元', [])
      topic.disabled = true
      return examQuestions
    }
    const allowed = new Set((unitData ? [unitData] : bookUnits).flatMap(([, keys]) => keys))
    const matches = new Map(examQuestions.map(question => [
      question,
      allQuestionKeys(question).filter(key => allowed.has(key) && (!category?.value || groups[key] === category.value)),
    ]))
    const available = new Set([...matches.values()].flat())
    const options = unitData
      ? unitData[1].filter(key => available.has(key)).map(key => [key, labels[key]])
      : []
    setOptions(topic, unitData ? '整個單元' : '請先選擇單元', options)
    topic.disabled = !unitData || !options.length
    if (options.some(([key]) => key === selectedTopic)) topic.value = selectedTopic
    return examQuestions.filter(question => topic.value ? matches.get(question).includes(topic.value) : matches.get(question).length > 0)
  }

  function selectTopic(question, base) {
    if (!version.value) version.value = Object.keys(editions)[0]
    const keys = questionTopics.get(question.id).get(base)
    if (category) category.value = topicCategories[base] ?? ''
    const currentKey = keys.find(key => selectedUnit()?.[1].includes(key))
    if (currentKey) return currentKey
    for (const [bookIndex, chapters] of editions[version.value].books.entries()) {
      for (const [unitIndex, [, unitTopics]] of chapters.entries()) {
        const key = keys.find(candidate => unitTopics.includes(candidate))
        if (!key) continue
        setOptions(book, '選擇冊別', numbered(bookNames))
        book.value = String(bookIndex + 1)
        setOptions(unit, '全冊單元', numbered(chapters.map(([title]) => title)))
        unit.value = String(unitIndex + 1)
        return key
      }
    }
    return ''
  }

  return {
    filter,
    selectTopic,
    hasUnit: () => Boolean(selectedUnit()),
    reset() {
      version.value = ''
      for (const control of practiceControls) control.value = ''
    },
  }
}
