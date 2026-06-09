async function fetchBookings() {
  const response = await fetch('http://localhost:5173/api/gas', { headers: { Accept: 'application/json' }});
  const text = await response.text();
  let data = JSON.parse(text);
  
  function normaliseDate(value) {
    if (!value) return '';
    const str = String(value).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      const yyyy = d.getFullYear();
      const mm   = String(d.getMonth() + 1).padStart(2, '0');
      const dd   = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    }
    return str;
  }
  
  function normaliseTime(value) {
    const str = String(value ?? '').trim();
    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      let hours = d.getHours();
      const minutes = String(d.getMinutes()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      const strHours = String(hours).padStart(2, '0');
      return `${strHours}:${minutes} ${ampm}`;
    }
    return str;
  }
  
  function getField(row, names) {
    if (!row || typeof row !== 'object') return '';
    function normaliseKey(key) { return String(key).toLowerCase().replace(/[\s_-]/g, ''); }
    const wanted = new Set(names.map(normaliseKey));
    const match = Object.entries(row).find(([key]) => wanted.has(normaliseKey(key)));
    return match ? match[1] : '';
  }

  const list = data;
  return list.map(b => ({
    date: normaliseDate(getField(b, ['date'])),
    timeSlot: normaliseTime(getField(b, ['timeSlot', 'time slot', 'timeslot', 'time'])),
    name: String(getField(b, ['name']) ?? ''),
    email: String(getField(b, ['email']) ?? ''),
  }));
}
fetchBookings().then(r => console.log(JSON.stringify(r, null, 2)));
