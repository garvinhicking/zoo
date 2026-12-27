// Measures the bars at the bottom of the built game (run `npx vite build` first) in all common screen formats:
// how high they are, whether every control is at least 44 pixels large, and whether any text is cut off.
// node tools/agent/bars.mjs [part|skeleton|motion|toolbar|animals|breeding|born|mates|potato|potato-try|potato-own] [<width>x<height>...]
// Prints one line per bar and format; exits with 1 if something is wrong.
import { open } from '../../tests/browser.mjs';
const BARS = ['part', 'skeleton', 'motion', 'toolbar', 'animals', 'breeding', 'mates', 'born', 'potato', 'potato-try', 'potato-own'];
const FORMATS = ['1280x800', '800x1280', '1024x600', '844x390', '640x360', '390x844', '360x640', '320x600', '740x340'];
const args = process.argv.slice(2);
const bars = args.some((a) => BARS.includes(a)) ? args.filter((a) => BARS.includes(a)) : BARS;
const formats = args.some((a) => /^\d+x\d+$/.test(a)) ? args.filter((a) => /^\d+x\d+$/.test(a)) : FORMATS;
let failed = false;
await Promise.all(formats.map(async (format) => {
  const [width, height] = format.split('x').map(Number);
  const { page, until, errors, close } = await open({ width, height });
  try {
    await until((s) => s.ready, 'start');
    for (const bar of bars) {
      if (bar === 'breeding' || bar === 'born' || bar === 'mates') {
        // The longest names that people can give.
        await page.evaluate(() => { const { breeding } = window.zoo; if (!breeding.isOpen) window.zoo.chooseMode('breed'); });
        await until((s) => s.breeding.phase === 'born' || s.breeding.ready, 'couple');
        if (bar === 'born') { await page.evaluate(() => window.zoo.breeding.start()); await until((s) => s.breeding.phase === 'born', 'child'); }
        await page.evaluate(() => { for (const name of document.querySelectorAll('.mate strong')) name.textContent = 'Ein Name mit genau vierzig Buchstaben ok'; document.getElementById('born-text').textContent = '„Ein Name mit genau vierzig Buchstaben ok“ ist gespeichert.'; });
      }
      const { heights, bad } = await page.evaluate(async (bar) => {
        const zoo = window.zoo;
        const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
        const heights = [];
        const bad = new Set();
        let root = document.getElementById(bar);
        const check = (name) => {
          const box = root.getBoundingClientRect();
          heights.push([Math.round(box.height), name]);
          if (box.left < 0 || box.right > innerWidth + 0.5 || box.top < 0) bad.add(`${name}: outside of the screen`);
          for (const control of root.querySelectorAll('button, .size')) {
            const { width, height } = control.getBoundingClientRect();
            // Only the keyboard sees the button that steps through the parts.
            if (height === 0 || control.id === 'potato-next') continue;
            const label = control.id || control.innerText.replace(/\s+/g, ' ');
            // Long names of animals end in three dots.
            if (control.matches('.name')) { if (height < 43.9) bad.add(`${name}: ${label} is too small`); continue; }
            // Rows of groups and lists scroll, so some of their buttons are out of sight.
            const scrolls = control.closest('#part-options, .groups, .tiles, .kinds, .entries, .motions');
            if (!scrolls) {
              // Cut off by a box around it, or covered by something else.
              const { left, right, top, bottom } = control.getBoundingClientRect();
              const middle = [(left + right) / 2, (top + bottom) / 2];
              for (const [x, y] of [middle, [left + 6, middle[1]], [right - 6, middle[1]], [middle[0], top + 2], [middle[0], bottom - 2]]) {
                const hit = document.elementFromPoint(x, y);
                if (!hit || !(control.contains(hit) || hit.contains(control) && root.contains(hit) && control.matches('.size'))) { bad.add(`${name}: ${label} is not completely visible`); break; }
              }
              if (control.matches('.size')) {
                const [words, value] = [control.querySelector('span'), control.querySelector('output')].map((part) => { const range = document.createRange(); range.selectNodeContents(part); return range.getBoundingClientRect(); });
                if (value.left - words.right < 4 || value.height > 26) bad.add(`${name}: ${label} runs together`);
              }
            }
            if (height < 43.9 || width < 43.9) bad.add(`${name}: ${label} ${Math.round(width)}x${Math.round(height)}`);
            if (scrolls) continue;
            // Unlike scrollWidth, a range also notices text that leaves its button to the left.
            const range = document.createRange();
            range.selectNodeContents(control);
            const text = range.getBoundingClientRect();
            const own = control.getBoundingClientRect();
            if (text.left < own.left - 1 || text.right > own.right + 1 || text.top < own.top - 1 || text.bottom > own.bottom + 1) bad.add(`${name}: text leaves ${label}`);
          }
          if (bar === 'part') for (const title of root.querySelectorAll('h2')) if (title.scrollWidth > title.clientWidth + 1) bad.add(`${name}: the title is too long`);
          const groups = root.querySelector('.groups');
          if (groups && root.offsetHeight > 0) {
            const { width, height } = groups.getBoundingClientRect();
            if (Math.max(width, height) < 180) bad.add(`${name}: only ${Math.floor(Math.max(width, height) / 48)} groups in sight`);
            if (!groups.querySelector('[aria-current]')) bad.add(`${name}: no current group`);
            // Every button can be brought into sight, and an arrow shows where the row goes on.
            const at = [groups.scrollLeft, groups.scrollTop];
            const buttons = [...groups.children].filter((button) => !button.hidden);
            const more = [buttons[0], buttons.at(-1)].map((button) => { const [a, b] = [button, groups].map((e) => e.getBoundingClientRect()); return a.left < b.left - 2 || a.top < b.top - 2 || a.right > b.right + 2 || a.bottom > b.bottom + 2; });
            if (at[0] + at[1] > 2) more[0] = true; // The button of the chosen animal stays at the front.
            const shown = ['::before', '::after'].map((side) => getComputedStyle(groups, side).display !== 'none');
            if (String(more) !== String(shown)) bad.add(`${name}: arrows of the groups ${shown} instead of ${more}`);
            for (const button of buttons) {
              groups.scrollLeft = button.offsetLeft + button.offsetWidth / 2 - groups.clientWidth / 2;
              groups.scrollTop = button.offsetTop + button.offsetHeight / 2 - groups.clientHeight / 2;
              const box = button.getBoundingClientRect();
              if (!button.contains(document.elementFromPoint((box.left + box.right) / 2, (box.top + box.bottom) / 2))) bad.add(`${name}: ${button.title} cannot be tapped`);
            }
            [groups.scrollLeft, groups.scrollTop] = at;
          }
          if (bar === 'part') {
            if (innerHeight === 390 && box.height > 200) bad.add(`${name}: higher than 200`);
            if (box.top < innerHeight / 3) bad.add(`${name}: less than a third is left for the animal`);
          }
          for (const option of root.querySelectorAll('#part-options button')) {
            const [animal, box] = [option.firstChild, option.lastChild];
            if (animal.scrollWidth > option.clientWidth + 1 || box.scrollWidth > box.clientWidth + 1 || box.scrollHeight > box.clientHeight + 1) bad.add(`${name}: text cut off in ${option.innerText.replace(/\s+/g, ' ')}`);
          }
        };
        if (bar === 'part') {
          const before = zoo.shaping;
          for (const slot of Object.keys(zoo.selection)) {
            // A changed size shows all buttons.
            zoo.shaping = { removed: [], sizes: { [slot]: { length: 1.2, width: 1 } } };
            zoo.select(slot);
            await frame();
            check(slot);
            const [mine, other] = [root, document.getElementById('toolbar')].map((e) => e.getBoundingClientRect());
            if (mine.top < other.bottom && mine.right > other.left && mine.left < other.right) bad.add(`${slot}: covers the toolbar`);
          }
          zoo.shaping = before;
          zoo.select(null);
        } else if (bar === 'potato' || bar === 'potato-try' || bar === 'potato-own') {
          // A belly and a head by taps; the belly stays chosen, so its tools are there as well.
          zoo.chooseMode('potato');
          await frame();
          const click = (selector) => document.querySelector(selector).click();
          if (zoo.debug.potato.parts === 0) click('#potato [data-entry="horse"]');
          await frame();
          if (zoo.debug.potato.parts === 1) { click('#potato [data-kind="head"]'); click('#potato [data-entry="lion"]'); }
          await frame();
          await frame();
          if (bar === 'potato') {
            for (const id of ['potato', 'potato-tools', 'potato-part']) { root = document.getElementById(id); check(id); }
            const [tools, part, list] = ['potato-tools', 'potato-part', 'potato'].map((id) => document.getElementById(id).getBoundingClientRect());
            if (tools.right > part.left && tools.left < part.right && tools.bottom > part.top && tools.top < part.bottom) bad.add('the two rows of tools cover each other');
            const aside = list.height > innerHeight * 0.8;
            const free = aside ? (innerWidth - list.right) * innerHeight : innerWidth * list.top;
            if (free < innerWidth * innerHeight * 0.4) bad.add(`only ${Math.round((100 * free) / (innerWidth * innerHeight))} % of the screen left for the creature`);
            const bar2 = document.getElementById('toolbar').getBoundingClientRect();
            for (const [name, box] of [['tools', tools], ['part tools', part]]) if (box.top < bar2.bottom && box.right > bar2.left && box.left < bar2.right && bar2.height > 0) bad.add(`${name} cover the toolbar`);
          } else if (bar === 'potato-own') {
            // Taken over into the normal mode: the bars of the animals, for a creature.
            click('#potato-take');
            for (let i = 0; i < 240 && zoo.debug.creature.points.length === 0; i++) await frame();
            root = document.getElementById('motion');
            check('taken over');
            const [point] = zoo.debug.creature.points.filter(({ part }) => part !== zoo.debug.potato.plan.parts[0].id);
            if (!point) bad.add('no point at the creature');
            else {
              zoo.creature.select(point.part);
              for (let i = 0; i < 30; i++) await frame();
              root = document.getElementById('part');
              check('part of a creature');
              click('#part-remove');
              await frame();
              check('part taken off');
              click('#part-remove');
              click('#part-ok');
            }
            click('#skeleton-toggle');
            await frame();
            root = document.getElementById('skeleton');
            check('skeleton of a creature');
            document.querySelector('#handles button')?.click();
            await frame();
            check('point of a creature');
            click('#skeleton-touch');
            click('#skeleton-touch');
            await frame();
            check('clay on a creature');
            click('#skeleton-touch');
            click('#skeleton-ok');
            click('#potato-build');
          } else {
            click('#potato-go');
            await frame();
            root = document.getElementById('motion');
            check('trying');
            click('#motions-toggle');
            await frame();
            root = document.getElementById('motions');
            check('trying, motions open');
            if (root.querySelectorAll('input').length !== 14) bad.add('not all motions are offered');
            click('#motions-toggle');
            click('#potato-build');
          }
          zoo.chooseMode('build');
          root = document.getElementById(bar);
        } else if (bar === 'skeleton') {
          document.getElementById('skeleton-toggle').click();
          await frame();
          check('nothing chosen');
          for (const button of document.querySelectorAll('#handles button')) {
            button.click();
            // The longest word for a weight.
            const slider = document.querySelector('#skeleton-weight input');
            slider.value = 1;
            slider.dispatchEvent(new Event('change'));
            check(button.getAttribute('aria-label'));
          }
          document.getElementById('skeleton-try').click();
          check('trying');
          document.getElementById('skeleton-motion').click();
          check('trying, motions open');
          const motions = document.getElementById('motions').getBoundingClientRect();
          if (motions.bottom > root.getBoundingClientRect().top || motions.top < innerHeight * 0.2) bad.add('motions do not fit above the bar');
          document.getElementById('skeleton-try').click();
          zoo.editor.setTouch('fimo');
          await frame();
          check('kneading');
          zoo.editor.setTouch('off');
          document.getElementById('skeleton-clear').click();
          document.getElementById('skeleton-ok').click();
        } else if (bar === 'animals' || bar === 'mates') {
          document.getElementById(bar === 'animals' ? 'animals-toggle' : 'mate-1-swap').click();
          await frame();
          check('open');
          document.getElementById(bar === 'animals' ? 'animals-toggle' : 'mate-1-swap').click();
        } else {
          check('closed');
          if (bar === 'toolbar') {
            document.getElementById('toolbar-toggle').click();
            await frame();
            check('folded');
            document.getElementById('toolbar-toggle').click();
          }
        }
        await frame();
        heights.sort((a, b) => b[0] - a[0]);
        return { heights, bad: [...bad] };
      }, bar);
      const [highest, lowest] = [heights[0], heights[heights.length - 1]];
      console.log(`${format} ${bar}: ${highest[0]} px (${highest[1]}) to ${lowest[0]} px (${lowest[1]})${bad.length ? `\n  BAD ${bad.slice(0, 8).join('\n  BAD ')}` : ', fine'}`);
      failed ||= bad.length > 0;
    }
    if (errors.length) { console.log(format, 'ERRORS', errors.slice(0, 3)); failed = true; }
  } finally {
    await close();
  }
}));
process.exit(failed ? 1 : 0);
