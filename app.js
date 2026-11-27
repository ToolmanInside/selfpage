(() => {
  const root = document.documentElement;
  const themeToggle = document.querySelector('.theme-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
      themeToggle.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', theme === 'dark' ? '#13171f' : '#faf9f6');
    }
  };

  let initialTheme = root.dataset.theme;
  if (!initialTheme) {
    try {
      const saved = localStorage.getItem('theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      initialTheme = saved || (prefersDark ? 'dark' : 'light');
    } catch (_) {
      initialTheme = 'light';
    }
  }
  applyTheme(initialTheme);

  themeToggle?.addEventListener('click', () => {
    const nextTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    try {
      localStorage.setItem('theme', nextTheme);
    } catch (_) {}
  });

  const yearEl = document.querySelector('#current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const listEl = document.querySelector('#publication-list');
  const publications = Array.isArray(window.PUBLICATIONS) ? window.PUBLICATIONS : [];
  if (!listEl) return;

  const escapeHtml = (value = '') => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

  const sortableDate = (publication) => {
    const raw = String(publication.date || publication.year || '0');
    if (/^\d{4}$/.test(raw)) return `${raw}-01-01`;
    if (/^\d{4}-\d{2}$/.test(raw)) return `${raw}-01`;
    return raw;
  };

  const publicationYear = (publication) =>
    String(publication.date || publication.year || 'Undated').slice(0, 4);

  const renderAuthors = (authors = []) => authors
    .map((author) => {
      const safeAuthor = escapeHtml(author);
      return author === 'Jiaming Ye' ? `<span class="me">${safeAuthor}</span>` : safeAuthor;
    })
    .join(', ');

  const sorted = publications
    .map((publication, originalIndex) => ({ ...publication, originalIndex }))
    .sort(
      (a, b) =>
        sortableDate(b).localeCompare(sortableDate(a)) || a.originalIndex - b.originalIndex
    );

  if (!sorted.length) {
    listEl.innerHTML = '<p class="empty-state">No publications listed yet.</p>';
    return;
  }

  const grouped = sorted.reduce((groups, publication) => {
    const year = publicationYear(publication);
    (groups[year] ||= []).push(publication);
    return groups;
  }, {});

  listEl.innerHTML = Object.entries(grouped)
    .sort(([yearA], [yearB]) => yearB.localeCompare(yearA))
    .map(([year, items]) => `
      <section class="year-group" aria-labelledby="year-${escapeHtml(year)}">
        <h3 class="year-label" id="year-${escapeHtml(year)}">${escapeHtml(year)}</h3>
        <div class="year-publications">
          ${items
            .map((publication) => {
              const shortPart = publication.venueShort
                ? `<span class="venue-short">${escapeHtml(publication.venueShort)}</span> · `
                : '';
              const notePart = publication.note
                ? ` <span class="venue-note">(${escapeHtml(publication.note)})</span>`
                : '';
              return `
                <article class="publication">
                  <h4 class="publication-title">${escapeHtml(publication.title)}</h4>
                  <p class="publication-authors">${renderAuthors(publication.authors)}</p>
                  <p class="publication-venue">${shortPart}<span class="venue-name">${escapeHtml(publication.venue)}</span>${notePart}</p>
                </article>
              `;
            })
            .join('')}
        </div>
      </section>
    `)
    .join('');
})();
