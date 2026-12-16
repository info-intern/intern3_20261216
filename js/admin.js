// 管理者用画面（忘れ物一覧）
(function () {
  buildMenu('admin');
  buildFloatButton('持ち物編集', 'edit.html', 'green');
  const content = document.getElementById('content');
  const select = document.getElementById('sort-select');
  let students = [];

  // 見出しとリストのまとまりを追加する
  function appendGroup(title, names, emptyText) {
    const h = document.createElement('h2');
    h.textContent = title;
    content.appendChild(h);
    if (names.length === 0) {
      const p = document.createElement('p');
      p.className = 'message';
      p.textContent = emptyText;
      content.appendChild(p);
      return;
    }
    const ul = document.createElement('ul');
    names.forEach(function (n) {
      const li = document.createElement('li');
      li.textContent = n;
      ul.appendChild(li);
    });
    content.appendChild(ul);
  }

  // 忘れ物一覧を描画する
  function render() {
    const nb = getNotBrought();
    const items = getItems();
    clearChildren(content);
    if (select.value === 'student') {
      students.forEach(function (s) {
        const names = items.filter(function (it) {
          return nb[String(s.id)].indexOf(it.slot) >= 0;
        }).map(function (it) { return it.name; });
        appendGroup(s.name, names, '忘れ物なし');
      });
    } else {
      items.forEach(function (it) {
        const names = students.filter(function (s) {
          return nb[String(s.id)].indexOf(it.slot) >= 0;
        }).map(function (s) { return s.name; });
        appendGroup(it.name, names, '全員持ってきています');
      });
    }
  }

  select.addEventListener('change', function () {
    saveAdminSortMode(select.value);
    render();
  });

  document.getElementById('reset-button').addEventListener('click', function () {
    if (!confirm('忘れ物の状態を初期状態に戻します。よろしいですか？')) { return; }
    resetNotBrought();
    render();
  });

  select.value = getAdminSortMode();
  Promise.all([loadStudents(), initStorage()]).then(function (r) {
    students = r[0];
    render();
  }).catch(function () { showLoadError(content); });
})();
