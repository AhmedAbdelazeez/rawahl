/*
 * Page localization, shared by every page (dashboard, settings, users, account).
 *
 * The markup and the KPI renderers are written in Arabic. In English this translates each Arabic
 * text node (and title / placeholder / aria-label / alt) through the phrase table in
 * i18n-phrases.js, and keeps the original so switching back restores it exactly. A
 * MutationObserver covers anything rendered later, so a new card only needs its phrase added to
 * the table. Arabic mode does the same for the few English data labels (window.I18N_PHRASES.ar).
 *
 * Load it in <head>, after i18n-phrases.js: it sets lang/dir before the first paint.
 * Uploaded data with no phrase (customer names, routes) is left as it was uploaded.
 */
(function () {
    'use strict';

    const ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];
    const ARABIC = /[\u0600-\u06FF]/;
    const NUMBER = /\d+(?:[.,]\d+)*/g;
    const tables = window.I18N_PHRASES || { en: {}, ar: {} };
    const originals = new WeakMap();      // text node -> { source, shown }
    const attrOriginals = new WeakMap();  // element -> { attr: { source, shown } }
    const html = document.documentElement;

    const isEnglish = () => html.lang === 'en';

    function find(text, table) {
        if (Object.prototype.hasOwnProperty.call(table, text)) return table[text];
        // "18 مؤشر أداء" is stored once as "# مؤشر أداء".
        const numbers = text.match(NUMBER);
        if (!numbers) return null;
        const key = text.replace(NUMBER, '#');
        if (!Object.prototype.hasOwnProperty.call(table, key)) return null;
        let i = 0;
        return table[key].replace(/#/g, () => numbers[i++] ?? '');
    }

    function lookup(text, table) {
        const direct = find(text, table);
        if (direct !== null) return direct;
        if (table !== tables.en) return null;
        // Built from known pieces: "الهامش:", "المبيعات (ر.س)", "الحافلات: الحالة", "المستهدف: 80%".
        const piece = p => ARABIC.test(p) ? lookup(p, table) : p;
        const colon = text.match(/^(.*\S)\s*:$/);
        if (colon) {
            const label = piece(colon[1]);
            return label === null ? null : label + ':';
        }
        const unit = text.match(/^(.*\S) \(([^()]+)\)$/);
        if (unit) {
            const label = piece(unit[1]), inside = piece(unit[2]);
            if (label !== null && inside !== null) return label + ' (' + inside + ')';
        }
        const at = text.indexOf(': ');
        if (at > 0) {
            const label = piece(text.slice(0, at)), rest = piece(text.slice(at + 2));
            if (label !== null && rest !== null) return label + ': ' + rest;
        }
        return null;
    }

    // In right-to-left text a leading sign jumps behind its number (10.7%-); this mark holds it.
    const SIGNED = /^[-\u2212+][\d.,]/;
    const holdSign = text => !isEnglish() && SIGNED.test(text) ? '\u200e' + text : text;

    // Translates one string into the current language; returns it unchanged when there is no phrase.
    function t(value) {
        if (typeof value !== 'string') return value;
        const en = isEnglish();
        if (en && !ARABIC.test(value)) return value;
        const text = value.trim().replace(/\s+/g, ' ');
        if (!text) return value;
        const found = lookup(text, en ? tables.en : tables.ar);
        if (found === null) return holdSign(value.trim()) === value.trim() ? value : holdSign(value.trim());
        return value.match(/^\s*/)[0] + holdSign(found) + value.match(/\s*$/)[0];
    }

    function translateNode(node) {
        const parent = node.parentElement;
        if (!parent || parent.closest('script, style, textarea, [data-no-i18n]')) return;
        const known = originals.get(node);
        const source = known && known.shown === node.data ? known.source : node.data;
        const shown = t(source);
        if (shown !== node.data) node.data = shown;
        if (shown !== source) originals.set(node, { source, shown });
        else originals.delete(node);
    }

    function translateAttrs(el) {
        for (const attr of ATTRS) {
            const current = el.getAttribute(attr);
            if (!current) continue;
            const store = attrOriginals.get(el) || {};
            const known = store[attr];
            const source = known && known.shown === current ? known.source : current;
            const shown = t(source);
            if (shown !== current) el.setAttribute(attr, shown);
            store[attr] = { source, shown };
            attrOriginals.set(el, store);
        }
        // Names that carry their own two versions (user names, departments).
        if (el.dataset && el.dataset.en !== undefined && el.dataset.ar !== undefined) {
            const name = (isEnglish() ? el.dataset.en : el.dataset.ar) || el.dataset.ar || el.dataset.en;
            if (el.textContent !== name) el.textContent = name;
        }
    }

    function translateTree(root) {
        if (root.nodeType === Node.TEXT_NODE) { translateNode(root); return; }
        if (root.nodeType !== Node.ELEMENT_NODE) return;
        translateAttrs(root);
        root.querySelectorAll('[title], [placeholder], [aria-label], [alt], [data-en]').forEach(translateAttrs);
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(translateNode);
    }

    function setLanguage(lang) {
        html.lang = lang === 'en' ? 'en' : 'ar';
        html.dir = html.lang === 'en' ? 'ltr' : 'rtl';
        translateTree(html);
        document.querySelectorAll('[data-lang-label]').forEach(el => {
            el.textContent = isEnglish() ? 'العربية' : 'English';
        });
    }

    // Used by the standalone pages; the dashboard has its own toggleLanguage() on top of this.
    function toggle() {
        const next = isEnglish() ? 'ar' : 'en';
        localStorage.setItem('lang', next);
        setLanguage(next);
    }

    window.RawahelI18n = {
        t,
        setLanguage,
        toggle,
        isEnglish,
        // Latin digits and the Gregorian calendar in both languages, so figures on a page match.
        locale: () => isEnglish() ? 'en-GB' : 'ar-SA-u-ca-gregory-nu-latn',
        chartFont: () => isEnglish() ? 'Outfit, Tajawal, sans-serif' : 'Tajawal, sans-serif'
    };

    // Chart labels are drawn on a canvas, out of reach of the observer.
    function hookCharts() {
        if (!window.Chart || window.Chart.__i18n) return;
        window.Chart.__i18n = true;
        window.Chart.register({
            id: 'rawahelI18n',
            beforeUpdate(chart) {
                const data = chart.config.data;
                if (Array.isArray(data.labels)) data.labels = data.labels.map(t);
                (data.datasets || []).forEach(d => { if (d.label) d.label = t(d.label); });
            }
        });
    }

    let saved = null;
    try { saved = localStorage.getItem('lang'); } catch (e) { /* storage blocked: Arabic */ }
    setLanguage(saved === 'en' ? 'en' : 'ar');

    new MutationObserver(changes => {
        for (const change of changes) {
            if (change.type === 'characterData') translateNode(change.target);
            else if (change.type === 'attributes') translateAttrs(change.target);
            else change.addedNodes.forEach(translateTree);
        }
        hookCharts();
    }).observe(html, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });

    document.addEventListener('DOMContentLoaded', () => { hookCharts(); setLanguage(html.lang); });
})();
