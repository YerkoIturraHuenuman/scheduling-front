'use client';

import { useEffect, useState } from 'react';
import { SEARCH_DELAY_MS } from '@/constants/search.constants';

export function useSearch() {
  const [text, setText] = useState('');
  const [term, setTerm] = useState('');

  useEffect(() => {
    const id = setTimeout(() => setTerm(text.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(id);
  }, [text]);

  return {
    text,
    term,
    change: setText,
    clear: () => {
      setText('');
      setTerm('');
    },
  };
}
