/* opening hours, in the shop's own time zone */
const parts = {};
new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
  .formatToParts(new Date()).forEach(p => parts[p.type] = p.value);
const day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(parts.weekday), time = +parts.hour + parts.minute / 60;
const close = day === 6 ? 0 : day === 5 ? 14 : 18, isOpen = time >= 8 && time < close;
document.querySelectorAll('#week tr')[day].className = 'now';
if (isOpen) document.querySelector('.status').classList.add('isopen');
document.getElementById('open').textContent = isOpen ? 'Open until ' + (close - 12) + ' pm'
  : time < 8 && close ? 'Opens at 8 this morning'
  : day > 4 ? 'Closed. Opens Monday at 8 am' : 'Closed. Opens tomorrow at 8 am';
