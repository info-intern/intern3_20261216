// 管理者用画面（持ってきた／持ってきてない一覧）
(function () {
  if (!guardAccess('teacher')) { return; }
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

  // メッセージ文を追加する
  function appendMessage(text) {
    const p = document.createElement('p');
    p.className = 'message';
    p.textContent = text;
    content.appendChild(p);
  }

  // 見出しと「持ってきた／持ってきてない」付きの一覧を追加する。
  // rows は [{ label, brought }]。全行が brought なら見出しに ✓、1つでも違えば × を付ける
  function appendStatusGroup(title, rows, emptyText) {
    const allOk = rows.every(function (r) { return r.brought; });
    appendHeading(title, allOk);
    if (rows.length === 0) {
      appendMessage(emptyText);
      return;
    }
    const ul = document.createElement('ul');
    rows.forEach(function (r) {
      const li = document.createElement('li');
      li.className = 'status-row';
      const label = document.createElement('span');
      label.textContent = r.label;
      const badge = document.createElement('span');
      badge.className = r.brought ? 'status-badge brought' : 'status-badge not-brought';
      badge.textContent = r.brought ? '持ってきた' : '持ってきてない';
      li.appendChild(label);
      li.appendChild(badge);
      ul.appendChild(li);
    });
    content.appendChild(ul);
  }

  // 生徒1人分の行（持ち物ごとの持参状況）を作る
  function buildStudentRows(student, items, nb) {
    const notBroughtSlots = nb[String(student.id)];
    return items.map(function (it) {
      return { label: it.name, brought: notBroughtSlots.indexOf(it.slot) < 0 };
    });
  }

  // 持ち物1つ分の行（生徒ごとの持参状況）を作る
  function buildItemRows(item, nb) {
    return students.map(function (s) {
      return { label: s.name, brought: nb[String(s.id)].indexOf(item.slot) < 0 };
    });
  }

  // 選択中の表示方法で一覧を描画する
  function render() {
    const nb = getNotBrought();
    const items = getItems();
    const mode = select.value;
    clearChildren(content);
    if (mode === 'item') {
      if (items.length === 0) { appendMessage('持ち物が登録されていません'); }
      items.forEach(function (it) {
        appendStatusGroup(it.name, buildItemRows(it, nb), '生徒がいません');
      });
      return;
    }
    // 生徒毎、または「持ってきた（✓の生徒）」「持ってきてない（×の生徒）」で絞り込み
    let shown = 0;
    students.forEach(function (s) {
      const rows = buildStudentRows(s, items, nb);
      const allOk = rows.every(function (r) { return r.brought; });
      if (mode === 'brought' && !allOk) { return; }
      if (mode === 'notBrought' && allOk) { return; }
      appendStatusGroup(s.name, rows, '持ち物が登録されていません');
      shown++;
    });
    if (shown === 0) { appendMessage('該当する生徒はいません'); }
  }

  select.addEventListener('change', function () {
    saveAdminSortMode(select.value);
    render();
  });

  document.getElementById('reset-button').addEventListener('click', function () {
    if (!confirm('持ってきた／持ってきてないの状態を初期状態に戻します。よろしいですか？')) { return; }
    resetNotBrought();
    render();
  });

  select.value = getAdminSortMode();
  Promise.all([loadStudents(), initStorage()]).then(function (r) {
    students = r[0];
    render();
  }).catch(function () { showLoadError(content); });
})();
