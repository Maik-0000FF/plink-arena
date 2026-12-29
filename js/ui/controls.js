// SPDX-FileCopyrightText: 2026 Maik-0000FF
// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';

/* ======================================================================
   Building blocks of the interface (built once, used everywhere)
   ====================================================================== */
// Open list of a choice, in CSS pixels. room: smallest height that is enough for the entries, gap: to the button, edge: to the window
const LIST = { room: 160, gap: 2, edge: 8 };
const UI = {
  closeOpen: null,
  ids: 0,
  // Unique id for an element that another one refers to
  name(e, kind) {
    e.id = kind + UI.ids++;
    return e.id;
  },
  // The arrow keys move the focus between the elements of a group. go(n): what follows besides that
  arrows(parent, all, keys, go = () => {}) {
    parent.addEventListener('keydown', e => {
      const d = keys[e.key],
        i = all.indexOf(document.activeElement);
      if (!d || i < 0) return;
      e.preventDefault();
      const n = (i + d + all.length) % all.length;
      go(n);
      all[n].focus();
    });
  },
  // Explanation below a control, also read out by screen readers. Without a text nothing is added
  hint(field, control, text) {
    if (!text) return;
    const h = el('div', 'ui-hint', text);
    control.setAttribute('aria-describedby', UI.name(h, 'hint'));
    field.append(h);
  },
  /* Button with a list. preview(canvas, value) is optional and draws a picture above the entries of the open list.
     Without enough room for picture and entries there is no picture
     Action                                    Preview         Value
     list opens                                current entry   stays
     pointer, arrow keys, Home or End          that entry      stays
     click on an entry, Enter or space         list closes     that entry
     click or wheel on the picture             stays, scrolls  stays
     page scrolls, window changes its size     list closes     stays
     Escape, Tab, click beside the list        list closes     stays */
  choice(parent, { label, hint, options, value, onChange, preview }) {
    const wrap = el('div', 'ui-field'),
      lab = el('div', 'ui-label'),
      btn = el('button', 'ui-choice');
    lab.append(el('span', '', label));
    btn.type = 'button';
    // For screen readers: the name of the field, its value, and while the list is open the entry the arrow keys have reached
    btn.setAttribute('role', 'combobox');
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-labelledby', UI.name(lab, 'label'));
    wrap.append(lab, btn);
    UI.hint(wrap, btn, hint);
    parent.append(wrap);
    let opts = options,
      cur = value,
      disabled = false,
      list = null,
      items = null,
      picture = null,
      hi = 0;
    const render = () => {
      let o = opts.find(x => x.value === cur);
      if (!o && opts.length) {
        o = opts[0];
        cur = o.value;
      }
      btn.textContent = o ? o.label : '-';
      btn.disabled = disabled;
      wrap.classList.toggle('off', disabled);
    };
    const close = () => {
      if (!list) return;
      list.remove();
      list = items = picture = null;
      UI.closeOpen = null;
      btn.setAttribute('aria-expanded', 'false');
      btn.removeAttribute('aria-controls');
      btn.removeAttribute('aria-activedescendant');
    };
    const mark = () => {
      [...items.children].forEach((c, i) => c.classList.toggle('hi', i === hi));
      const c = items.children[hi];
      if (!c) return;
      c.scrollIntoView({ block: 'nearest' });
      btn.setAttribute('aria-activedescendant', c.id);
    };
    const show = () => {
      if (picture) preview(picture, opts[hi].value);
    };
    const reach = i => {
      hi = i;
      mark();
      show();
    };
    const select = v => {
      close();
      if (v !== cur) {
        cur = v;
        render();
        if (onChange) onChange(v);
      }
    };
    const open = () => {
      if (disabled || !opts.length) return;
      if (UI.closeOpen) UI.closeOpen();
      list = el('div', 'ui-list');
      // Otherwise the button would lose the focus, and the list would close
      list.addEventListener('mousedown', e => e.preventDefault());
      if (preview) {
        picture = el('canvas', 'ui-preview');
        // Screen readers read out the name of the entry
        picture.setAttribute('aria-hidden', 'true');
        // The wheel counts in pixels or in lines
        picture.addEventListener('wheel', e => items.scrollBy(0, e.deltaY * (e.deltaMode ? items.children[0].offsetHeight : 1)));
        list.append(picture);
      }
      items = el('div', 'ui-items');
      items.setAttribute('role', 'listbox');
      items.setAttribute('aria-labelledby', lab.id);
      btn.setAttribute('aria-controls', UI.name(items, 'list'));
      list.append(items);
      hi = Math.max(
        0,
        opts.findIndex(o => o.value === cur),
      );
      opts.forEach((o, i) => {
        const it = el('div', 'ui-item' + (o.value === cur ? ' sel' : ''), o.label);
        it.setAttribute('role', 'option');
        it.setAttribute('aria-selected', String(o.value === cur));
        UI.name(it, 'option');
        it.addEventListener('mousedown', e => {
          if (e.button === 0) select(o.value);
        });
        it.addEventListener('mousemove', () => {
          if (hi !== i) reach(i);
        });
        items.append(it);
      });
      document.body.append(list);
      const r = btn.getBoundingClientRect(),
        below = window.innerHeight - r.bottom - LIST.edge,
        above = r.top - LIST.edge;
      list.style.minWidth = r.width + 'px';
      list.style.left = r.left + 'px';
      // Drawn before the list gets its place, so that its height is known. The entries begin below it
      show();
      let need = LIST.room + items.getBoundingClientRect().top - list.getBoundingClientRect().top;
      if (picture && Math.max(below, above) < need) {
        picture.remove();
        picture = null;
        need = LIST.room;
      }
      if (below >= need || below >= above) {
        list.style.top = r.bottom + LIST.gap + 'px';
        list.style.maxHeight = below + 'px';
      } else {
        list.style.bottom = window.innerHeight - r.top + LIST.gap + 'px';
        list.style.maxHeight = above + 'px';
      }
      UI.closeOpen = close;
      btn.setAttribute('aria-expanded', 'true');
      mark();
    };
    btn.addEventListener('click', () => (list ? close() : open()));
    btn.addEventListener('blur', () => close());
    // Space acts when it is pressed. Some browsers would send a click as well when it is released
    btn.addEventListener('keyup', e => {
      if (e.key === ' ') e.preventDefault();
    });
    btn.addEventListener('keydown', e => {
      if (!list) {
        if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
          e.preventDefault();
          open();
        }
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        reach(Math.min(opts.length - 1, hi + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        reach(Math.max(0, hi - 1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        reach(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        reach(opts.length - 1);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select(opts[hi].value);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } // otherwise the menu would go back a page as well
      else if (e.key === 'Tab') close();
    });
    render();
    return {
      get: () => cur,
      set(v) {
        cur = v;
        render();
      },
      setOptions(o, v) {
        opts = o;
        if (v !== undefined) cur = v;
        render();
      },
      setDisabled(d) {
        disabled = d;
        if (d) close();
        render();
      },
      show(s) {
        wrap.classList.toggle('hidden', !s);
      },
    };
  },
  /* exact: [from, to], a measured value in this range is kept as it is, although the slider cannot show it exactly
     Value given                               get() and label
     within the slider, fits the steps         the value
     between two steps or beyond the ends      with exact and in its range the value, otherwise the nearest the slider can show
     not a number                              where the slider stands */
  slider(parent, { label, hint, min, max, step, value, exact, format, onChange }) {
    const wrap = el('div', 'ui-field'),
      lab = el('div', 'ui-label'),
      name = el('span', '', label),
      val = el('span', 'val'),
      inp = el('input', 'ui-slider');
    lab.append(name, val);
    inp.type = 'range';
    inp.min = min;
    inp.max = max;
    inp.step = step;
    inp.value = value;
    inp.setAttribute('aria-labelledby', UI.name(name, 'label'));
    wrap.append(lab, inp);
    UI.hint(wrap, inp, hint);
    parent.append(wrap);
    let cur;
    const take = v => {
      cur = exact && v > exact[0] && v < exact[1] ? v : Number(inp.value);
      val.textContent = format ? format(cur) : String(cur);
      inp.setAttribute('aria-valuetext', val.textContent);
    };
    inp.addEventListener('input', () => {
      take();
      if (onChange) onChange(cur);
    });
    take(value);
    return {
      get: () => cur,
      set(v) {
        inp.value = v;
        take(v);
      },
      // The value stays until the next set()
      setMin(v) {
        inp.min = v;
      },
      setDisabled(d) {
        inp.disabled = d;
        wrap.classList.toggle('off', d);
      },
      show(s) {
        wrap.classList.toggle('hidden', !s);
      },
    };
  },
  button(parent, { label, onClick, primary, small }) {
    const b = el('button', 'ui-btn' + (primary ? ' primary' : '') + (small ? ' small' : ''), label);
    b.type = 'button';
    b.addEventListener('click', onClick);
    parent.append(b);
    return b;
  },
  // Text that changes without moving what follows: takes the room of the longest one. Returns show(text), '' for none of them
  steady(parent, cls, texts) {
    const wrap = el('div', 'ui-steady ' + cls),
      all = texts.map(text => el('span', '', text));
    wrap.append(...all);
    parent.append(wrap);
    const show = text => all.forEach((e, i) => e.classList.toggle('shown', texts[i] === text));
    show('');
    return show;
  },
  // Heading that shows and hides what belongs to it, closed at first. Returns the element for the content
  fold(parent, label) {
    const b = el('button', 'ui-fold', label),
      body = el('div', 'hidden');
    b.type = 'button';
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', UI.name(body, 'fold'));
    b.addEventListener('click', () => b.setAttribute('aria-expanded', String(!body.classList.toggle('hidden'))));
    parent.append(b, body);
    return body;
  },
  // Vertical list of large buttons, works with the arrow keys
  menuList(parent, items) {
    const all = items.map(({ label, onClick }) => {
      const b = el('button', 'ui-menu', label);
      b.type = 'button';
      b.addEventListener('click', onClick);
      parent.append(b);
      return b;
    });
    UI.arrows(parent, all, { ArrowDown: 1, ArrowUp: -1 });
    return {
      focus() {
        all[0].focus();
      },
    };
  },
  // Tabs, returns the content area for each id
  tabs(parent, items) {
    const bar = el('div', 'ui-tabs'),
      bodies = {},
      heads = items.map(({ title }) => {
        const b = el('button', 'ui-tab', title);
        b.type = 'button';
        b.setAttribute('role', 'tab');
        bar.append(b);
        return b;
      });
    bar.setAttribute('role', 'tablist');
    parent.append(bar);
    const open = n =>
      heads.forEach((b, i) => {
        const on = i === n;
        b.classList.toggle('sel', on);
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
        bodies[items[i].id].classList.toggle('hidden', !on);
      });
    items.forEach(({ id }, i) => {
      const body = (bodies[id] = el('div', 'grid tab-body'));
      body.setAttribute('role', 'tabpanel');
      body.setAttribute('aria-labelledby', UI.name(heads[i], 'tab'));
      heads[i].setAttribute('aria-controls', UI.name(body, 'tabpanel'));
      parent.append(body);
      heads[i].addEventListener('click', () => open(i));
    });
    UI.arrows(bar, heads, { ArrowRight: 1, ArrowLeft: -1 }, open);
    open(0);
    return bodies;
  },
  // Group of cards of which one is chosen. Tab reaches the chosen one, the arrow keys choose another
  cards(parent, items) {
    const all = [],
      cards = items.map(item => UI.card(parent, item, all));
    UI.arrows(parent, all, { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }, n => items[n].onClick());
    return cards;
  },
  // onOpen: double click
  card(parent, { title, desc, draw, onClick, onOpen }, group) {
    const b = el('button', 'ui-card'),
      [w, h] = CARD_ART.size,
      art = layer(w, h),
      txt = el('div', 'x');
    draw(art);
    if (onOpen) b.addEventListener('dblclick', onOpen);
    b.type = 'button';
    txt.append(el('div', 't', title), el('div', 'd', desc));
    b.append(art.canvas, txt);
    b.addEventListener('click', onClick);
    parent.append(b);
    group.push(b);
    return {
      select(s) {
        b.tabIndex = s ? 0 : -1;
        b.classList.toggle('sel', s);
        b.setAttribute('aria-pressed', String(s));
      },
    };
  },
  // Picture in a field, draw(canvas) draws it
  picture(parent, { label, draw }) {
    const wrap = el('div', 'ui-field'),
      cv = el('canvas', 'p-canvas');
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', label);
    wrap.append(el('div', 'ui-label', label), cv);
    parent.append(wrap);
    return {
      redraw() {
        draw(cv);
      },
    };
  },
};
document.addEventListener('mousedown', e => {
  if (UI.closeOpen && !e.target.closest('.ui-list') && !e.target.closest('.ui-choice')) UI.closeOpen();
});
// The list is not part of the page and would stay behind
document.addEventListener(
  'scroll',
  e => {
    if (UI.closeOpen && !e.target.closest?.('.ui-list')) UI.closeOpen();
  },
  true,
);
window.addEventListener('resize', () => UI.closeOpen && UI.closeOpen());
