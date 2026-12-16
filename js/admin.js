// 管理者用画面（忘れ物一覧）
(function () {
  buildMenu('admin');
  buildFloatButton('持ち物編集', 'edit.html', 'green');
  const content = document.getElementById('content');
  const select = document.getElementById('sort-select');
  let students = [];

  // 見出しを追加する。allOk が true なら ✓（青）、false なら ×（赤）を横に付ける
  function appendHeading(title, allOk) {
    const h = document.createElement('h2');
    h.appendChild(document.createTextNode(title));
    const mark = document.createElement('span');
    mark.className = allOk ? 'heading-mark ok' : 'heading-mark ng';
    mark.textContent = allOk ? '✓' : '×';
    h.appendChild(mark);
    content.appendChild(h);
  }

  // 見出しとリストのまとまりを追加する（持ち物毎の表示用）
  function appendGroup(title, names, emptyText) {
    appendHeading(title, names.length === 0);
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

  // 生徒名の見出しと、持ち物ごとの「持ってきた／持ってきてない」表示を追加する。
  // filter が 'brought' / 'notBrought' のときは該当する持ち物だけを表示し、1件もなければ何も追加せず false を返す
  function appendStudentStatus(student, allItems, notBroughtSlots, filter) {
    const items = allItems.filter(function (it) {
      const notBrought = notBroughtSlots.indexOf(it.slot) >= 0;
      if (filter === 'brought') { return !notBrought; }
      if (filter === 'notBrought') { return notBrought; }
      return true;
    });
    if (filter && items.length === 0) { return false; }
    const allOk = allItems.every(function (it) { return notBroughtSlots.indexOf(it.slot) < 0; });
    appendHeading(student.name, allOk);
    if (items.length === 0) {
      const p = document.createElement('p');
      p.className = 'message';
      p.textContent = '持ち物が登録されていません';
      content.appendChild(p);
      return;
    }
    const ul = document.createElement('ul');
    items.forEach(function (it) {
      const li = document.createElement('li');
      li.className = 'status-row';
      const name = document.createElement('span');
      name.textContent = it.name;
      const badge = document.createElement('span');
      if (notBroughtSlots.indexOf(it.slot) >= 0) {
        badge.className = 'status-badge not-brought';
        badge.textContent = '持ってきてない';
      } else {
        badge.className = 'status-badge brought';
        badge.textContent = '持ってきた';
      }
      li.appendChild(name);
      li.appendChild(badge);
      ul.appendChild(li);
    });
    content.appendChild(ul);
    return true;
  }

  // 忘れ物一覧を描画する
  function render() {
    const nb = getNotBrought();
    const items = getItems();
    clearChildren(content);
    const mode = select.value;
    if (mode === 'student') {
      students.forEach(function (s) {
        appendStudentStatus(s, items, nb[String(s.id)], null);
      });
    } else if (mode === 'brought' || mode === 'notBrought') {
      let shown = 0;
      students.forEach(function (s) {
        if (appendStudentStatus(s, items, nb[String(s.id)], mode)) { shown++; }
      });
      if (shown === 0) {
        const p = document.createElement('p');
        p.className = 'message';
        p.textContent = '該当する持ち物はありません';
        content.appendChild(p);
      }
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
