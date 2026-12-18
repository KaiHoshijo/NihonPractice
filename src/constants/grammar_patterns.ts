// Grammar patterns organized by JLPT level and standard learning order (based on grammar-mappings.json progression)

export const n5_patterns = [
  // Particles & topic — Lessons 1-4
  '〜は',
  '〜が（subject）',
  '〜です',
  '〜だ',
  '〜を',

  // Location, time — Lessons 5-8
  '〜に（time）',
  '〜に（destination）',
  '〜に（place of existence）',
  '〜に（indirect object）',
  '〜に（frequency）',
  '〜へ',
  '〜で（place of action）',
  '〜で（means）',
  '〜の（possessive）',
  '〜から（from）',
  '〜まで（until）',

  // Alternatives, addition — Lessons 7-12
  '〜や',
  '〜と（and）',
  '〜と（with）',
  '〜か（or）',
  '〜も',

  // Question, agreement, emphasis — Lessons 8-10
  '〜か（question）',
  '〜ね',
  '〜よ',

  // Copula negation & past — Lessons 9-12
  '〜ではありません / 〜じゃない',
  '〜でした',

  // Verbs — polite and plain forms — Lessons 5-14
  '〜ます',
  '〜ません',
  '〜ない',
  '〜ました',
  '〜ませんでした',
  '〜た',

  // Adjectives — Lessons 10-18
  '〜くない / 〜かった / 〜くなかった',
  '〜な（na-adjective）',
  '〜くて / 〜で',

  // Te-form & linked actions — Lessons 11+
  '〜て',
  '〜ている',
  '〜てから',
  '〜たり〜たりする',
  '〜たことがある',
  '〜前に',
  '〜後で',
  '〜に行く',

  // Requests, invitations — Lessons 8-14
  '〜をください',
  '〜てください',
  '〜ないでください',
  '〜ましょう',
  '〜ましょうか',
  '〜ませんか',

  // Desire & wishes — Lessons 9, 13
  '〜たい',
  '〜がほしい',

  // Permission & prohibition — Lessons 9-20
  '〜てもいい',
  '〜てはいけない',
  '〜なければならない / 〜なくてはいけない',
  '〜なくてもいい',

  // Comparisons — Lessons 16-17
  '〜より',
  '〜の方が〜より',
  '〜と〜とどちらが',
  '〜の中で〜が一番',

  // Reasons, contrast — Lessons 13+
  '〜から（reason）',
  '〜が（but）',

  // Conjecture & change — Lessons 12-18
  '〜でしょう',
  '〜くなる / 〜になる',
  '〜にする（decide）',

  // Quantifiers, modifiers — scattered
  '〜だけ',
  '〜くらい / 〜ぐらい（approximately）',
  '〜ごろ',
  'あまり〜ない',
  '全然〜ない',
  'まだ〜ていない',
  'もう〜た',

  // Demonstratives — Lessons 2-3
  'これ / それ / あれ / どれ',
  'この / その / あの / どの',
  'ここ / そこ / あそこ / どこ',

  // Something/nobody, negative polarity — scattered
  '何も〜ない / 誰も〜ない',
  '何か / 誰か / どこか',

  // Abilities & states — lessons 10-12
  '〜が好き / 〜が嫌い',
  '〜が上手 / 〜が下手',
  '〜がある / 〜がいる',

  // While (simultaneous action) — scattered
  '〜ながら（while）',

  // Named/called — scattered
  '〜という（named）',
];

export const n4_patterns = [
  'あげる / くれる / もらう',
  '〜間 / 〜間に',
  '〜ば',
  '〜ばよかった',
  '〜ばかり',
  '〜中',
  '〜だろう',
  '〜出す',
  '〜でございます',
  '〜でも（suggestion）',
  '〜え / 〜ろ',
  '〜える / 〜られる（potential）',
  '〜がする',
  '〜がる',
  '〜始める / 〜終わる / 〜続ける',
  '〜はずだ',
  '〜はずがない',
  '〜ほど〜ない',
  '〜ほうがいい',
  '〜かどうか',
  '〜か（embedded question）',
  '〜かもしれない',
  '〜かな / 〜かしら',
  '〜方',
  '〜けど / 〜けれども',
  '謙譲語',
  '〜ことがある',
  '〜ことができる',
  '〜ことになる',
  '〜ことにする',
  '〜くする / 〜にする（make）',
  '〜までに',
  '〜目',
  '〜みたい',
  '〜も（emphasis）',
  '〜んです / 〜のです',
  '〜な（prohibition）',
  '〜など',
  '〜ないといけない / 〜なくちゃ',
  '〜ないで',
  'なかなか〜ない',
  '〜なら',
  '〜なさい',
  '〜の / 〜こと（nominalizer）',
  '〜ので',
  '〜のに（although）',
  '〜のに（purpose）',
  'お〜になる',
  'お〜する',
  '〜おきに',
  '〜おう / 〜よう',
  '〜らしい（hearsay/conjecture）',
  '〜れる / 〜られる（passive）',
  '〜さ',
  '〜させてください',
  '〜せられる / 〜させられる',
  '〜せる / 〜させる',
  '〜し',
  '〜しか〜ない',
  '尊敬語',
  '〜そうだ（appearance）',
  '〜そうだ（hearsay）',
  '〜すぎる',
  '〜たばかり',
  '〜たがる',
  '〜ために',
  '〜たら',
  '〜たらどう',
  '〜てあげる',
  '〜てある',
  '〜てほしい',
  '〜ていく',
  '〜てくださる / 〜ていただく',
  '〜てくれませんか / 〜ていただけませんか',
  '〜てくれる',
  '〜てくる',
  '〜てみる',
  '〜ても / 〜でも',
  '〜ても構わない',
  '〜てもらう',
  '〜ておく',
  '〜て（reason）',
  '〜てしまう / 〜ちゃう',
  '〜と（conditional）',
  '〜と言う',
  '〜と思う',
  '〜とか〜とか',
  '〜とき',
  '〜ところだ',
  '〜つもり',
  '〜やすい / 〜にくい',
  '〜予定',
  '〜ようだ',
  '〜ように（purpose）',
  '〜ようになる',
  '〜ようにする',
  '〜(よ)うと思う',
  '〜ずつ',
];


// Higher-level patterns can be added here when your JSON grows:
// export const n4_patterns = [...];
// export const n3_patterns = [...];
