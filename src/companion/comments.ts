export const DRAGON_GAME_URL = 'https://pendekar.mikhayl.my.id';

export const KNIGHT_COMMENTS: readonly string[] = [
  'Hmm, sepertinya ada sesuatu yang menarik di sini.',
  'Kesatria juga butuh istirahat.',
  'Jangan lupa menjelajahi halaman lainnya!',
  'Aku sedang menjaga kerajaan digital ini.',
  'Apakah kamu menemukan rahasia tersembunyi?',
  'Zirah baja ini agak berat, tapi tetap gaya.',
  'Kabarnya pemilik kartu ini sangat suka bakso.',
  'Coba klik avatar Mikhayl kalau mau lihat kode rahasia!',
  'Pedang pusaka siap sedia, tapi sekarang mode santai dulu.',
  'Belum sempat mampir ke portofolio? Katanya seru di sana!',
  'Jubah merahku tetap berkibar meski tanpa angin.',
  'Jangan ragu simpan kontak, kesatria menjamin aman!',
  'Kartu profilnya bisa dibalik, lho. Sudah coba?',
  'Berpatroli di pojok bawah halaman adalah tugas mulia.',
  'Satu identitas, beragam koneksi... dan satu kesatria kecil.',
];

export const DRAGON_QUEST_SEQUENCE: readonly string[] = [
  'Apakah kalian ingin membantuku menaklukan Naga bersama?',
  'Aku serius!',
  'Jadi kamu tertarik ya?',
  'Yasudah klik aku lagi untuk melawan naga',
  'LETS GO!!',
];

export const RANDOM_CLICKS_BEFORE_QUEST = 3;

export interface CompanionDialogueResult {
  text: string;
  isQuest: boolean;
  shouldNavigate: boolean;
}

/**
 * Picks non-repeating random comments on early clicks, then progresses
 * through the secret Dragon Quest dialogue ending in navigation.
 */
export class CommentDeck {
  private bag: number[] = [];
  private lastIndex = -1;
  private clickCount = 0;

  next(): CompanionDialogueResult {
    this.clickCount += 1;

    const questIndex = this.clickCount - RANDOM_CLICKS_BEFORE_QUEST - 1;
    if (questIndex >= 0 && questIndex < DRAGON_QUEST_SEQUENCE.length) {
      const isLast = questIndex === DRAGON_QUEST_SEQUENCE.length - 1;
      return {
        text: DRAGON_QUEST_SEQUENCE[questIndex],
        isQuest: true,
        shouldNavigate: isLast,
      };
    }

    if (this.bag.length === 0) {
      this.refill();
    }
    const idx = this.bag.pop() ?? 0;
    this.lastIndex = idx;
    return {
      text: KNIGHT_COMMENTS[idx],
      isQuest: false,
      shouldNavigate: false,
    };
  }

  private refill(): void {
    const indices = KNIGHT_COMMENTS.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    if (indices.length > 1 && indices[indices.length - 1] === this.lastIndex) {
      [indices[0], indices[indices.length - 1]] = [indices[indices.length - 1], indices[0]];
    }
    this.bag = indices;
  }
}
