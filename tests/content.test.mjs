import assert from 'node:assert/strict';
import { test } from 'node:test';
import library from '../src/data/library.json' with { type: 'json' };
import poetry from '../src/data/poetry.json' with { type: 'json' };

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function checkIds(entries) {
  const ids = entries.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length, 'IDs must be unique');
  for (const id of ids) assert.match(id, slug);
  return ids;
}

test('library module IDs are unique and the poetry module is available', () => {
  checkIds(library.modules);
  assert.equal(library.modules.find(({ id }) => id === 'poetry')?.status, 'available');
  for (const module of library.modules) {
    assert.ok(module.title.trim());
    assert.ok(['available', 'planned'].includes(module.status));
  }
});

test('poem IDs and lines support sharing and recitation', () => {
  const ids = checkIds(poetry.poems);
  assert.ok(ids.includes(poetry.featuredPoemId));

  for (const poem of poetry.poems) {
    for (const field of ['title', 'author', 'dynasty', 'form', 'scene', 'meaning', 'memoryCue']) {
      assert.ok(poem[field]?.trim(), `${poem.id} requires ${field}`);
    }
    assert.ok(typeof poem.background === 'string' && poem.background.trim(), `${poem.id} needs a creation background`);
    assert.ok(poem.lines.length >= 2);
    for (const line of poem.lines) {
      assert.match(line, /^\p{Script=Han}[\p{Script=Han}，。！？；：]*\p{Script=Han}[，。！？；：]$/u, `${poem.id} requires one verse per line`);
    }
  }
});

test('each poem has a named, directly linkable source', () => {
  for (const poem of poetry.poems) {
    assert.ok(poem.sources.length > 0, `${poem.id} requires sources`);
    for (const source of poem.sources) {
      assert.ok(source.label.trim());
      assert.equal(new URL(source.url).protocol, 'https:');
    }
  }
});

test('pinyin aligns one syllable to each Han character, skipping punctuation', () => {
  const syllable = /^[a-zāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜ]+$/u;
  for (const poem of poetry.poems) {
    assert.ok(poem.pinyin?.title && Array.isArray(poem.pinyin.lines), `${poem.id} needs title and verse pinyin`);
    assert.equal(poem.pinyin.lines.length, poem.lines.length, poem.id);
    for (const [text, reading] of [
      [poem.title, poem.pinyin.title],
      ...poem.lines.map((line, index) => [line, poem.pinyin.lines[index]]),
    ]) {
      const syllables = reading.split(' ');
      assert.equal(syllables.length, text.match(/\p{Script=Han}/gu).length, `${poem.id}: ${text}`);
      assert.ok(syllables.every((part) => syllable.test(part)), `${poem.id}: ${text}`);
    }
  }

  const { pinyin } = poetry.poems.find(({ id }) => id === 'jiang-jin-jiu');
  assert.equal(pinyin.title, 'qiāng jìn jiǔ');
  assert.match(pinyin.lines[26], /^hū ér jiāng /u);
  const longPoem = poetry.poems.find(({ id }) => id === 'jing-luan-li-hou');
  const rareRow = longPoem.lines.findIndex((line) => line.startsWith('𫘧耳'));
  assert.notEqual(rareRow, -1);
  assert.equal(longPoem.pinyin.lines[rareRow], 'lù ěr kōng téng xiāng');
  assert.match(longPoem.pinyin.lines[rareRow + 1], /^yuè yì /u);
});

test('main catalogue requires distinct works and chapter links', () => {
  const verified = poetry.poems.filter(({ novelUses }) => novelUses !== undefined);
  assert.ok(verified.some(({ id }) => id === poetry.featuredPoemId));
  for (const { id, novelUses } of verified) {
    assert.ok(novelUses.length >= 2, `${id} requires at least two works`);
    const workNames = new Set();
    const chapterLinks = new Set();
    for (const use of novelUses) {
      for (const field of ['work', 'chapter', 'scene', 'url']) {
        assert.ok(use[field]?.trim(), `${id} requires a novel-use ${field}`);
      }
      workNames.add(use.work.trim());
      chapterLinks.add(new URL(use.url).href);
      assert.equal(new URL(use.url).protocol, 'https:');
    }
    assert.equal(workNames.size, novelUses.length, `${id} repeats a work`);
    assert.equal(chapterLinks.size, novelUses.length, `${id} repeats a chapter link`);
  }
});

test('allusion notes quote actual text and link to the cited source', () => {
  const sample = poetry.poems.find(({ id }) => id === 'jiang-jin-jiu');
  assert.ok(sample.allusions.some(({ quote }) => quote.includes('陈王昔时宴平乐')));
  for (const poem of poetry.poems) {
    const seen = new Set();
    for (const { quote, note, source } of poem.allusions ?? []) {
      assert.ok(quote.trim() && poem.lines.join('').includes(quote), quote);
      assert.ok(!seen.has(quote), quote);
      seen.add(quote);
      assert.ok(note.trim() && source.label.trim(), quote);
      assert.equal(new URL(source.url).protocol, 'https:');
    }
  }
});

test('the wilderness volume has complete topics and authority links', async () => {
  const { default: wilderness } = await import('../src/data/wilderness.json', { with: { type: 'json' } });
  assert.equal(library.modules.find(({ id }) => id === 'wilderness')?.status, 'available');
  const ids = checkIds(wilderness.topics);
  for (const id of ['desert-water', 'island-salt', 'water-treatment', 'campfire']) assert.ok(ids.includes(id));
  for (const topic of wilderness.topics) {
    assert.ok(topic.title.trim() && topic.priority.trim());
    assert.ok(topic.materials.trim() && topic.result.trim());
    for (const { title, body } of topic.steps) {
      assert.ok([...title].length <= 24 && [...body].length <= 125, title);
    }
    assert.ok(topic.steps.length >= 2 && topic.avoid.length > 0);
    for (const { title, body } of topic.steps) assert.ok(title.trim() && body.trim());
    assert.ok(topic.sources.length > 0);
    assert.equal(new Set(topic.sources.map(({ url }) => url)).size, topic.sources.length);
    for (const { label, url } of topic.sources) {
      assert.ok(label.trim());
      const source = new URL(url);
      assert.equal(source.protocol, 'https:');
      assert.notEqual(source.pathname, '/');
    }
  }
});

test('the crafts volume has three complete and uniquely addressable tutorials', async () => {
  const { default: crafts } = await import('../src/data/crafts.json', { with: { type: 'json' } });
  assert.equal(library.modules.find(({ id }) => id === 'crafts')?.status, 'available');
  assert.deepEqual(checkIds(crafts.topics), ['brewing', 'salt', 'glass']);
  for (const topic of crafts.topics) {
    assert.ok(topic.title.trim() && topic.priority.trim() && topic.materials.trim());
    assert.ok(topic.materials.trim() && topic.result.trim());
    for (const { title, body } of topic.steps) {
      assert.ok([...title].length <= 24 && [...body].length <= 125, title);
    }
    assert.ok(topic.steps.length >= 3 && topic.avoid.length >= 2 && topic.sources.length >= 2);
    for (const step of topic.steps) assert.ok(step.title.trim() && step.body.trim());
    assert.equal(new Set(topic.sources.map(({ url }) => url)).size, topic.sources.length);
    for (const source of topic.sources) {
      assert.ok(source.label.trim());
      assert.equal(new URL(source.url).protocol, 'https:');
    }
  }
});
