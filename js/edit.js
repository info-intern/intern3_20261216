// 持ち物編集画面
(function () {
  buildMenu('admin');
  buildFloatButton('管理者用画面へ', 'admin.html', 'green');
  const input = document.getElementById('item-name');
  const errorEl = document.getElementById('error');
  const listEl = document.getElementById('item-list');
  const addButton = document.getElementById('add-button');

  // エラーメッセージを表示する
  function showError(msg) { errorEl.textContent = msg; }

  // 持ち物一覧を描画する
  function render() {
    const items = getItems();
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

  // 追加ボタンの処理（入力チェック後に追加）
  function onAdd() {
    const name = input.value.trim();
    const items = getItems();
    if (items.length >= MAX_ITEMS) {
      showError('持ち物は' + MAX_ITEMS + '件までです。追加するには既存の持ち物を削除してください');
      return;
    }
    if (name === '') { showError('持ち物名を入力してください'); return; }
    if (name.length > 20) { showError('持ち物名は20文字以内で入力してください'); return; }
    for (let i = 0; i < items.length; i++) {
      if (items[i].name === name) { showError('同じ名前の持ち物がすでにあります'); return; }
    }
    addItem(name);
    input.value = '';
    showError('');
    render();
  }

  addButton.addEventListener('click', onAdd);
  initStorage().then(render).catch(function () { showError('データを読み込めませんでした'); });
})();
