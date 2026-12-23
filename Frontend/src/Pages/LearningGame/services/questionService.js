import questionsData from '../data/questions.json';

class QuestionService {
  constructor() {
    this.questionsData = questionsData;
    this.usedQuestions = new Set(); // Tracks used questions globally by key: "age-level-id"
  }

  getQuestionsForLevel(age, level) {
    const ageGroup = this.questionsData.ageGroups[age.toString()];
    if (!ageGroup) {
      console.error(`No questions found for age ${age}`);
      return [];
    }

    return ageGroup.questions.filter(q => q.level === level);
  }

  getRandomQuestion(age, level) {
    const levelQuestions = this.getQuestionsForLevel(age, level);
    if (levelQuestions.length === 0) {
      console.warn(`No questions found for age ${age}, level ${level}`);
      return null;
    }

    const levelKey = `${age}-${level}`;
    const available = levelQuestions.filter(q => !this.usedQuestions.has(`${levelKey}-${q.id}`));

    let selected;
    if (available.length > 0) {
      selected = this.getRandomFromArray(available);
    } else {
      console.warn(`All questions used for age ${age}, level ${level}. Recycling questions.`);
      selected = this.getRandomFromArray(levelQuestions);
    }

    if (selected) this.usedQuestions.add(`${levelKey}-${selected.id}`);
    return selected || null;
  }

  getAnswerOptions(question) {
    const wrongAnswers = this.generateWrongAnswers(question);
    const allAnswers = [
      { value: question.answer, isCorrect: true },
      ...wrongAnswers.map(answer => ({ value: answer, isCorrect: false }))
    ];
    return this.shuffleArray(allAnswers);
  }

  generateWrongAnswers(question, count = 9) {
    const wrongAnswers = new Set();
    const correct = question.answer;
    let attempts = 0;

    while (wrongAnswers.size < count && attempts < 50) {
      let wrong;
      if (correct <= 20) wrong = correct + Math.floor(Math.random() * 20 - 10);
      else if (correct <= 100) wrong = correct + Math.floor(Math.random() * 40 - 20);
      else wrong = correct + Math.floor(Math.random() * 100 - 50);

      if (wrong > 0 && wrong !== correct) wrongAnswers.add(wrong);
      attempts++;
    }

    // Advance the candidate even when it is already present; otherwise this loop can stall.
    let candidate = correct + 1;
    while (wrongAnswers.size < count) {
      wrongAnswers.add(candidate++);
    }

    return Array.from(wrongAnswers);
  }

  shuffleArray(array) {
    return array
      .map(value => ({ value, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ value }) => value);
  }

  getRandomFromArray(array) {
    return array[Math.floor(Math.random() * array.length)];
  }

  resetUsedQuestions() {
    this.usedQuestions.clear();
  }

  resetUsedQuestionsForLevel(age, level) {
    const keyPrefix = `${age}-${level}-`;
    for (const key of [...this.usedQuestions]) {
      if (key.startsWith(keyPrefix)) this.usedQuestions.delete(key);
    }
  }

  getAgeGroupInfo(age) {
    return this.questionsData.ageGroups[age.toString()] || null;
  }

  getAvailableAges() {
    return Object.keys(this.questionsData.ageGroups).map(Number);
  }

  validateQuestion(question) {
    return (
      question &&
      typeof question.id === 'string' &&
      typeof question.question === 'string' &&
      typeof question.answer === 'number' &&
      typeof question.operation === 'string' &&
      typeof question.difficulty === 'string' &&
      typeof question.level === 'number'
    );
  }
}

const questionServiceInstance = new QuestionService();
export default questionServiceInstance;

// --- API-related functions (unchanged) ---
export const fetchQuestionsFromAPI = async (age, level) => {
  try {
    const res = await fetch(`/api/questions?age=${age}&level=${level}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.questions || [];
  } catch (err) {
    console.error('API fetch failed:', err);
    return questionServiceInstance.getQuestionsForLevel(age, level);
  }
};

export const submitGameResults = async (results) => {
  try {
    const res = await fetch('/api/game-results', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(results)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('Submit failed:', err);
    throw err;
  }
};

export const fetchStudentProgress = async (studentId) => {
  try {
    const res = await fetch(`/api/student-progress/${studentId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('Progress fetch failed:', err);
    throw err;
  }
};
