// Synthetic demonstration data only. These do not represent real attorneys.
export const issues = ['Security deposit', 'Eviction', 'Lease dispute', 'Repairs and habitability', 'Rent overcharge'];
export const boroughs = ['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island', 'Any borough'];
export const languages = ['English', 'Mandarin', 'Spanish', 'Korean', 'Hindi', 'No preference'];
export const budgets = [0, 100, 150, 250, 'Any'];
export const formats = ['Virtual', 'In person', 'Either'];

const rows = [
  ['A', [0,2], 'Manhattan', ['English','Mandarin'], 100, ['Virtual','In person'], 8],
  ['B', [0,3], 'Queens', ['English','Mandarin'], 0, ['Virtual'], 5],
  ['C', [0,2,4], 'Brooklyn', ['English','Spanish'], 150, ['Virtual','In person'], 12],
  ['D', [1,2], 'Bronx', ['English','Spanish'], 0, ['In person'], 9],
  ['E', [0,1], 'Manhattan', ['English','Korean'], 150, ['Virtual','In person'], 7],
  ['F', [2,3], 'Queens', ['English','Hindi'], 100, ['Virtual','In person'], 6],
  ['G', [1,4], 'Brooklyn', ['English','Mandarin'], 250, ['Virtual'], 15],
  ['H', [0,1,2], 'Staten Island', ['English'], 0, ['Virtual','In person'], 10],
  ['I', [1,3], 'Queens', ['English','Korean'], 100, ['Virtual'], 8],
  ['J', [2,4], 'Manhattan', ['English','Hindi'], 150, ['In person'], 11],
  ['K', [3,4], 'Bronx', ['English','Spanish'], 100, ['Virtual','In person'], 7],
  ['L', [0,3,4], 'Brooklyn', ['English','Korean'], 0, ['Virtual'], 6],
  ['M', [0,1,4], 'Queens', ['English','Hindi'], 150, ['Virtual','In person'], 9],
  ['N', [1,2,3], 'Manhattan', ['English','Mandarin'], 0, ['Virtual','In person'], 13],
  ['O', [2,3,4], 'Staten Island', ['English'], 100, ['Virtual','In person'], 4],
];

export const lawyers = rows.map(([id, areas, borough, spoken, fee, modes, experience]) => ({
  id, name: `Demo Attorney ${id}`, issues: areas.map(i => issues[i]), borough,
  languages: spoken, fee, formats: modes, experience,
}));
