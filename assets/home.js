// Ana səhifə: statistika, növbəti dərs, kateqoriya filtri, axtarış və "Oxudum"
(function () {
    var $ = function (id) { return document.getElementById(id); };
    var ICONS = new URL('icons.svg', document.currentScript.src).href;
    var icon = function (n) { return '<svg class="icon" aria-hidden="true"><use href="' + ICONS + '#' + n + '"></use></svg>'; };
    var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    var norm = function (s) { return String(s || '').toLocaleLowerCase('az').replace(/ı/g, 'i'); };

    var CATS = window.CATALOG.categories;
    var LESSONS = [];
    CATS.forEach(function (c) {
        window.CATALOG.lessons.filter(function (l) { return l.cat === c.id; }).forEach(function (l, i) {
            LESSONS.push(Object.assign({ step: i + 1 }, l));
        });
    });
    var SECTIONS = window.LESSON_SECTIONS || {};
    var qCount = {};
    window.QUESTIONS.forEach(function (q) { qCount[q.t] = (qCount[q.t] || 0) + 1; });
    var active = CATS.some(function (c) { return '#' + c.id === location.hash; }) ? location.hash.slice(1) : 'all';

    function hl(text, term) {
        var safe = esc(text);
        if (!term) return safe;
        var n = norm(text), i = n.indexOf(term);
        if (i === -1) return safe;
        return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + term.length)) + '</mark>' + esc(text.slice(i + term.length));
    }

    function renderStats() {
        var done = Progress.done(), best = Progress.quizBest();
        var nDone = LESSONS.filter(function (l) { return done.has(l.href); }).length;
        var tested = LESSONS.filter(function (l) { return best[l.quiz] !== undefined; });
        var avg = tested.length ? Math.round(tested.reduce(function (s, l) { return s + best[l.quiz]; }, 0) / tested.length) : null;
        $('stat-done').textContent = nDone + ' / ' + LESSONS.length;
        $('stat-done-bar').style.width = (nDone / LESSONS.length * 100) + '%';
        $('stat-tests').textContent = tested.length + ' / ' + LESSONS.length;
        $('stat-tests-bar').style.width = (tested.length / LESSONS.length * 100) + '%';
        $('stat-avg').textContent = avg === null ? '—' : avg + '%';
        $('stat-q').textContent = window.QUESTIONS.length;

        var next = LESSONS.find(function (l) { return !done.has(l.href); });
        if (next) {
            var cat = CATS.find(function (c) { return c.id === next.cat; });
            $('next-label').textContent = 'Növbəti dərs · ' + cat.short + ' #' + next.step;
            $('next-title').textContent = next.title;
            $('next-desc').textContent = next.desc;
            $('next-go').href = next.href;
            $('next-quiz').href = 'quiz.html?t=' + encodeURIComponent(next.quiz);
            $('next-panel').hidden = false;
        } else {
            $('next-label').textContent = 'Təbriklər!';
            $('next-title').textContent = 'Bütün dərsləri oxumusunuz';
            $('next-desc').textContent = 'İndi bütün mövzular üzrə qarışıq testlə biliklərinizi yoxlayın.';
            $('next-go').href = 'quiz.html?t=all';
            $('next-quiz').hidden = true;
        }
    }

    function renderChips() {
        var chips = [{ id: 'all', short: 'Hamısı', icon: 'layers' }].concat(CATS);
        $('chips').innerHTML = chips.map(function (c) {
            var n = c.id === 'all' ? LESSONS.length : LESSONS.filter(function (l) { return l.cat === c.id; }).length;
            return '<button type="button" class="chip' + (c.id === active ? ' active' : '') + '" data-cat="' + c.id + '" aria-pressed="' + (c.id === active) + '">' +
                icon(c.icon) + ' ' + esc(c.short) + ' <span class="n">' + n + '</span></button>';
        }).join('');
    }

    function card(l, term, done, best) {
        var isDone = done.has(l.href);
        var b = best[l.quiz];
        return '<article class="lesson-card' + (isDone ? ' done' : '') + '">' +
            '<div class="card-top"><span class="step">#' + l.step + '</span><span class="tag">' + esc(l.tag) + '</span></div>' +
            '<h4>' + icon(l.icon) + '<a href="' + l.href + '">' + hl(l.title, term) + '</a></h4>' +
            '<p>' + hl(l.desc, term) + '</p>' +
            '<div class="card-actions">' +
            '<button type="button" class="done-btn small' + (isDone ? ' is-done' : '') + '" data-href="' + l.href + '" aria-pressed="' + isDone + '">' +
            icon(isDone ? 'circle-check' : 'circle-dot') + ' ' + (isDone ? 'Oxunub' : 'Oxudum') + '</button>' +
            '<a class="quiz-link" href="quiz.html?t=' + encodeURIComponent(l.quiz) + '">' + icon('notebook-pen') + ' Test (' + (qCount[l.quiz] || 0) + ')</a>' +
            (b !== undefined ? '<span class="best" title="Ən yaxşı nəticə">' + b + '%</span>' : '') +
            '</div></article>';
    }

    function renderList() {
        var term = norm($('search').value.trim());
        var done = Progress.done(), best = Progress.quizBest();
        var match = function (l) {
            if (!term) return true;
            var hay = [l.title, l.desc, l.tag].concat((SECTIONS[l.href.slice(8, -5)] || []).map(function (s) { return s[1]; }));
            return hay.some(function (h) { return norm(h).indexOf(term) !== -1; });
        };
        var html = '';
        var shown = 0;
        CATS.forEach(function (c) {
            if (active !== 'all' && active !== c.id && !term) return;
            var list = LESSONS.filter(function (l) { return l.cat === c.id && match(l); });
            if (!list.length) return;
            shown += list.length;
            html += '<div class="cat-head" id="cat-' + c.id + '"><span class="cat-icon">' + icon(c.icon) + '</span><div><h3>' + esc(c.label) + '</h3><p>' + esc(c.desc) + '</p></div></div>' +
                '<div class="card-list">' + list.map(function (l) { return card(l, term, done, best); }).join('') + '</div>';
        });
        $('lesson-list').innerHTML = html || '<p class="empty">Heç nə tapılmadı. Başqa söz yoxlayın.</p>';
        $('result-count').textContent = term ? shown + ' dərs tapıldı' : '';
    }

    $('chips').addEventListener('click', function (e) {
        var b = e.target.closest('[data-cat]');
        if (!b) return;
        active = b.dataset.cat;
        history.replaceState(null, '', active === 'all' ? location.pathname : '#' + active);
        renderChips();
        renderList();
    });
    $('search').addEventListener('input', renderList);
    $('lesson-list').addEventListener('click', function (e) {
        var b = e.target.closest('.done-btn[data-href]');
        if (!b) return;
        Progress.setDone(b.dataset.href, !b.classList.contains('is-done'));
        renderStats();
        renderList();
    });
    window.addEventListener('hashchange', function () {
        if (CATS.some(function (c) { return '#' + c.id === location.hash; })) {
            active = location.hash.slice(1);
            renderChips();
            renderList();
        }
    });

    renderStats();
    renderChips();
    renderList();
})();
