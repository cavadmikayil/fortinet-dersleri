// Quiz: mövzu seçimi, suallar, izah və nəticə
(function () {
    var $ = function (id) { return document.getElementById(id); };
    var ICONS = new URL('icons.svg', document.currentScript.src).href;
    var icon = function (n) { return '<svg class="icon" aria-hidden="true"><use href="' + ICONS + '#' + n + '"></use></svg>'; };
    var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    var CATS = window.CATALOG.categories, LESSONS = window.CATALOG.lessons, QUESTIONS = window.QUESTIONS;
    var lessonByQuiz = {};
    LESSONS.forEach(function (l) { lessonByQuiz[l.quiz] = l; });
    var count = {};
    QUESTIONS.forEach(function (q) { count[q.t] = (count[q.t] || 0) + 1; });

    function shuffle(a) {
        a = a.slice();
        for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
        return a;
    }
    function pool(topic) {
        if (topic === 'all') return QUESTIONS;
        if (topic.indexOf('cat:') === 0) {
            var c = topic.slice(4);
            return QUESTIONS.filter(function (q) { return lessonByQuiz[q.t] && lessonByQuiz[q.t].cat === c; });
        }
        return QUESTIONS.filter(function (q) { return q.t === topic; });
    }

    // Mövzu siyahısı
    var opts = ['<option value="all">Bütün mövzular (' + QUESTIONS.length + ' sual)</option>'];
    CATS.forEach(function (c) {
        var ls = LESSONS.filter(function (l) { return l.cat === c.id; });
        opts.push('<optgroup label="' + esc(c.label) + '">');
        opts.push('<option value="cat:' + c.id + '">Bütün ' + esc(c.short) + ' dərsləri (' + pool('cat:' + c.id).length + ' sual)</option>');
        ls.forEach(function (l) { opts.push('<option value="' + l.quiz + '">' + esc(l.title) + ' (' + (count[l.quiz] || 0) + ')</option>'); });
        opts.push('</optgroup>');
    });
    $('topic-select').innerHTML = opts.join('');
    var wanted = new URLSearchParams(location.search).get('t');
    if (wanted && $('topic-select').querySelector('option[value="' + CSS.escape(wanted) + '"]')) $('topic-select').value = wanted;

    function showBest() {
        var t = $('topic-select').value, best = Progress.quizBest()[t];
        $('best-score').innerHTML = best === undefined ? '' : icon('trophy') + ' Bu mövzu üzrə ən yaxşı nəticəniz: <strong>' + best + '%</strong>';
    }
    $('topic-select').addEventListener('change', showBest);
    showBest();

    var s = null;
    function screen(id) {
        ['start-screen', 'question-screen', 'result-screen'].forEach(function (x) { $(x).hidden = x !== id; });
        window.scrollTo(0, 0);
    }
    function start() {
        var topic = $('topic-select').value, n = $('count-select').value;
        var qs = shuffle(pool(topic));
        if (n !== 'all') qs = qs.slice(0, Number(n));
        s = {
            topic: topic, i: 0, score: 0, mistakes: [],
            qs: qs.map(function (q) { return { q: q, order: shuffle([0, 1, 2, 3]) }; })
        };
        screen('question-screen');
        show();
    }
    function show() {
        var item = s.qs[s.i], q = item.q, l = lessonByQuiz[q.t];
        $('q-counter').textContent = 'Sual ' + (s.i + 1) + ' / ' + s.qs.length;
        $('q-score').textContent = 'Düz: ' + s.score;
        $('q-progress').style.width = (s.i / s.qs.length * 100) + '%';
        $('q-topic').textContent = l ? l.title : '';
        $('q-text').textContent = q.q;
        $('q-explain').hidden = true;
        $('btn-next').hidden = true;
        $('q-options').innerHTML = item.order.map(function (a, k) {
            return '<button type="button" class="option-btn" data-a="' + a + '"><span class="letter">' + 'ABCD'[k] + '</span><span>' + esc(q.a[a]) + '</span></button>';
        }).join('');
    }
    $('q-options').addEventListener('click', function (e) {
        var b = e.target.closest('.option-btn');
        if (!b || b.disabled) return;
        var item = s.qs[s.i], ok = b.dataset.a === '0';
        $('q-options').querySelectorAll('.option-btn').forEach(function (x) {
            x.disabled = true;
            if (x.dataset.a === '0') x.classList.add('correct');
        });
        if (ok) s.score++; else { b.classList.add('wrong'); s.mistakes.push(item.q); }
        $('q-score').textContent = 'Düz: ' + s.score;
        $('q-explain').innerHTML = '<strong>' + icon(ok ? 'circle-check' : 'circle-x') + (ok ? ' Düzdür!' : ' Səhvdir.') + '</strong>' + esc(item.q.e);
        $('q-explain').hidden = false;
        $('btn-next').hidden = false;
        $('btn-next').querySelector('span').textContent = s.i === s.qs.length - 1 ? 'Nəticəyə bax' : 'Növbəti';
        $('btn-next').focus();
    });
    $('btn-next').addEventListener('click', function () {
        s.i++;
        if (s.i < s.qs.length) show(); else result();
    });
    function result() {
        var p = Math.round(s.score / s.qs.length * 100);
        if (lessonByQuiz[s.topic] || s.topic === 'all' || s.topic.indexOf('cat:') === 0) Progress.saveQuiz(s.topic, p);
        $('r-score').textContent = s.score + ' / ' + s.qs.length + ' (' + p + '%)';
        $('r-message').textContent = p >= 90 ? 'Əla! Mövzunu çox yaxşı bilirsiniz.' : p >= 70 ? 'Yaxşı nəticə. Səhv etdiyiniz sualların izahına baxın.' : 'Dərsi bir daha nəzərdən keçirib testi təkrarlayın.';
        $('r-review').innerHTML = s.mistakes.length ? '<h3 class="font-bold mt-6">Səhv cavablar</h3>' + s.mistakes.map(function (q) {
            return '<div class="review-item"><strong>' + esc(q.q) + '</strong><p class="ok">Düzgün cavab: ' + esc(q.a[0]) + '</p><p>' + esc(q.e) + '</p></div>';
        }).join('') : '';
        var l = lessonByQuiz[s.topic];
        $('r-lesson').hidden = !l;
        if (l) $('r-lesson').href = l.href;
        screen('result-screen');
    }
    $('btn-start').addEventListener('click', start);
    $('btn-retry').addEventListener('click', start);
    $('btn-home').addEventListener('click', function () { showBest(); screen('start-screen'); });
})();
