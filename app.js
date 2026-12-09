let todos = JSON.parse(localStorage.getItem('shm_hierarchical_todos')) || [];
let activeSubInputParentId = null;

function saveAndRender() {
  localStorage.setItem('shm_hierarchical_todos', JSON.stringify(todos));
  render();
}

function addParent() {
  const input = document.getElementById('parentInput');
  if (!input.value.trim()) return;
  todos.push({
    id: Date.now(),
    text: input.value.trim(),
    done: false,
    collapsed: false,
    subtasks: []
  });
  input.value = '';
  saveAndRender();
}

function toggleCollapse(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.collapsed = !todo.collapsed;
    // 折りたたんだときに入力欄が開いていたら閉じる
    if (todo.collapsed && activeSubInputParentId === id) {
      activeSubInputParentId = null;
    }
  }
  saveAndRender();
}

function toggleParent(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.done = !todo.done;
    if (todo.done) {
      todo.subtasks.forEach(s => s.done = true);
    }
  }
  saveAndRender();
}

function deleteParent(id) {
  todos = todos.filter(t => t.id !== id);
  saveAndRender();
}

function openSubInput(parentId) {
  const todo = todos.find(t => t.id === parentId);
  if (todo) todo.collapsed = false;
  activeSubInputParentId = parentId;
  render();
  const input = document.getElementById(`subInput-${parentId}`);
  if (input) input.focus();
}

function addSubtask(parentId) {
  const input = document.getElementById(`subInput-${parentId}`);
  if (!input || !input.value.trim()) {
    activeSubInputParentId = null;
    render();
    return;
  }
  const todo = todos.find(t => t.id === parentId);
  if (todo) {
    todo.subtasks.push({
      id: Date.now(),
      text: input.value.trim(),
      done: false
    });
    activeSubInputParentId = parentId;
  }
  saveAndRender();
  const nextInput = document.getElementById(`subInput-${parentId}`);
  if (nextInput) nextInput.focus();
}

function toggleSubtask(parentId, subId) {
  const todo = todos.find(t => t.id === parentId);
  const sub = todo?.subtasks.find(s => s.id === subId);
  if (sub) sub.done = !sub.done;
  saveAndRender();
}

function deleteSubtask(parentId, subId) {
  const todo = todos.find(t => t.id === parentId);
  if (todo) {
    todo.subtasks = todo.subtasks.filter(s => s.id !== subId);
  }
  saveAndRender();
}

function render() {
  const container = document.getElementById('todoContainer');
  const totalCounter = document.getElementById('totalCounter');
  container.innerHTML = '';

  const doneParents = todos.filter(t => t.done).length;
  totalCounter.textContent = `${doneParents} / ${todos.length} PROJECTS`;

  todos.forEach(todo => {
    const block = document.createElement('div');
    block.className = 'parent-block';

    const subTotal = todo.subtasks.length;
    const subDone = todo.subtasks.filter(s => s.done).length;
    const badgeText = subTotal > 0 ? `${subDone}/${subTotal}` : '';
    const isCollapsed = Boolean(todo.collapsed);

    const subHtml = todo.subtasks.map(sub => `
      <div class="sub-row">
        <input type="checkbox" class="sub-checkbox" ${sub.done ? 'checked' : ''} onchange="toggleSubtask(${todo.id}, ${sub.id})">
        <span class="sub-title ${sub.done ? 'done' : ''}">${sub.text}</span>
        <button class="del-btn" onclick="deleteSubtask(${todo.id}, ${sub.id})" title="削除">×</button>
      </div>
    `).join('');

    const addAreaHtml = (activeSubInputParentId === todo.id)
      ? `
        <div class="sub-add-form">
          <input type="text" id="subInput-${todo.id}" placeholder="詳細タスクを入力..." 
            onkeypress="if(event.key==='Enter') addSubtask(${todo.id})"
            onblur="if(!this.value.trim()) { activeSubInputParentId = null; render(); }">
          <button onclick="addSubtask(${todo.id})">ENTER</button>
        </div>
      `
      : `<button class="sub-add-trigger" onclick="openSubInput(${todo.id})">+ 詳細を追加</button>`;

    block.innerHTML = `
      <div class="parent-row">
        <button class="toggle-btn ${isCollapsed ? 'collapsed' : ''}" onclick="toggleCollapse(${todo.id})" title="開閉">▾</button>
        <input type="checkbox" ${todo.done ? 'checked' : ''} onchange="toggleParent(${todo.id})">
        <span class="parent-title ${todo.done ? 'done' : ''}" onclick="toggleCollapse(${todo.id})">${todo.text}</span>
        <span class="progress-badge">${badgeText}</span>
        <button class="del-btn" onclick="deleteParent(${todo.id})" title="削除">×</button>
      </div>
      <div class="sub-tree ${isCollapsed ? 'hidden' : ''}">
        ${subHtml}
        ${addAreaHtml}
      </div>
    `;
    container.appendChild(block);
  });
}

render();