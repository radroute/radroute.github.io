/* Real addresses for a site that is a single page.
   The app keeps its own in-memory router, so this reads the address on load,
   opens the matching screen, and writes the address back as you move around.
   Hash addresses, because a static host cannot serve /germany without a 404. */
(function () {
    var mounted = false;
    var applying = false;

    function links() {
        return [].slice.call(document.querySelectorAll('a[href^="/"]'));
    }

    function clickPath(path) {
        var a = links().filter(function (el) { return el.getAttribute('href') === path; })[0];
        if (!a) return false;
        applying = true;
        a.click();
        setTimeout(function () { applying = false; }, 60);
        return true;
    }

    function currentRoute() {
        if (document.querySelector('.rt-jobs') || document.querySelector('.rt-numbers')) {
            var chip = document.querySelector('.rt-switcher a.is-current');
            if (chip) return chip.getAttribute('href');
        }
        if (document.querySelector('.rt-finder')) return '/compare';
        if (document.querySelector('.rt-guide')) return '/guide';
        if (document.querySelector('.rt-egypt')) return '/egypt';
        return '/';
    }

    function writeHash() {
        if (applying) return;
        var route = currentRoute();
        var want = route === '/' ? '#/' : '#' + route;
        if (location.hash !== want) {
            history.replaceState(null, '', want);
        }
    }

    function openFromHash() {
        var path = decodeURIComponent(location.hash.replace(/^#/, ''));
        if (!path || path === '/' || path === '') return;
        var attempt = 0;
        (function tryOpen() {
            if (clickPath(path)) {
                mounted = true;
                return;
            }
            if (attempt++ < 220) setTimeout(tryOpen, 180);
        })();
    }

    function start() {
        var root = document.getElementById('root');
        if (!root) return;
        openFromHash();
        var last = '';
        setInterval(function () {
            if (applying) return;
            var r = currentRoute();
            if (r !== last) {
                last = r;
                writeHash();
            }
        }, 250);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 400); });
    } else {
        setTimeout(start, 400);
    }

    window.addEventListener('hashchange', function () {
        var path = decodeURIComponent(location.hash.replace(/^#/, ''));
        if (!path) return;
        if (currentRoute() === path) return;
        clickPath(path);
    });
})();
