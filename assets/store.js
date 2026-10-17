// İrəliləyiş: oxunmuş dərslər və quiz nəticələri yalnız bu brauzerdə saxlanılır
(function () {
    function read(key, fallback) {
        try {
            var v = localStorage.getItem(key);
            return v ? JSON.parse(v) : fallback;
        } catch (e) {
            return fallback;
        }
    }
    function write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) { /* private rejim və s. */ }
    }
    window.Progress = {
        done: function () { return new Set(read('fd-done', [])); },
        setDone: function (href, on) {
            var s = this.done();
            if (on) s.add(href); else s.delete(href);
            write('fd-done', Array.from(s));
            return s;
        },
        quizBest: function () { return read('fd-quiz-best', {}); },
        saveQuiz: function (topic, percent) {
            var all = this.quizBest();
            if (all[topic] === undefined || percent > all[topic]) all[topic] = percent;
            write('fd-quiz-best', all);
            return all;
        }
    };
})();
