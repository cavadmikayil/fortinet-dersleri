// CLI arayışı: qrup filtri və axtarış
(function () {
    var $ = function (id) { return document.getElementById(id); };
    var ICONS = new URL('icons.svg', document.currentScript.src).href;
    var icon = function (n) { return '<svg class="icon" aria-hidden="true"><use href="' + ICONS + '#' + n + '"></use></svg>'; };
    var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    var norm = function (s) { return String(s || '').toLocaleLowerCase('az').replace(/ı/g, 'i'); };
    var G = window.CLI_GROUPS;
    var total = G.reduce(function (s, g) { return s + g.items.length; }, 0);
    var active = 'all';

    function hl(text, term) {
        var safe = esc(text);
        if (!term) return safe;
        var n = norm(text), out = '', i = 0, p;
        while ((p = n.indexOf(term, i)) !== -1) {
            out += esc(text.slice(i, p)) + '<mark>' + esc(text.slice(p, p + term.length)) + '</mark>';
            i = p + term.length;
        }
        return out + esc(text.slice(i));
    }
    function chips() {
        $('cli-chips').innerHTML = [{ id: 'all', title: 'Hamısı', icon: 'layers', items: { length: total } }].concat(G).map(function (g) {
            return '<button type="button" class="chip' + (g.id === active ? ' active' : '') + '" data-g="' + g.id + '" aria-pressed="' + (g.id === active) + '">' +
                icon(g.icon) + ' ' + esc(g.title) + ' <span class="n">' + g.items.length + '</span></button>';
        }).join('');
    }
    function render() {
        var term = norm($('cli-search').value.trim());
        var n = 0;
        $('cli-list').innerHTML = G.filter(function (g) { return active === 'all' || g.id === active || term; }).map(function (g) {
            var items = g.items.filter(function (it) { return !term || [it.t, it.d, it.c].some(function (s) { return norm(s).indexOf(term) !== -1; }); });
            n += items.length;
            if (!items.length) return '';
            return '<section class="cli-group" id="g-' + g.id + '"><h2>' + icon(g.icon) + ' ' + esc(g.title) + '</h2>' + items.map(function (it) {
                return '<article class="cli-item"><p class="cli-title">' + hl(it.t, term) + '</p><p class="cli-desc">' + hl(it.d, term) + '</p>' +
                    '<div class="code-block"><button type="button" class="copy-btn">Kopyala</button><pre><code>' + hl(it.c, term) + '</code></pre></div></article>';
            }).join('') + '</section>';
        }).join('') || '<p class="empty">Heç nə tapılmadı.</p>';
        $('cli-count').textContent = term ? n + ' əmr tapıldı' : total + ' əmr nümunəsi';
    }
    $('cli-chips').addEventListener('click', function (e) {
        var b = e.target.closest('[data-g]');
        if (!b) return;
        active = b.dataset.g;
        chips();
        render();
    });
    $('cli-search').addEventListener('input', render);
    document.addEventListener('click', function (e) {
        var btn = e.target.closest('.copy-btn');
        if (!btn) return;
        var text = btn.parentNode.querySelector('code').innerText;
        var done = function () { btn.textContent = 'Kopyalandı!'; setTimeout(function () { btn.textContent = 'Kopyala'; }, 2000); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, done); else done();
    });
    chips();
    render();
})();
