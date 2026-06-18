// Cache DOM references for calculator controls and state.
const display = document.getElementById('display');
const calculator = document.querySelector('.calculator');
const themeToggle = document.querySelector('.theme-toggle');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');
const toggleHistoryBtn = document.getElementById('toggle-history');
const historyPanel = document.querySelector('.history-panel');
const buttons = document.querySelector('.buttons');
let historyEntries = [];
let memoryValue = 0;

// Apply and persist the selected theme (dark or light).
function setTheme(theme) {
  if (theme === 'light') {
    calculator.classList.add('light');
    themeToggle.textContent = '☀️';
    document.body.classList.add('light');
  } else {
    calculator.classList.remove('light');
    themeToggle.textContent = '🌙';
    document.body.classList.remove('light');
  }
  localStorage.setItem('calculatorTheme', theme);
}

function toggleTheme() {
  const activeTheme = calculator.classList.contains('light') ? 'dark' : 'light';
  setTheme(activeTheme);
}

// Initialize theme on page load and focus the display.
(function initializeTheme() {
  const savedTheme = localStorage.getItem('calculatorTheme') || 'dark';
  setTheme(savedTheme);
  display.focus();
})();

themeToggle.addEventListener('click', toggleTheme);

// Keep the input focused when the display area is clicked.
display.addEventListener('click', function() {
  display.focus();
});

// Handle all calculator button clicks via event delegation.
buttons.addEventListener('click', function(event) {
  const button = event.target.closest('button');
  if (!button || !buttons.contains(button)) return;

  const action = button.dataset.action;
  const value = button.dataset.value;
  const memoryAction = button.dataset.memory;

  if (action === 'clear') {
    clearDisplay();
    return;
  }

  if (action === 'backspace') {
    deleteLast();
    return;
  }

  if (action === 'percent') {
    handlePercent();
    return;
  }

  if (action === 'equals') {
    calculate();
    return;
  }

  if (memoryAction) {
    if (memoryAction === 'add') {
      memoryAdd();
    } else if (memoryAction === 'subtract') {
      memorySubtract();
    } else if (memoryAction === 'recall') {
      memoryRecall();
    } else if (memoryAction === 'clear') {
      memoryClear();
    }
    return;
  }

  if (value) {
    appendValue(value);
  }
});

// Memory buttons support add, subtract, recall, and clear operations.
function memoryAdd() {
  const current = parseFloat(display.value) || 0;
  memoryValue += current;
}

function memorySubtract() {
  const current = parseFloat(display.value) || 0;
  memoryValue -= current;
}

function memoryRecall() {
  display.value = String(memoryValue);
  display.setSelectionRange(display.value.length, display.value.length);
  display.focus();
}

function memoryClear() {
  memoryValue = 0;
}

// Load and save history to localStorage so entries persist between page reloads.
function loadHistory() {
  const saved = localStorage.getItem('calculatorHistory');
  historyEntries = saved ? JSON.parse(saved) : [];
  renderHistory();
}

function saveHistory() {
  localStorage.setItem('calculatorHistory', JSON.stringify(historyEntries));
}

function addHistoryEntry(expression, result) {
  // Avoid adding duplicate entries when the same expression is entered repeatedly.
  if (historyEntries.length && historyEntries[0].expression === expression && historyEntries[0].result === result) {
    return;
  }

  historyEntries.unshift({ expression, result });
  if (historyEntries.length > 10) {
    historyEntries = historyEntries.slice(0, 10);
  }
  saveHistory();
  renderHistory();
}

// Remove one history row by index.
function deleteHistoryEntry(index) {
  historyEntries.splice(index, 1);
  saveHistory();
  renderHistory();
}

// Display history entries or an empty state message.
function renderHistory() {
  if (!historyEntries.length) {
    historyList.innerHTML = '<div class="history-empty">No calculations yet.</div>';
    return;
  }

  historyList.innerHTML = historyEntries.map((entry, index) => `
    <div class="history-item" data-index="${index}">
      <div class="history-expression">${entry.expression}</div>
      <div class="history-right">
        <div class="history-result">${entry.result}</div>
        <button class="history-delete" type="button" data-index="${index}" aria-label="Delete history">×</button>
      </div>
    </div>
  `).join('');
}

// Handle history panel clicks: delete an entry or load an expression back into the display.
historyList.addEventListener('click', function(event) {
  const deleteButton = event.target.closest('.history-delete');
  if (deleteButton) {
    const index = Number(deleteButton.dataset.index);
    deleteHistoryEntry(index);
    return;
  }

  const item = event.target.closest('.history-item');
  if (!item) return;
  const index = Number(item.dataset.index);
  const entry = historyEntries[index];
  if (entry) {
    display.value = entry.expression;
    display.setSelectionRange(display.value.length, display.value.length);
    display.focus();
  }
});

// Clear the full stored history and update the UI.
clearHistoryBtn.addEventListener('click', function() {
  historyEntries = [];
  saveHistory();
  renderHistory();
});

// Toggle the history panel open and closed.
toggleHistoryBtn.addEventListener('click', function() {
  const isOpen = historyPanel.classList.contains('open');
  setHistoryPanelState(!isOpen);
});

loadHistory();
setHistoryPanelState(false);

function setHistoryPanelState(open) {
  historyPanel.classList.toggle('open', open);
  toggleHistoryBtn.textContent = open ? 'Hide' : 'Show';
}

// Insert a value at the current cursor position, handling operator and decimal validation.
function insertAtCursor(value) {
  const cur = display.value;
  const rawStart = display.selectionStart;
  const rawEnd = display.selectionEnd;
  const start = typeof rawStart === 'number' ? rawStart : cur.length;
  const end = typeof rawEnd === 'number' ? rawEnd : cur.length;
  const cursorAtEnd = document.activeElement !== display;
  const selectionStart = cursorAtEnd ? cur.length : start;
  const selectionEnd = cursorAtEnd ? cur.length : end;
  const left = cur.slice(0, selectionStart);
  const right = cur.slice(selectionEnd);
  const operators = ['+', '-', '*', '/'];
  const prevChar = left.slice(-1);
  const nextChar = right.charAt(0);

  if (operators.includes(value)) {
    if (left === '' && right === '') return;
    if (left === '' && operators.includes(nextChar)) return;
    if (operators.includes(prevChar)) return;
    if (operators.includes(nextChar)) return;
  }

  if (value === '.') {
    const leftToken = left.split(/[\+\-\*\/]/).pop() || '';
    const rightToken = right.split(/[\+\-\*\/]/)[0] || '';
    if (leftToken.includes('.') || rightToken.includes('.')) return;
    if (leftToken === '' && rightToken === '') {
      display.value = left + '0.' + right;
      const pos = start + 2;
      display.setSelectionRange(pos, pos);
      display.focus();
      return;
    }
  }

  display.value = left + value + right;
  const newPos = selectionStart + value.length;
  display.setSelectionRange(newPos, newPos);
  display.focus();
}

// Append a value to the current display expression.
function appendValue(value) {
  insertAtCursor(value);
}

function handlePercent() {
  // Convert the selected value or the last entered number to a percentage.
  const start = display.selectionStart || 0;
  const end = display.selectionEnd || 0;
  const cur = display.value;

  // If user selected a number, convert that selection to percent.
  if (start !== end) {
    const left = cur.slice(0, start);
    const sel = cur.slice(start, end);
    const right = cur.slice(end);
    if (/^\s*-?\d*\.?\d+\s*$/.test(sel)) {
      const num = parseFloat(sel);
      const replaced = String(num / 100);
      display.value = left + replaced + right;
      const pos = left.length + replaced.length;
      display.setSelectionRange(pos, pos);
      display.focus();
      return;
    }
  }

  // If no selection, convert the last number before the cursor.
  const pos = display.selectionStart || display.value.length;
  const before = cur.slice(0, pos);
  const match = before.match(/(-?\d*\.?\d+)$/);
  if (match) {
    const numStr = match[1];
    const num = parseFloat(numStr);
    const replacement = String(num / 100);
    const newVal = cur.slice(0, match.index) + replacement + cur.slice(pos);
    const newPos = (match.index || 0) + replacement.length;
    display.value = newVal;
    display.setSelectionRange(newPos, newPos);
    display.focus();
    return;
  }

  // If no valid number is found, leave the expression unchanged.
}

// Reset the display and place the cursor at the start.
function clearDisplay() {
  display.value = '';
  display.setSelectionRange(0, 0);
  display.focus();
}

// Delete selected text or the character immediately before the cursor.
function deleteLast() {
  const start = display.selectionStart ?? 0;
  const end = display.selectionEnd ?? 0;
  const cur = display.value;

  if (start !== end) {
    display.value = cur.slice(0, start) + cur.slice(end);
    display.setSelectionRange(start, start);
    display.focus();
    return;
  }

  if (start === 0) return;
  const left = cur.slice(0, start - 1);
  const right = cur.slice(end);
  display.value = left + right;
  const newPos = start - 1;
  display.setSelectionRange(newPos, newPos);
  display.focus();
}

// Move the cursor left or right within the display field.
function moveCursor(delta) {
  display.focus();
  const valueLength = display.value.length;
  const start = typeof display.selectionStart === 'number' ? display.selectionStart : valueLength;
  const end = typeof display.selectionEnd === 'number' ? display.selectionEnd : valueLength;
  const current = start !== end ? (delta < 0 ? Math.min(start, end) : Math.max(start, end)) : start;
  const newPos = Math.max(0, Math.min(valueLength, current + delta));
  display.setSelectionRange(newPos, newPos);
}

// Evaluate the current expression and show the result.
function calculate() {  
  const expr = display.value.trim();
  if (!expr) return;

  try {
    const normalized = expr
      .replace(/sqrt\(/g, 'Math.sqrt(')
      .replace(/log\(/g, 'Math.log(')
      .replace(/%/g, '/100');

    // Allow only safe calculator characters and function names.
const safe = normalized.replace(/Math\.(sqrt|log)\(/g, '(');
if (!/^[0-9+\-*/.()\s]*$/.test(safe)) {
      throw new Error('Invalid');
    }

    const result = Function('return ' + normalized)();

    if (!isFinite(result)) {
      display.value = 'Error: ÷ by 0';
      return;
    }

    const rounded = parseFloat(result.toPrecision(10));
    display.value = String(rounded);
    addHistoryEntry(expr, display.value);
    display.setSelectionRange(display.value.length, display.value.length);
    display.focus();
  } catch (e) {
    display.value = 'Error';
    display.setSelectionRange(display.value.length, display.value.length);
    display.focus();
  }
}

display.addEventListener('beforeinput', function(e) {
  if (e.inputType === 'insertText' && /[^0-9+\-*/.()]/.test(e.data)) {
    e.preventDefault();
  }
});

// Keyboard shortcuts for calculator entry and navigation.
document.addEventListener('keydown', function(e) {
  if (e.key >= '0' && e.key <= '9') {
    e.preventDefault();
    appendValue(e.key);
  } else if (e.key === '+') {
    e.preventDefault();
    appendValue('+');
  } else if (e.key === '%') {
    e.preventDefault();
    handlePercent();
  } else if (e.key === '-') {
    e.preventDefault();
    appendValue('-');
  } else if (e.key === '*') {
    e.preventDefault();
    appendValue('*');
  } else if (e.key === '/') {
    e.preventDefault();
    appendValue('/');
  } else if (e.key === '.') {
    e.preventDefault();
    appendValue('.');
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    moveCursor(-1);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    moveCursor(1);
  } else if (e.key === 'Backspace') {
    e.preventDefault();
    deleteLast();
  } else if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    calculate();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    clearDisplay();
  }
});
