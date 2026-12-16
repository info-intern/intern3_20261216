// 持ち物リスト画面
(function () {
  if (!guardAccess('any')) { return; }
  const content = document.getElementById('content');
  buildMenu('list');

  // 持ち物一覧を描画する
  function render() {
    const items = getItems();
    clearChildren(content);
    if (items.length === 0) {
      const p = document.createElement('p');
      p.className = 'message';
      p.textContent = '持ち物が登録されていません';
      content.appendChild(p);
      return;
    }
    const ul = document.createElement('ul');
    const isStudent = getRole() === 'student';
    const checkedSlots = isStudent ? getCheckedSlots(getStudentId()) : [];
    items.forEach(function (it) {
      const li = document.createElement('li');
      if (isStudent) {
        // 生徒用: 左端に操作できないチェックボックス（スキャンで自動的に付く）
        const checked = checkedSlots.indexOf(it.slot) >= 0;
        li.className = checked ? 'check-row checked' : 'check-row';
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = checked;
        box.disabled = true;
        li.appendChild(box);
        const name = document.createElement('span');
        name.textContent = it.name;
        li.appendChild(name);
      } else {
        li.textContent = it.name;
      }
      ul.appendChild(li);
    });
    content.appendChild(ul);
  }

  // 生徒用: 黒板の左上に、自分のチェックをすべて外すリセットボタンを置く
  function buildResetButton() {
    const title = document.querySelector('h1');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'board-reset';
    button.textContent = 'リセット';
    button.addEventListener('click', function () {
      if (!confirm('持ち物リストのチェックをすべて外します。よろしいですか？')) { return; }
      const checks = getHomeChecks();
      checks[String(getStudentId())] = [];
      saveHomeChecks(checks);
      render();
    });
    title.className = 'with-reset';
    title.insertBefore(button, title.firstChild);
  }

  if (getRole() === 'student') { buildResetButton(); }
  initStorage().then(render).catch(function () { showLoadError(content); });
})();
