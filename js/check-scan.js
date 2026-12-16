// 持ち物チェックスキャン画面（読み取った持ち物を忘れ物から削除する）
(function () {
  if (!guardAccess('teacher')) { return; }
  buildMenu('scan');
  const resultEl = document.getElementById('result');

  // コードを処理して結果文字列を返す関数を作る
  function checkCode(students) {
    return function (code) {
      const pair = codeToPair(code);
      const item = findItemBySlot(pair.slot);
      const name = findStudentName(students, pair.studentId);
      if (isNaN(code) || !item || !name) { return '未登録のコードです（コード番号: ' + code + '）'; }
      const nb = getNotBrought();
      const list = nb[String(pair.studentId)];
      const index = list.indexOf(pair.slot);
      if (index < 0) { return name + 'さんの' + item.name + 'は確認済みです'; }
      list.splice(index, 1);
      saveNotBrought(nb);
      return name + 'さんの' + item.name + 'を確認しました';
    };
  }

  Promise.all([loadStudents(), initStorage()]).then(function (r) {
    setupScanner({
      startButton: document.getElementById('start-button'),
      resultEl: resultEl,
      historyEl: document.getElementById('history'),
      handleCode: checkCode(r[0])
    });
  }).catch(function () {
    document.getElementById('start-button').disabled = true;
    resultEl.textContent = 'データを読み込めませんでした';
  });
})();
