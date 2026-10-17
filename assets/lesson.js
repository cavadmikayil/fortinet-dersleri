(function () {
    // Tab-lar: <div data-tabs> içindəki .tab-btn[data-pane] düymələri id-si data-pane olan paneli göstərir
    document.querySelectorAll('[data-tabs]').forEach(function (bar) {
        var buttons = Array.prototype.slice.call(bar.querySelectorAll('.tab-btn'));
        bar.setAttribute('role', 'tablist');
        function activate(target) {
            buttons.forEach(function (btn) {
                var on = btn === target;
                btn.classList.toggle('active-tab', on);
                btn.classList.toggle('inactive-tab', !on);
                btn.setAttribute('aria-selected', String(on));
                var pane = document.getElementById(btn.dataset.pane);
                if (pane) pane.classList.toggle('hidden', !on);
            });
        }
        buttons.forEach(function (btn) {
            btn.setAttribute('role', 'tab');
            btn.addEventListener('click', function () { activate(btn); });
        });
        activate(bar.querySelector('.active-tab') || buttons[0]);
    });

    // Kod bloklarına "Kopyala" düyməsi
    document.querySelectorAll('.code-block').forEach(function (block) {
        if (block.querySelector('.copy-btn') || block.classList.contains('no-copy')) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'copy-btn';
        btn.textContent = 'Kopyala';
        block.insertBefore(btn, block.firstChild);
    });

    function fallbackCopy(text) {
        var area = document.createElement('textarea');
        area.value = text;
        area.className = 'sr-only';
        document.body.appendChild(area);
        area.select();
        try { document.execCommand('copy'); } catch (e) { /* dəstəklənmir */ }
        document.body.removeChild(area);
    }
    document.addEventListener('click', function (e) {
        var btn = e.target.closest('.copy-btn');
        if (!btn) return;
        var text = btn.closest('.code-block').querySelector('code').innerText;
        var done = function () {
            btn.textContent = 'Kopyalandı!';
            setTimeout(function () { btn.textContent = 'Kopyala'; }, 2000);
        };
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
        } else {
            fallbackCopy(text);
            done();
        }
    });

    // "Oxudum" düyməsi
    var KEY = 'fd-done';
    function read() {
        try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
    }
    function write(list) {
        try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* private rejim */ }
    }
    document.querySelectorAll('.done-btn[data-href]').forEach(function (btn) {
        var href = btn.dataset.href;
        var use = btn.querySelector('use');
        function paint(on) {
            btn.classList.toggle('is-done', on);
            btn.setAttribute('aria-pressed', String(on));
            if (use) use.setAttribute('href', use.getAttribute('href').replace(/#.*$/, on ? '#circle-check' : '#circle-dot'));
            btn.querySelector('span').textContent = on ? 'Oxunub' : 'Oxudum';
        }
        paint(read().indexOf(href) !== -1);
        btn.addEventListener('click', function () {
            var list = read();
            var i = list.indexOf(href);
            if (i === -1) list.push(href); else list.splice(i, 1);
            write(list);
            paint(i === -1);
        });
    });
})();
