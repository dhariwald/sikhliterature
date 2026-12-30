# Sikh Literature

English translations of Sikh historical texts, published at
<https://dhariwald.github.io/sikhliterature/>.

The site rebuilds itself every time you commit. Give it about a minute.

## Posting a reading

Every reading already has a page. An unposted one says "not yet posted" and tells you the
exact path to create. For example, to post Suraj Prakash Ras 3, Ansu 44:

1. Go to **Add file → Create new file**.
2. Type the path as the filename: `web/docs/suraj-prakash/ras-3/ansu-44.md`
   (typing `/` creates the folders as you go).
3. Paste the markdown. **Commit changes.**

The generated placeholder is replaced by your file automatically. Nothing else to update:
the reading appears in the index, the sidebar and the search.

To correct a reading already posted, open its file, click the pencil, edit, commit.

## Questions on an index page

`web/questions.yml` holds what the Sikh asks in a reading. The book's index page shows the
question above the reading's title. To change one, edit its line and commit. Leave a reading
out when nobody in it asks anything, and only its title shows. So far it covers Bhagat Mala.

## The class plans

`web/plans.yml` makes a page for each grade with the plan for every class: its Day 1 and Day 2
dates, and its readings with links. The main page links each one at the top of its grade.
To move a reading to another class, cut its line and paste it under that class. A reading that
is not posted yet shows without a link, and gets one by itself once it is. The notes at the top
of the file say what each kind of line does. If something is misspelled the build stops, and the
site stays as it was.

## Adding an audio reading

Put the recording under `web/docs/audio/`, at the same path as the reading, with the same
name. For Suraj Prakash Ras 3, Ansu 44 (`web/docs/suraj-prakash/ras-3/ansu-44.md`):

    web/docs/audio/suraj-prakash/ras-3/ansu-44.m4a

1. Open (or create) that folder on GitHub: **Add file → Upload files**. To create it,
   start with **Create new file**, type `web/docs/audio/suraj-prakash/ras-3/x`, commit,
   then upload into that folder and delete `x`.
2. Rename the recording to match the reading (`ansu-44.m4a`, `episode-07.m4a`,
   `sakhi-12.m4a` — two-digit numbers) and drag it in. **Commit changes.**

That reading page then gets a player bar pinned to the bottom of the screen (play/pause,
back and forward 5 seconds, seek bar, volume) and remembers where each listener stopped.
The index lists the reading with *audio* beside it. Readings without a file show no bar.

`.m4a` and `.mp3` play everywhere; `.aac`, `.ogg`, `.opus`, `.wav`, `.flac` and `.webm`
are also picked up. To replace a recording, upload a new file with the same name.

**Keep the files small.** GitHub's web upload stops at 25 MB per file and a GitHub Pages
site must stay under 1 GB in total. Spoken word sounds fine as mono AAC at 48–64 kbps,
about 0.4 MB a minute (a 20-minute ansu is ~8 MB). A phone voice memo is usually already
close to that; if not, `ffmpeg -i in.m4a -ac 1 -b:a 56k ansu-44.m4a` shrinks it.

If the audio ever needs to live elsewhere (for size), put its full URL at the very top
of the reading's `.md` file instead:

    ---
    audio: https://example.com/ansu-44.m4a
    ---

## Buttons and settings

Three round buttons float at the bottom right: sidebars, slideshow and settings (the gear).
The slideshow button shows only on readings, and **Exit** or Esc leaves the slideshow. The
settings are in six tabs, each divided under headings:

| Tab | What it changes |
| --- | --- |
| **Colour** | theme, accent colour, tint behind quotes |
| **Text** | size and typeface of both scripts, what is shown, larivaar |
| **Layout** | how a verse is set, spacing, page width and margins |
| **Slides** | what is on each slide, and turning them |
| **Navigate** | go to verse, progress bar, sidebars, auto-scroll |
| **Notes** | highlights, notes and bookmarks |

On a phone the settings fill the lower half of the screen and scroll inside it, so the text
stays in view above them while it changes.

A new setting goes in the tab and under the heading that say what it changes. There is no tab
for leftovers, on purpose. The tabs are listed near the end of `build()` in
`web/docs/assets/reader.js`.

## Verse layout and slideshow

*Verse layout*, in the **Layout** tab, shows a reading in one of four ways:

- **Split view**: all of a verse's Gurmukhi lines, then all its English.
- **Line by line**: a Gurmukhi line, its English, the next Gurmukhi line...
- **Paragraph**: a verse's lines run on as a paragraph, then its English. In prose (Bhagat
  Mala, Guru Kian Sakhian) each passage has its English under it, and is a slide of its own.
  Prose pages open this way until the reader picks a layout; the rest open in split view.
- **Continuous**: the Gurmukhi alone with no breaks, as in a manuscript. In a slideshow each
  section is one slide, and the arrows turn it a screen at a time.

In a slideshow, line by line can show **one verse** or **one line**
on each slide (the **Slides** tab). Two sliders set the space from a verse's Gurmukhi to its
English, and the space between verses and paragraphs.

A reading can be written either way and both layouts still work:

    ਪੰਜ ਭੁਜੰਗੀ ਲਏ ਉਠਾਇ ॥ ਚਾਰੈ ਬਰਨ ਇਕ ਕੀਏ ਭਰਾਇ ॥\        <- split, as now
    ...

    ਪੰਜ ਭੁਜੰਗੀ ਲਏ ਉਠਾਇ ॥\                                 <- line by line, one paragraph
    He raised up the five bhujaṅgīs\
    ਚਾਰੈ ਬਰਨ ਇਕ ਕੀਏ ਭਰਾਇ ॥\
    and made the four varnas one, as brothers.

(Line by line also works with each line as its own paragraph, a blank line between them.)
End each verse with its number, `॥੩॥` and/or `(3)`. Lines are matched one Gurmukhi line to
one English line; a Gurmukhi line holding two padas is halved at its middle `॥` or `।` when
that makes the counts match. A verse whose line counts can't be matched simply shows as
written in both layouts.

A slide shows its footnotes at its foot; the switch and their size are in the **Slides** tab. Clicking a number still opens a note by itself.

**Wrap long Gurmukhi lines** (the **Slides** tab) does the opposite of the next one: in a
slideshow, a chhand averaging more words a line than the slider says has its lines broken into
even parts, after a danda or comma where one is near.

**Join short lines** (Split view): write every line of a verse on its own line, always. Where
a chhand's Gurmukhi lines average 6 words or fewer over the page, the site sets them two to a
line, and the English too if its lines are short. The slider in the **Layout** tab changes the 6 or
turns it off.

## Progress bar and section names

In the **slideshow** it is a strip at the foot: the section before, the section being read and
the section after, under a dotted line with a dot for each section. The **Navigate** tab can stand
it on the right instead, and the **Slides** tab can take the arrow buttons away. In **ordinary scrolling** it
stands upright on the right of the text: a dotted line with a dot and a name for each section,
solid as far as the reader has come, and a round handle that can be dragged. On a phone there is
only the line; the contents button slides the names out from the right. The page makes room for it, so it never covers the text.

A heading that comes back three times or more in a page, such as stanzas 1 to 8 in each ashtpadi of
Sukhmani Sahib, is not a section of its own. It is listed on one line under the section it is in, and
the strip in the slideshow says "Section 5, stanza 6".

Hover over the line for the verse; click it, or a name, to go there. The **V** key goes to a verse
by number. The switches are in the **Navigate** tab. **Progress bar** hides all of it, in both; in the
slideshow the screen button above the gear then leaves it, and a swipe or the arrow keys turn slides.

The names come from **The story** in the question block, so keep this form:

    >**The story**
    >
    >- **1–9** Lakhpat's vow
    >- **10–24** The city begs for the Singhs

A reading without that list shows its title, and any `##` or `###` headings further down.

## Adding a Gurmukhi font

Readers pick the Gurmukhi typeface in the **Text** tab (Latin text keeps its own
typeface, which is used for the whole site, menus included). Five Google fonts are built in. To add another, unzip it and upload the font file(s) to
`web/docs/assets/fonts/` (**Add file → Upload files**). `.woff2`, `.woff`, `.ttf` and
`.otf` all work. The name in the menu comes from the file name
(`RiyastiNaveen-Regular.ttf` → *Riyasti Naveen*); a file with *Bold* in its name becomes
that font's bold. Nothing else to edit.

Unicode Gurmukhi fonts and older fonts in the **Gurbani Akhar** layout (Riyasti, Puratan
Hathlikhat) both work. The build looks inside a `.ttf` or `.otf` to see which kind it is, and
the page's text is put into the older layout while such a font is chosen. A Gurbani Akhar font
has to be uploaded as `.ttf` or `.otf`; `.woff` and `.woff2` are taken to be Unicode. A
`.woff2` with the same name can go beside it: it is smaller, so it is the one sent to readers.
`.eot` and `.svg` fonts are for very old browsers and are not used.

The **Show Gurmukhi** switch in the same tab hides every Gurmukhi verse, line and word
and leaves the English.

## Adding chapters, volumes or whole texts

Everything the site knows about is in **`web/contents.yml`**. Nothing else lists readings.

- **A text runs longer than listed** — raise that division's `to`.
- **A new division** (another Ras, volume or chapter) — add a line under `divisions`.
- **A new text entirely** — copy the shape of one of the three already there.

Commit the change and the pages, indexes and navigation all follow.

## The top of the main page

The subheading, the picture and its caption are under `home:` in `web/contents.yml`. To
change the picture, upload a new one to `web/docs/assets/` and put its name there.

## The grades on the main page

The main page lists every book, then the books again under Grade 10, 11 and 12. Those
sections come from `grades:` at the top of `web/contents.yml`. To move a book, cut its line
and paste it under another grade; a book can be in more than one. `parts:` keeps a grade to
some of a book's divisions (Grade 10 has the Ras of Suraj Prakash, Grade 11 the Rut and Ayan).
A part appears by itself once a reading in it is posted.

## How it works

`web/hooks/build_pages.py` reads `contents.yml` at build time and generates a page for
every reading, every division index and every text index. Where a real `.md` file exists
it is used as written; where one doesn't, a "not yet posted" page stands in its place.
That is why the repository holds a handful of files but the site has hundreds of pages.

## Formatting notes

Two things in these translations break most markdown renderers. Both are configured in
`web/mkdocs.yml`:

- **`---` separators around a colophon** parse as a YAML block or a table in some tools.
  Fine here.
- **Backslash line breaks** in the Sri Mukhvaak blocks. Standard Python-Markdown drops
  them and runs Gurmukhi, transliteration and English together on one line.
  `pymdownx.escapeall` with `hardbreak: true` keeps them apart.

The audio player is `web/docs/assets/audio.js`; the build hook finds the file and adds it
to the page.

Footnotes open as a popup where the reader is, rather than sending them to the bottom of
the page. That is `web/docs/assets/footnotes.js` — no external library, works offline.
Typography and colours are in `web/docs/assets/reading.css` and the `palette` block of
`web/mkdocs.yml`.

### Timeline and map

`web/docs/timeline/` is a page of its own, made outside this repository. It is linked from
Grade 11 by the `pages:` line in `web/contents.yml`. Its events are in `events.js`, its
pictures in `pictures/` and `pictures.js`. The links to readings go to this site.

### Highlights and notes

Selecting words in a reading offers four colours and a note (`web/docs/assets/notes.js`).
They are kept in the reader's own browser, like bookmarks, and nobody else can see them. The
**Notes** tab lists them, hides them, and copies them all as text. A highlight is remembered by
its verse and its words, so it survives layout changes and edits elsewhere on the page; if the
highlighted words themselves are changed, it stops showing on the page but stays in the list.

### Titles and bookmarks

In `web/contents.yml`, `gm:` is a Gurmukhi title (shown first), `short:` is the
name used in the sidebar, and `subtitle:` is the author and year only.

Bookmarks (`web/docs/assets/bookmarks.js`; the B key or the **Notes** tab) and the
last place read are kept in the reader's own browser and are not shared
between computers.
