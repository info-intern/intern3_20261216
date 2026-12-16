// 生徒用スキャン画面（読み取った自分の持ち物に持ち物リストのチェックを付ける）
(function () {
  if (!guardAccess('student')) { return; }
  buildMenu('scan');
  const resultEl = document.getElementById('result');
  const myId = getStudentId();

  // コードを処理して結果文字列を返す関数を作る
  function checkCode(code) {
    const pair = codeToPair(code);
    const item = findItemBySlot(pair.slot);
    if (isNaN(code) || !item || pair.studentId > STUDENT_COUNT) { return '未登録のコードです（コード番号: ' + code + '）'; }
    if (pair.studentId !== myId) { return 'あなたの持ち物のコードではありません'; }
    const checks = getHomeChecks();
    const key = String(myId);
    const list = Array.isArray(checks[key]) ? checks[key] : [];
    if (list.indexOf(pair.slot) >= 0) { return item.name + 'はチェック済みです'; }
    list.push(pair.slot);
    checks[key] = list;
    saveHomeChecks(checks);
    return item.name + 'をチェックしました';
  }

  initStorage().then(function () {
    setupScanner({
      startButton: document.getElementById('start-button'),
      resultEl: resultEl,
      historyEl: document.getElementById('history'),
      handleCode: checkCode
    });
  }).catch(function () {
    document.getElementById('start-button').disabled = true;
    resultEl.textContent = 'データを読み込めませんでした';
  });
})();
