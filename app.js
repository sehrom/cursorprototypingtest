(() => {
  /** @type {HTMLFormElement} */
  const form = document.getElementById('todo-form');
  /** @type {HTMLInputElement} */
  const input = document.getElementById('todo-input');
  /** @type {HTMLUListElement} */
  const list = document.getElementById('todo-list');
  /** @type {HTMLElement} */
  const counter = document.getElementById('counter');
  /** @type {HTMLButtonElement} */
  const clearCompletedBtn = document.getElementById('clear-completed');
  /** @type {NodeListOf<HTMLButtonElement>} */
  const filterButtons = document.querySelectorAll('.filters button');
  /** @type {HTMLElement} */
  const aiPanel = document.getElementById('ai-panel');
  /** @type {HTMLUListElement} */
  const aiList = document.getElementById('ai-suggestions');

  const STORAGE_KEY = 'todolist.items.v1';
  let todos = /** @type {Array<{id:string, title:string, completed:boolean}>} */([]);
  let currentFilter = /** @type {'all'|'active'|'completed'} */ ('all');

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      todos = raw ? JSON.parse(raw) : [];
    } catch { todos = []; }
    // Force light theme; no persistence
    document.documentElement.removeAttribute('data-theme');
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function createTodo(title) {
    return { id: crypto.randomUUID(), title, completed: false };
  }

  function addTodo(title) {
    const trimmed = title.trim();
    if (!trimmed) return;
    todos.unshift(createTodo(trimmed));
    save();
    render();
  }

  function toggleTodo(id) {
    const item = todos.find(t => t.id === id);
    if (item) { item.completed = !item.completed; save(); render(); }
  }

  function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    save();
    render();
  }

  function clearCompleted() {
    const hadCompleted = todos.some(t => t.completed);
    if (!hadCompleted) return;
    todos = todos.filter(t => !t.completed);
    save();
    render();
  }

  function setFilter(next) {
    currentFilter = next;
    for (const btn of filterButtons) {
      btn.setAttribute('aria-selected', String(btn.dataset.filter === next));
    }
    render();
  }

  function filteredTodos() {
    switch (currentFilter) {
      case 'active': return todos.filter(t => !t.completed);
      case 'completed': return todos.filter(t => t.completed);
      default: return todos;
    }
  }

  function updateCounter() {
    const remaining = todos.filter(t => !t.completed).length;
    counter.textContent = `${remaining}개 남음`;
  }

  function renderItem(todo) {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.completed ? ' completed' : '');
    li.dataset.id = todo.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.setAttribute('aria-label', '완료 토글');
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = todo.title;

    const del = document.createElement('button');
    del.className = 'delete';
    del.textContent = '삭제';
    del.addEventListener('click', () => deleteTodo(todo.id));

    li.append(checkbox, title, del);
    return li;
  }

  function render() {
    list.innerHTML = '';
    for (const t of filteredTodos()) {
      list.appendChild(renderItem(t));
    }
    updateCounter();
    updateAISuggestions();
  }

  function updateAISuggestions() {
    if (!aiPanel || !aiList) return;
    const suggestions = generateSuggestions(todos);
    aiList.innerHTML = '';
    if (suggestions.length === 0) {
      aiPanel.hidden = true;
      return;
    }
    for (const s of suggestions) {
      const li = document.createElement('li');
      li.textContent = s;
      aiList.appendChild(li);
    }
    aiPanel.hidden = false;
  }

  function generateSuggestions(items) {
    const messages = [];
    const total = items.length;
    const completed = items.filter(t => t.completed).length;
    const active = total - completed;

    if (completed > 0) {
      messages.push(`완료 ${completed}개가 있습니다. '완료 삭제'로 정리해 보세요.`);
    }
    if (active >= 7) {
      messages.push(`미완료가 ${active}개예요. 상위 3개에 우선순위를 두면 좋아요.`);
    }
    // 길이가 긴 항목
    const longTitles = items.filter(t => t.title.length >= 40 && !t.completed).slice(0, 2);
    for (const t of longTitles) {
      messages.push(`'${t.title.slice(0, 24)}…' 항목을 더 작은 작업으로 나눠보세요.`);
    }
    // 중복 탐지 (간단히 소문자/트림 기준)
    const map = new Map();
    for (const t of items) {
      const k = t.title.trim().toLowerCase();
      map.set(k, (map.get(k) || 0) + 1);
    }
    const hasDup = Array.from(map.values()).some(v => v > 1);
    if (hasDup) messages.push('비슷한 항목이 있어요. 중복을 합치면 깔끔해집니다.');

    // 액션 단어 유도
    const weakTitles = items.filter(t => !t.completed && /^[가-힣a-zA-Z0-9]/.test(t.title) && !/\b(하기|정리|보내기|확인|작성|전화|이메일|구매|예약|업데이트|배포|테스트)\b/.test(t.title));
    if (weakTitles.length >= 2) messages.push('할 일은 동사로 시작하면 실행이 쉬워요. 예: “이메일 보내기”.');

    return messages.slice(0, 4);
  }

  // theme toggle removed

  // Events
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    addTodo(input.value);
    form.reset();
    input.focus();
  });

  clearCompletedBtn.addEventListener('click', clearCompleted);
  // no theme toggle

  for (const btn of filterButtons) {
    btn.addEventListener('click', () => setFilter(/** @type any */(btn.dataset.filter)));
  }

  // Init
  load();
  render();
})();


