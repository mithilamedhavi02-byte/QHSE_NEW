import { useEffect, useState } from 'react';
import api from '../api/client';

export function useBiodiversityAnswers(onError) {
  const [questionAnswers, setQuestionAnswers] = useState({});
  const [savingKey, setSavingKey] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/biodiversity/answers')
      .then((rows) => {
        if (!active || !Array.isArray(rows)) return;
        const map = {};
        for (const row of rows) {
          if (row.section_key && (row.answer === 'Yes' || row.answer === 'No')) {
            map[row.section_key] = row.answer;
          }
        }
        setQuestionAnswers(map);
      })
      .catch(() => {
        // Ignore here so main records load isn't falsely blocked by answers fetch
      });

    return () => {
      active = false;
    };
  }, []);

  async function setAnswer(sectionKey, questionText, nextAnswer) {
    const prevAnswer = questionAnswers[sectionKey] ?? 'Yes';
    setQuestionAnswers((prev) => ({ ...prev, [sectionKey]: nextAnswer }));
    setSavingKey(sectionKey);

    try {
      await api.post('/biodiversity/answer', {
        section_key: sectionKey,
        question: questionText,
        answer: nextAnswer,
      });
    } catch {
      setQuestionAnswers((prev) => ({ ...prev, [sectionKey]: prevAnswer }));
      onError?.('Could not save answer to the database.');
    } finally {
      setSavingKey('');
    }
  }

  return { questionAnswers, savingKey, setAnswer };
}