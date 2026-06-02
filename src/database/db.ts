import AsyncStorage from '@react-native-async-storage/async-storage';
import { getWords as generateSeedWords, getGrammarLessons, getReadingPassages, getEssaySamples, getConversationSamples, getDictationSentences, getMockTests, Word } from '../data/seeder';

const CURRENT_SEED_VERSION = '1.0.6';
const KEY_SEED_VERSION = 'vdb_seed_version';

// Virtual database keys for AsyncStorage fallback
const KEY_WORDS = 'vdb_words';
const KEY_LEARNED_WORDS = 'vdb_learned_words';
const KEY_SESSIONS = 'vdb_sessions';
const KEY_ACHIEVEMENTS = 'vdb_achievements';

export interface LearnedWord {
  word_id: string;
  correct_count: number;
  wrong_count: number;
  interval: number; // in days
  ease_factor: number;
  next_review_date: string; // ISO String
}

export interface Session {
  date: string; // YYYY-MM-DD
  words_learned: number;
  score: number;
  xp_earned: number;
}

export interface Achievement {
  id: string;
  unlocked_at: string;
}

class DatabaseManager {
  private isSqliteAvailable = false;
  private sqliteDb: any = null;

  // Performance Optimization Caching Layer
  private cachedWords: Word[] | null = null;
  private cachedLearnedWords: LearnedWord[] | null = null;

  constructor() {
    this.isSqliteAvailable = false;
  }

  public async initDb(): Promise<void> {
    try {
      const storedVersion = await AsyncStorage.getItem(KEY_SEED_VERSION);
      if (storedVersion !== CURRENT_SEED_VERSION) {
        console.log(`Seed version changed from ${storedVersion} to ${CURRENT_SEED_VERSION}. Re-seeding database...`);
        await this.clearDb();
        await this.seedData();
        await AsyncStorage.setItem(KEY_SEED_VERSION, CURRENT_SEED_VERSION);
      } else {
        // Double check if data exists
        const wordsExist = await AsyncStorage.getItem(KEY_WORDS);
        if (!wordsExist) {
          await this.seedData();
        } else {
          // Warm up the memory caches on startup to maximize speed
          await this.warmUpCache();
        }
      }
    } catch (error) {
      console.error('Failed to initialize database:', error);
    }
  }

  private async warmUpCache(): Promise<void> {
    try {
      const wordsStr = await AsyncStorage.getItem(KEY_WORDS);
      if (wordsStr) {
        this.cachedWords = JSON.parse(wordsStr);
      }
      const learnedStr = await AsyncStorage.getItem(KEY_LEARNED_WORDS);
      if (learnedStr) {
        this.cachedLearnedWords = JSON.parse(learnedStr);
      }
    } catch (e) {
      console.warn('Failed to warm up database caches:', e);
    }
  }

  private async seedData(): Promise<void> {
    console.log('Generating offline seed data...');
    const seedWords = generateSeedWords();
    await AsyncStorage.setItem(KEY_WORDS, JSON.stringify(seedWords));
    await AsyncStorage.setItem(KEY_LEARNED_WORDS, JSON.stringify([]));
    await AsyncStorage.setItem(KEY_SESSIONS, JSON.stringify([]));
    await AsyncStorage.setItem(KEY_ACHIEVEMENTS, JSON.stringify([]));

    // Save in memory cache
    this.cachedWords = seedWords;
    this.cachedLearnedWords = [];

    console.log(`Database seeded with ${seedWords.length} TOEIC words!`);
  }

  public async clearDb(): Promise<void> {
    await AsyncStorage.removeItem(KEY_WORDS);
    await AsyncStorage.removeItem(KEY_LEARNED_WORDS);
    await AsyncStorage.removeItem(KEY_SESSIONS);
    await AsyncStorage.removeItem(KEY_ACHIEVEMENTS);
    await AsyncStorage.removeItem(KEY_SEED_VERSION);

    // Reset memory cache
    this.cachedWords = null;
    this.cachedLearnedWords = null;
  }

  // --- WORDS QUERY ---
  public async getWords(options: {
    topic?: string;
    difficulty?: number;
    searchQuery?: string;
    offset?: number;
    limit?: number;
  } = {}): Promise<Word[]> {
    const { topic, difficulty, searchQuery, offset = 0, limit = 20 } = options;
    
    let wordsList: Word[] = [];
    if (this.cachedWords) {
      wordsList = this.cachedWords;
    } else {
      const wordsStr = await AsyncStorage.getItem(KEY_WORDS);
      if (!wordsStr) return [];
      wordsList = JSON.parse(wordsStr);
      this.cachedWords = wordsList;
    }

    let filtered = wordsList;

    if (topic && topic !== 'All') {
      filtered = filtered.filter(w => w.topic.toLowerCase() === topic.toLowerCase());
    }

    if (difficulty && difficulty > 0) {
      filtered = filtered.filter(w => w.difficulty === difficulty);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(w => 
        w.word.toLowerCase().includes(q) || 
        w.meaning.toLowerCase().includes(q) ||
        w.synonym.toLowerCase().includes(q)
      );
    }

    return filtered.slice(offset, offset + limit);
  }

  public async getWordById(id: string): Promise<Word | null> {
    let wordsList: Word[] = [];
    if (this.cachedWords) {
      wordsList = this.cachedWords;
    } else {
      const wordsStr = await AsyncStorage.getItem(KEY_WORDS);
      if (!wordsStr) return null;
      wordsList = JSON.parse(wordsStr);
      this.cachedWords = wordsList;
    }
    return wordsList.find(w => w.id === id) || null;
  }

  // --- SPACED REPETITION (LEARNED WORDS) ---
  public async getLearnedWordStatus(wordId: string): Promise<LearnedWord | null> {
    let list: LearnedWord[] = [];
    if (this.cachedLearnedWords) {
      list = this.cachedLearnedWords;
    } else {
      const learnedStr = await AsyncStorage.getItem(KEY_LEARNED_WORDS);
      if (!learnedStr) return null;
      list = JSON.parse(learnedStr);
      this.cachedLearnedWords = list;
    }
    return list.find(item => item.word_id === wordId) || null;
  }

  public async markWordLearned(wordId: string, isCorrect: boolean): Promise<void> {
    let list: LearnedWord[] = [];
    if (this.cachedLearnedWords) {
      list = this.cachedLearnedWords;
    } else {
      const learnedStr = await AsyncStorage.getItem(KEY_LEARNED_WORDS);
      list = learnedStr ? JSON.parse(learnedStr) : [];
    }
    
    const index = list.findIndex(item => item.word_id === wordId);
    let record: LearnedWord;

    const today = new Date();

    if (index === -1) {
      // SuperMemo-2 initialization
      // Correct (grade 4), Incorrect (grade 1)
      const ease_factor = isCorrect ? 2.5 : 1.7;
      const interval = isCorrect ? 1 : 0;
      
      const nextDate = new Date();
      nextDate.setDate(today.getDate() + interval);

      record = {
        word_id: wordId,
        correct_count: isCorrect ? 1 : 0,
        wrong_count: isCorrect ? 0 : 1,
        interval: interval,
        ease_factor: ease_factor,
        next_review_date: nextDate.toISOString(),
      };
      list.push(record);
    } else {
      record = list[index];
      if (isCorrect) {
        record.correct_count += 1;
        // SuperMemo-2 interval update
        if (record.interval === 0) {
          record.interval = 1;
        } else if (record.interval === 1) {
          record.interval = 6;
        } else {
          record.interval = Math.round(record.interval * record.ease_factor);
        }
        record.ease_factor = Math.max(1.3, record.ease_factor + (0.1 - (5 - 4) * (0.08 + (5 - 4) * 0.02)));
      } else {
        record.wrong_count += 1;
        record.interval = 0;
        record.ease_factor = Math.max(1.3, record.ease_factor - 0.2);
      }

      const nextDate = new Date();
      nextDate.setDate(today.getDate() + Math.max(1, record.interval));
      record.next_review_date = nextDate.toISOString();
      list[index] = record;
    }

    // Save back in memory cache and async storage concurrently
    this.cachedLearnedWords = list;
    await AsyncStorage.setItem(KEY_LEARNED_WORDS, JSON.stringify(list));
  }

  public async getWordsToReview(): Promise<Word[]> {
    let list: LearnedWord[] = [];
    if (this.cachedLearnedWords) {
      list = this.cachedLearnedWords;
    } else {
      const learnedStr = await AsyncStorage.getItem(KEY_LEARNED_WORDS);
      if (!learnedStr) return [];
      list = JSON.parse(learnedStr);
      this.cachedLearnedWords = list;
    }

    const now = new Date().getTime();

    const idsToReview = list
      .filter(item => new Date(item.next_review_date).getTime() <= now)
      .map(item => item.word_id);

    if (idsToReview.length === 0) return [];

    let wordsList: Word[] = [];
    if (this.cachedWords) {
      wordsList = this.cachedWords;
    } else {
      const wordsStr = await AsyncStorage.getItem(KEY_WORDS);
      if (!wordsStr) return [];
      wordsList = JSON.parse(wordsStr);
      this.cachedWords = wordsList;
    }

    return wordsList.filter(w => idsToReview.includes(w.id));
  }

  public async getLearnedWordsCount(): Promise<number> {
    let list: LearnedWord[] = [];
    if (this.cachedLearnedWords) {
      list = this.cachedLearnedWords;
    } else {
      const learnedStr = await AsyncStorage.getItem(KEY_LEARNED_WORDS);
      if (!learnedStr) return 0;
      list = JSON.parse(learnedStr);
      this.cachedLearnedWords = list;
    }
    return list.filter(item => item.correct_count > 0).length;
  }

  // --- SESSIONS & METRICS ---
  public async getSessions(): Promise<Session[]> {
    const sessionsStr = await AsyncStorage.getItem(KEY_SESSIONS);
    return sessionsStr ? JSON.parse(sessionsStr) : [];
  }

  public async logSession(xpEarned: number, wordsLearned: number, score: number): Promise<void> {
    const sessionsStr = await AsyncStorage.getItem(KEY_SESSIONS);
    const list: Session[] = sessionsStr ? JSON.parse(sessionsStr) : [];
    
    const todayStr = new Date().toISOString().split('T')[0];
    const index = list.findIndex(s => s.date === todayStr);

    if (index === -1) {
      list.push({
        date: todayStr,
        words_learned: wordsLearned,
        score: score,
        xp_earned: xpEarned,
      });
    } else {
      list[index].words_learned += wordsLearned;
      list[index].score += score;
      list[index].xp_earned += xpEarned;
    }

    await AsyncStorage.setItem(KEY_SESSIONS, JSON.stringify(list));
  }

  // --- ACHIEVEMENTS ---
  public async getAchievements(): Promise<Achievement[]> {
    const achStr = await AsyncStorage.getItem(KEY_ACHIEVEMENTS);
    return achStr ? JSON.parse(achStr) : [];
  }

  public async unlockAchievement(id: string): Promise<boolean> {
    const achStr = await AsyncStorage.getItem(KEY_ACHIEVEMENTS);
    const list: Achievement[] = achStr ? JSON.parse(achStr) : [];
    
    if (list.some(a => a.id === id)) return false; // already unlocked

    list.push({
      id: id,
      unlocked_at: new Date().toISOString(),
    });

    await AsyncStorage.setItem(KEY_ACHIEVEMENTS, JSON.stringify(list));
    return true;
  }
}

export const db = new DatabaseManager();
