// 持ち物リスト画面
(function () {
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
    items.forEach(function (it) {
      const li = document.createElement('li');
      li.textContent = it.name;
      ul.appendChild(li);
    });
    content.appendChild(ul);
  }

  initStorage().then(render).catch(function () { showLoadError(content); });
})();
