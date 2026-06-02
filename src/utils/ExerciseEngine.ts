import { Word } from '../data/seeder';

export interface ExerciseQuestion {
  id: string;
  type: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  sentenceContext?: string; // used for sentence arrange/fill in blanks
  scrambledWords?: string[]; // used for sentence arrange
  matchingPairs?: { word: string; meaning: string }[]; // used for matching
  audioUrl?: string; // used for listening simulations
}

export class ExerciseEngine {
  // Fisher-Yates shuffle
  private static shuffle<T>(array: T[]): T[] {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // 1. Multiple Choice Questions
  public static generateMultipleChoice(words: Word[], count: number = 5): ExerciseQuestion[] {
    const list = this.shuffle(words);
    const questions: ExerciseQuestion[] = [];

    for (let i = 0; i < Math.min(count, list.length); i++) {
      const target = list[i];
      const distractors = words.filter(w => w.id !== target.id);
      const shuffledDistractors = this.shuffle(distractors).slice(0, 3);
      
      const options = this.shuffle([
        target.meaning,
        shuffledDistractors[0].meaning,
        shuffledDistractors[1].meaning,
        shuffledDistractors[2].meaning,
      ]);

      questions.push({
        id: `mc_${target.id}_${Date.now()}`,
        type: 'multiple_choice',
        question: `Nghĩa của từ "${target.word}" là gì?`,
        options,
        answer: target.meaning,
        explanation: `Từ "${target.word}" có nghĩa là "${target.meaning}".\nVí dụ: ${target.example}`,
      });
    }

    return questions;
  }

  // 2. Fill in the Blank Questions
  public static generateFillBlank(words: Word[], count: number = 5): ExerciseQuestion[] {
    const list = this.shuffle(words);
    const questions: ExerciseQuestion[] = [];

    for (let i = 0; i < Math.min(count, list.length); i++) {
      const target = list[i];
      const distractors = words.filter(w => w.id !== target.id);
      const shuffledDistractors = this.shuffle(distractors).slice(0, 3);

      const sentence = target.example;
      // Replace the word with a blank
      const regex = new RegExp(`\\b${target.word}\\b`, 'gi');
      const placeholder = '________';
      
      if (!sentence.toLowerCase().includes(target.word.toLowerCase())) continue;

      const questionText = sentence.replace(regex, placeholder);
      const options = this.shuffle([
        target.word,
        shuffledDistractors[0].word,
        shuffledDistractors[1].word,
        shuffledDistractors[2].word,
      ]);

      questions.push({
        id: `fb_${target.id}_${Date.now()}`,
        type: 'fill_blank',
        question: `Điền từ thích hợp vào chỗ trống:\n\n"${questionText}"`,
        options,
        answer: target.word,
        explanation: `Câu hoàn chỉnh: "${sentence}"\nNghĩa của từ: ${target.meaning}`,
        sentenceContext: sentence,
      });
    }

    return questions;
  }

  // 3. Vocabulary Matching Questions
  public static generateMatching(words: Word[], count: number = 4): ExerciseQuestion[] {
    const targetWords = this.shuffle(words).slice(0, count);
    const pairs = targetWords.map(w => ({ word: w.word, meaning: w.meaning }));

    return [{
      id: `match_${Date.now()}`,
      type: 'matching',
      question: 'Ghép nối từ tiếng Anh với nghĩa tiếng Việt tương ứng:',
      options: [], // UI handles rendering the interactive matching slots
      answer: '',
      explanation: 'Nối chính xác tất cả các cặp từ.',
      matchingPairs: pairs,
    }];
  }

  // 4. Synonym Identification Questions
  public static generateSynonym(words: Word[], count: number = 5): ExerciseQuestion[] {
    const hasSynonymList = words.filter(w => w.synonym && w.synonym !== 'None');
    const list = this.shuffle(hasSynonymList);
    const questions: ExerciseQuestion[] = [];

    for (let i = 0; i < Math.min(count, list.length); i++) {
      const target = list[i];
      const distractors = words.filter(w => w.id !== target.id && w.synonym !== target.synonym);
      const shuffledDistractors = this.shuffle(distractors).slice(0, 3);

      const options = this.shuffle([
        target.synonym,
        shuffledDistractors[0].word,
        shuffledDistractors[1].word,
        shuffledDistractors[2].word,
      ]);

      questions.push({
        id: `syn_${target.id}_${Date.now()}`,
        type: 'synonym',
        question: `Tìm từ đồng nghĩa (synonym) với từ: "${target.word}"`,
        options,
        answer: target.synonym,
        explanation: `Từ đồng nghĩa của "${target.word}" là "${target.synonym}".`,
      });
    }

    return questions;
  }

  // 5. Antonym Identification Questions
  public static generateAntonym(words: Word[], count: number = 5): ExerciseQuestion[] {
    const hasAntonymList = words.filter(w => w.antonym && w.antonym !== 'None');
    const list = this.shuffle(hasAntonymList);
    const questions: ExerciseQuestion[] = [];

    for (let i = 0; i < Math.min(count, list.length); i++) {
      const target = list[i];
      const distractors = words.filter(w => w.id !== target.id && w.antonym !== target.antonym);
      const shuffledDistractors = this.shuffle(distractors).slice(0, 3);

      const options = this.shuffle([
        target.antonym,
        shuffledDistractors[0].word,
        shuffledDistractors[1].word,
        shuffledDistractors[2].word,
      ]);

      questions.push({
        id: `ant_${target.id}_${Date.now()}`,
        type: 'antonym',
        question: `Tìm từ trái nghĩa (antonym) với từ: "${target.word}"`,
        options,
        answer: target.antonym,
        explanation: `Từ trái nghĩa của "${target.word}" là "${target.antonym}".`,
      });
    }

    return questions;
  }

  // 6. Sentence Arrangement Questions
  public static generateSentenceArrange(words: Word[], count: number = 5): ExerciseQuestion[] {
    const list = this.shuffle(words);
    const questions: ExerciseQuestion[] = [];

    for (let i = 0; i < Math.min(count, list.length); i++) {
      const target = list[i];
      const sentence = target.example;
      const tokens = sentence.split(/\s+/).map(t => t.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, ''));
      
      if (tokens.length < 4 || tokens.length > 12) continue;

      const scrambled = this.shuffle(tokens);

      questions.push({
        id: `sa_${target.id}_${Date.now()}`,
        type: 'sentence_arrange',
        question: `Sắp xếp các từ sau thành câu hoàn chỉnh:\n\n(${target.meaning})`,
        options: scrambled,
        answer: sentence,
        scrambledWords: scrambled,
        explanation: `Câu hoàn chỉnh: "${sentence}"`,
        sentenceContext: sentence,
      });
    }

    return questions;
  }

  // 7. Listening Selection Questions
  public static generateListeningSelection(words: Word[], count: number = 5): ExerciseQuestion[] {
    const list = this.shuffle(words);
    const questions: ExerciseQuestion[] = [];

    for (let i = 0; i < Math.min(count, list.length); i++) {
      const target = list[i];
      const distractors = words.filter(w => w.id !== target.id);
      const shuffledDistractors = this.shuffle(distractors).slice(0, 3);

      const options = this.shuffle([
        target.word,
        shuffledDistractors[0].word,
        shuffledDistractors[1].word,
        shuffledDistractors[2].word,
      ]);

      questions.push({
        id: `listsel_${target.id}_${Date.now()}`,
        type: 'listening_selection',
        question: 'Nghe phát âm và chọn từ viết đúng chính tả:',
        options,
        answer: target.word,
        audioUrl: target.word,
        explanation: `Phát âm bạn vừa nghe là từ "${target.word}" (Phần dịch nghĩa: ${target.meaning}).`,
      });
    }

    return questions;
  }
}
