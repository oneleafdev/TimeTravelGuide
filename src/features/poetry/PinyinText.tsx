const han = /\p{Script=Han}/u;

export function PinyinText({ text, pinyin }: { text: string; pinyin?: string }) {
  if (!pinyin) return text;

  const syllables = pinyin.split(' ');
  let next = 0;
  return (
    <span className="pinyin-text">
      {Array.from(text, (character, index) => han.test(character)
        ? <ruby key={index}>{character}<rt lang="zh-Latn-pinyin">{syllables[next++]}</rt></ruby>
        : character)}
    </span>
  );
}
