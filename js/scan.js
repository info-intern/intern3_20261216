// スキャン用画面（読み取ったコードの生徒名・持ち物名を表示するだけ）
(function () {
  buildMenu('scan');
  buildFloatButton('持ち物チェックスキャン', 'check-scan.html', 'sky');
  const resultEl = document.getElementById('result');

  // コード番号から表示文字列を作る関数を返す
  function describeCode(students) {
    return function (code) {
      const pair = codeToPair(code);
      const item = findItemBySlot(pair.slot);
      const name = findStudentName(students, pair.studentId);
      if (isNaN(code) || !item || !name) { return '未登録のコードです（' + code + '）'; }
      return name + ' ／ ' + item.name;
    };
  }

  Promise.all([loadStudents(), initStorage()]).then(function (r) {
    setupScanner({
      startButton: document.getElementById('start-button'),
      resultEl: resultEl,
      historyEl: document.getElementById('history'),
      handleCode: describeCode(r[0])
    });
  }).catch(function () {
    document.getElementById('start-button').disabled = true;
    resultEl.textContent = 'データを読み込めませんでした';
  });
})();
