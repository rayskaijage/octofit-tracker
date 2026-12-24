import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes: number; points: number };

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then(({ activities: result }) => setActivities(result))
      .catch(() => setError(true));
  }, []);

  return (
    <CapabilityCard title="Activities" description="Track student activity minutes and points.">
      {error ? <p role="alert">Unable to load activities.</p> : activities === null ? <p role="status">Loading activities...</p> : activities.length === 0 ? <p>No activities yet.</p> : (
        <ul aria-label="Activities">
          {activities.map((activity, index) => <li key={`${activity.type}-${index}`}><h3>{activity.type}</h3><p>{activity.minutes} minutes · {activity.points} points</p></li>)}
        </ul>
      )}
    </CapabilityCard>
  );
}
