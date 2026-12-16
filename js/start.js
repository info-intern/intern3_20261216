// 起動時の役割選択画面（先生／生徒）
(function () {
  const studentForm = document.getElementById('student-form');
  const select = document.getElementById('student-select');
  const errorEl = document.getElementById('error');
  let loaded = false;

  // エラーメッセージを表示する
  function showError(msg) { errorEl.textContent = msg; }

  // 生徒名のプルダウンを作る（先頭は「名前を選択」）
  function renderSelect(students) {
    clearChildren(select);
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '名前を選択';
    select.appendChild(placeholder);
    students.forEach(function (s) {
      const option = document.createElement('option');
      option.value = String(s.id);
      option.textContent = s.name;
      select.appendChild(option);
    });
  }

  // 「先生」ボタン: 役割を保存して持ち物リストへ
  function onTeacher() {
    saveRole('teacher');
    clearStudentId();
    location.href = 'list.html';
  }

  // 「生徒」ボタン: 生徒名の選択欄を表示する
  function onStudent() {
    showError('');
    studentForm.hidden = false;
    if (loaded) { return; }
    loadStudents().then(function (students) {
      renderSelect(students);
      loaded = true;
    }).catch(function () { showError('データを読み込めませんでした'); });
  }

  // 「はじめる」ボタン: 選択チェック後、役割と生徒IDを保存して持ち物リストへ
  function onStart() {
    if (select.value === '') { showError('名前を選択してください'); return; }
    saveRole('student');
    saveStudentId(parseInt(select.value, 10));
    location.href = 'list.html';
  }

  document.getElementById('teacher-button').addEventListener('click', onTeacher);
  document.getElementById('student-button').addEventListener('click', onStudent);
  document.getElementById('go-button').addEventListener('click', onStart);
})();
