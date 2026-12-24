import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Suggestion = { title: string; reason: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    getJson<{ suggestions: Suggestion[] }>('/api/workouts/suggestions/mona@example.com')
      .then(({ suggestions: result }) => setSuggestions(result))
      .catch(() => setError(true));
  }, []);

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns.">
      {error ? <p role="alert">Unable to load workout suggestions.</p> : suggestions === null ? <p role="status">Loading workout suggestions...</p> : suggestions.length === 0 ? <p>No workout suggestions yet.</p> : (
        <ul aria-label="Workout suggestions">
          {suggestions.map((suggestion) => <li key={suggestion.title}><h3>{suggestion.title}</h3><p>{suggestion.reason}</p></li>)}
        </ul>
      )}
    </CapabilityCard>
  );
}
