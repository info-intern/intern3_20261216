// 共通処理（ナビメニュー、右下ボタン、スキャナ等）

// 要素の子要素をすべて削除する（replaceChildren の代替）
function clearChildren(el) {
  while (el.firstChild) { el.removeChild(el.firstChild); }
}

// 役割に応じて画面の行き先を決める。移動した場合は false、そのまま表示してよい場合は true を返す。
// allowed は 'any'（誰でも）| 'teacher'（先生のみ）| 'student'（生徒のみ）
function guardAccess(allowed) {
  const role = getRole();
  if (role === null || (role === 'student' && getStudentId() === null)) {
    location.replace('index.html');
    return false;
  }
  if (allowed === 'teacher' && role !== 'teacher') {
    location.replace('list.html');
    return false;
  }
  if (allowed === 'student' && role !== 'student') {
    location.replace('check-scan.html');
    return false;
  }
  return true;
}

// 画面上部のヘッダー（役割表示と「切り替え」リンク）を生成する
function buildRoleHeader() {
  const header = document.getElementById('role-header');
  if (!header) { return; }
  const label = document.createElement('span');
  label.className = 'role-label';
  if (getRole() === 'student') {
    const studentId = getStudentId();
    label.textContent = '生徒';
    loadStudents().then(function (students) {
      const name = findStudentName(students, studentId);
      if (name !== '') { label.textContent = '生徒（' + name + '）'; }
    }).catch(function () {
      // 名前を取得できなくても「生徒」のまま表示する
    });
  } else {
    label.textContent = '先生';
  }
  const change = document.createElement('a');
  change.className = 'role-change';
  change.href = 'index.html';
  change.textContent = '切り替え';
  clearChildren(header);
  header.appendChild(label);
  header.appendChild(change);
}

// 画面下部のナビメニューと上部ヘッダーを生成する。currentKey は 'list' | 'scan' | 'admin'。
// 先生は3項目、生徒は2項目（スキャンは生徒用の scan.html）
function buildMenu(currentKey) {
  const nav = document.getElementById('menu');
  const defs = [{ key: 'list', label: '持ち物リスト', href: 'list.html' }];
  if (getRole() === 'student') {
    defs.push({ key: 'scan', label: 'スキャン', href: 'scan.html' });
  } else {
    defs.push({ key: 'scan', label: 'スキャン', href: 'check-scan.html' });
    defs.push({ key: 'admin', label: '管理者用', href: 'admin.html' });
  }
  buildRoleHeader();
  clearChildren(nav);
  defs.forEach(function (d) {
    const a = document.createElement('a');
    a.href = d.href;
    a.textContent = d.label;
    if (d.key === currentKey) { a.className = 'current'; }
    nav.appendChild(a);
  });
}

// 右下の遷移ボタンを生成する。color は 'green'
function buildFloatButton(label, href, color) {
  const a = document.createElement('a');
  a.className = 'float-button ' + color;
  a.href = href;
  a.textContent = label;
  document.body.appendChild(a);
}

// 「データを読み込めませんでした」を表示する
function showLoadError(container) {
  clearChildren(container);
  const p = document.createElement('p');
  p.className = 'message error';
  p.textContent = 'データを読み込めませんでした';
  container.appendChild(p);
}

// 生徒IDから生徒名を返す
function findStudentName(students, id) {
  for (let i = 0; i < students.length; i++) {
    if (students[i].id === id) { return students[i].name; }
  }
  return '';
}

// 連続読み取りスキャナを準備する。
// options: { startButton, resultEl, historyEl, handleCode(codeNumber) -> 結果文字列 }
function setupScanner(options) {
  const history = [];
  let running = false;
  let reader = null;

  // 結果表示と履歴（新しい順）を更新する
  function showResult(text) {
    options.resultEl.textContent = text;
    history.unshift(text);
    if (history.length > 50) { history.pop(); }
    clearChildren(options.historyEl);
    history.forEach(function (t) {
      const li = document.createElement('li');
      li.textContent = t;
      options.historyEl.appendChild(li);
    });
  }

  // 読み取りを止めてボタンを再開可能にする
  function stopRunning() {
    running = false;
    options.startButton.disabled = false;
    options.startButton.textContent = 'スキャン開始';
  }

  // リーダーを開き、「スキャン完了」ボタンが押されたら読み取った全コードを処理して終了する
  function readMulti() {
    reader.read(function (res) {
      if (res && res.status && res.data && res.data.codes) {
        const seen = {};
        res.data.codes.forEach(function (c) {
          if (seen[c.code]) { return; }
          seen[c.code] = true;
          showResult(options.handleCode(parseInt(c.code, 10)));
        });
      }
      stopRunning();
    });
  }

  // スキャン開始
  function start() {
    if (running) { return; }
    running = true;
    options.startButton.disabled = true;
    options.startButton.textContent = 'スキャン中...';
    reader = new IroatoReader('cc', {
      mode: IroatoReader.multi,
      analyzeLevel: 5,
      labelText: '続けてスキャンできます',
      buttonText: 'スキャン完了'
    });
    readMulti();
  }

  if (typeof IroatoReader === 'undefined') {
    options.startButton.disabled = true;
    options.resultEl.textContent = 'IroatoReader アプリで開いてください';
    return;
  }
  options.startButton.addEventListener('click', start);
}
