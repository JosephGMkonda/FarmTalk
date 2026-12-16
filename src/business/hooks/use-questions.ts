import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ListQuestionsUseCase } from '../use-cases/list-questions.use-case';
import type { ApiQuestion } from '../../data/services/question.service';

export type QuestionItem = {
  id: string;
  name: string;
  initials: string;
  location: string;
  time: string;
  category: string;
  title: string;
  description: string;
  answers: number;
  views: number;
  status: 'answered' | 'unanswered';
  color: string;
  avatarColor: string;
  verified: boolean;
};

const PALETTES = [
  { color: '#E8F2E9', avatarColor: '#237A43' },
  { color: '#FFF2E3', avatarColor: '#B7791F' },
  { color: '#F0EAFE', avatarColor: '#8055B7' },
  { color: '#E6F2FC', avatarColor: '#3578B8' },
];

function timeAgo(dateString: string) {
  const date = new Date(dateString);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || 'U') + (parts[1]?.[0] || '')).toUpperCase();
}

function mapQuestion(q: ApiQuestion, index: number): QuestionItem {
  const name = q.author?.username || q.author?.email || 'Farmer';
  const palette = PALETTES[index % PALETTES.length];
  return {
    id: String(q.id),
    name,
    initials: initials(name),
    location: 'Malawi',
    time: timeAgo(q.created_at),
    category: q.category || 'General',
    title: q.title,
    description: q.description,
    answers: q.answers_count ?? 0,
    views: q.views_count ?? 0,
    status: (q.is_answered || (q.answers_count ?? 0) > 0) ? 'answered' : 'unanswered',
    color: palette.color,
    avatarColor: palette.avatarColor,
    verified: false,
  };
}

export function useQuestions() {
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const useCase = new ListQuestionsUseCase();
      const data = await useCase.execute();
      const list = Array.isArray(data) ? data : (data as any)?.results || [];
      setQuestions(list.map(mapQuestion));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load questions');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  return { questions, loading, error, refresh };
}
