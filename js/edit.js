// 持ち物編集画面
(function () {
  if (!guardAccess('teacher')) { return; }
  buildMenu('admin');
  buildFloatButton('管理者用画面へ', 'admin.html', 'green');
  const select = document.getElementById('item-select');
  const errorEl = document.getElementById('error');
  const listEl = document.getElementById('item-list');
  const addButton = document.getElementById('add-button');
  let candidates = [];

  // エラーメッセージを表示する
  function showError(msg) { errorEl.textContent = msg; }

  // 未登録の候補だけをプルダウンに並べる
  function renderSelect(items) {
    clearChildren(select);
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '持ち物を選択';
    select.appendChild(placeholder);
    candidates.forEach(function (c) {
      const registered = items.some(function (it) { return it.slot === c.slot; });
      if (registered) { return; }
      const option = document.createElement('option');
      option.value = String(c.slot);
      option.textContent = c.name;
      select.appendChild(option);
    });
  }

  // 持ち物一覧とプルダウンを描画する
  function render() {
    const items = getItems();
    renderSelect(items);
    clearChildren(listEl);
    items.forEach(function (it) {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.className = 'item-name';
      span.textContent = it.name;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'danger';
      del.textContent = '削除';
      del.addEventListener('click', function () {
        if (!confirm('「' + it.name + '」を削除しますか？')) { return; }
        removeItem(it.slot);
        showError('');
        render();
      });
      li.appendChild(span);
      li.appendChild(del);
      listEl.appendChild(li);
    });
  }

  // 追加ボタンの処理（選択チェック後に、候補ごとに決まった枠番号で追加）
  function onAdd() {
    const items = getItems();
    if (items.length >= MAX_ITEMS) {
      showError('持ち物は' + MAX_ITEMS + '件までです。追加するには既存の持ち物を削除してください');
      return;
    }
    if (select.value === '') { showError('持ち物を選択してください'); return; }
    const slot = parseInt(select.value, 10);
    const candidate = candidates.filter(function (c) { return c.slot === slot; })[0];
    if (!candidate) { showError('持ち物を選択してください'); return; }
    if (findItemBySlot(slot)) { showError('同じ持ち物がすでにあります'); return; }
    addItem(candidate.name, slot);
    showError('');
    render();
  }

  addButton.addEventListener('click', onAdd);
  Promise.all([fetchJson('data/item-candidates.json'), initStorage()]).then(function (r) {
    candidates = r[0];
    render();
  }).catch(function () { showError('データを読み込めませんでした'); });
})();
