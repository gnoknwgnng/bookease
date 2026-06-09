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
console.log(normaliseTime('Sat Dec 30 1899 10:00:00 GMT+0521 (India Standard Time)'));
console.log(normaliseTime('10:30 AM'));
