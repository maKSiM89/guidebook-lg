// Ukrainian lives in index.html. With ?lang=en the page is filled from i18n/en.json:
//   data-i18n="cut.title"          text (string) or the block's own p/li, in order (array)
//   data-i18n-attr="alt:cut.alt"   one attribute
(() => {
    const root = document.documentElement;
    const english = new URLSearchParams(location.search).get('lang') === 'en';
    const ready = new Promise(done => document.addEventListener('DOMContentLoaded', done));

    const translate = texts => {
        const find = key => {
            const value = key.split('.').reduce((node, part) => node?.[part], texts);
            if (value === undefined) console.warn(`i18n: no translation for "${key}"`);
            return value;
        };

        const fillList = (block, items, key) => {
            // A paragraph with its own key inside is translated separately.
            const targets = [...block.children].filter(el => el.matches('p, li') && !el.querySelector('[data-i18n]'));
            if (targets.length !== items.length) {
                console.warn(`i18n: "${key}" has ${items.length} items, the page needs ${targets.length}`);
                return;
            }
            targets.forEach((el, i) => el.innerHTML = items[i]);
        };

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.dataset.i18n;
            const value = find(key);
            if (Array.isArray(value)) fillList(el, value, key);
            else if (value !== undefined) el.innerHTML = value;
        });

        document.querySelectorAll('[data-i18n-attr]').forEach(el => {
            const [attr, key] = el.dataset.i18nAttr.split(':');
            const value = find(key);
            if (value !== undefined) el.setAttribute(attr, value);
        });

        root.lang = 'en';
        document.querySelector('link[rel=canonical]').href =
            document.querySelector('link[rel=alternate][hreflang=en]').href;
        pointToUkrainian(document.querySelector('.lang'));
    };

    const pointToUkrainian = link => {
        link.href = location.pathname;
        link.lang = link.hreflang = 'uk';
        link.textContent = 'УКР';
        link.setAttribute('aria-label', 'Українська версія');
    };

    // Switching the language keeps the reader in the same section.
    ready.then(() => {
        const link = document.querySelector('.lang');
        link.addEventListener('click', () => link.hash = location.hash);
    });

    if (!english) return;

    root.classList.add('translating'); // hides the page, so Ukrainian does not flash
    const loaded = fetch('i18n/en.json').then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
    });
    Promise.all([loaded, ready])
        .then(([texts]) => translate(texts))
        .catch(e => console.warn('i18n: the page stays in Ukrainian.', e))
        .finally(() => {
            root.classList.remove('translating');
            // The English text has another length: return to the section from the address.
            if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' });
        });
})();
