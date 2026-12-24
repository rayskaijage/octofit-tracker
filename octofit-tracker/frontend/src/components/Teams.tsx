import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; members: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then(({ teams: result }) => setTeams(result))
      .catch(() => setError(true));
  }, []);

  return (
    <CapabilityCard title="Teams" description="Manage teams and members.">
      {error ? <p role="alert">Unable to load teams.</p> : teams === null ? <p role="status">Loading teams...</p> : teams.length === 0 ? <p>No teams yet.</p> : (
        <ul aria-label="Teams">
          {teams.map((team) => <li key={team.name}><h3>{team.name}</h3><p>Members: {team.members.join(', ')}</p></li>)}
        </ul>
      )}
    </CapabilityCard>
  );
}
