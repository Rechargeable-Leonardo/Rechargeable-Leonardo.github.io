// Hand-drawn emblems and command glyphs. All symbols use a 48 unit grid.
const icons = {
  gold: '<path fill="#eca024" stroke="#623915" d="M5 20 14 7 29 5 42 14 44 29 35 41 19 44 7 35Z"/><path fill="#ffe671" stroke="#fff7b4" d="M7 18 16 7 30 6 40 15 41 27 32 38 17 39 7 31Z"/><path fill="#ffa91b" stroke="#cd6c0d" d="M13 20 19 13 28 12 35 17 35 26 29 32 20 33 13 29Z"/><path stroke="none" fill="#fff597" d="M24 12 28 19 34 21 27 25 23 33 20 25 14 22 20 19Z"/>',
  helmet:'<path fill="#2c3649" stroke="#142235" d="M6 23Q6 6 24 6Q42 6 42 23V37L28 44 24 38 19 44 6 37Z"/><path fill="#c3dded" stroke="none" d="M7 22Q7 8 24 7Q41 8 41 22L25 27ZM7 27 16 30 19 42 8 36ZM41 27 32 30 29 42 40 36Z"/><path stroke="none" fill="#7790a9" d="M24 7Q41 8 41 22L24 28ZM41 27 32 30 29 42 40 36Z"/><path stroke="#ffa936" fill="#ffdf86" d="M21 3H27L25 36H23Z"/><path fill="#e4ffff" d="M10 18Q11 12 18 11Z" stroke="none"/>',
  recruit:'<path fill="#e9564a" stroke="#532131" d="M13 17Q8 3 33 3L29 14 16 22Z"/><path fill="#ffe294" stroke="#6c3919" d="M3 22Q4 8 20 8Q34 9 36 24L31 40 23 43 19 36 14 45 4 38Z"/><path stroke="none" fill="#9abbd4" d="M5 22Q6 10 20 10L17 25ZM7 29 12 31 14 41 7 37ZM34 22Q33 10 22 10L24 25Z"/><path stroke="none" fill="#d7f3ff" d="M6 21Q9 11 17 12L15 21ZM23 11 26 22 32 20Z"/><path stroke="#192839" d="M6 25 18 28 17 39 13 31 6 28ZM34 25 21 28 22 39 26 31 34 28Z" fill="#1c3046"/><path fill="#70f49a" stroke="#143748" d="M33 26H40V32H47V40H40V47H33V40H26V32H33Z"/>',
  repair:'<g transform="rotate(40 24 24)"><path stroke="#412724" fill="#b55b2e" d="M20 14H29V43L26 47H21L19 44Z"/><path fill="#f3bb64" stroke="#ffc588" d="M22 21V41" /><path fill="#a7c7d4" stroke="#263442" d="M5 6H14L17 9H31L34 6H43V23H34L31 20H17L14 23H5Z"/><path stroke="none" fill="#f3fbff" d="M6 7H13L17 10H31L35 7H42V12H6Z"/><path stroke="#895022" fill="#ffcf62" d="M18 6H30V23H18Z"/><path stroke="none" fill="#fff0ae" d="M19 7H29V12H19Z"/></g><path stroke="none" fill="#fff49d" d="M35 1 37 7 43 9 37 11 35 17 33 11 27 9 33 7ZM40 19 42 23 46 24 42 25 40 29 38 25 34 24 38 23Z"/>',
  swords:'<g fill="#ffefbe" stroke="#62351a" stroke-width="2.8"><path d="M5 4 14 7 39 35 35 39 7 14Z"/><path d="M43 4 34 7 9 35 13 39 41 14Z"/><path d="M20 39 9 28 6 31 17 42ZM28 39 39 28 42 31 31 42ZM8 35 3 40 8 45 13 40ZM40 35 45 40 40 45 35 40Z" fill="#ab622b"/></g>',
  speed:'<path stroke="none" fill="currentColor" d="M4 8 24 24 4 40ZM23 8 43 24 23 40Z"/>',
  audio:'<path fill="currentColor" d="M6 18H13L24 9V39L13 30H6Z"/><path stroke-width="4" d="M32 16Q39 24 32 32M38 10Q51 24 38 38"/>',
  muted:'<path fill="currentColor" d="M6 18H13L24 9V39L13 30H6Z"/><path stroke-width="4" d="M31 18 43 30M43 18 31 30"/>',
  help:'<path stroke-width="5" d="M14 16Q15 8 24 8C36 8 37 20 28 24Q24 26 24 30M24 38V39"/>',
  pause:'<path stroke="none" fill="currentColor" d="M10 8H20V40H10ZM28 8H38V40H28Z"/>',
  patrol:'<g stroke-width="4"><path d="M9 21A15 15 0 0 1 38 17M39 7 38 18 27 17M39 27A15 15 0 0 1 10 31M9 41 10 30 21 31"/></g>',
  attack:'<circle cx="24" cy="24" r="15" stroke-width="4"/><path stroke-width="4" d="M24 3V15M24 33V45M3 24H15M33 24H45"/><circle cx="24" cy="24" r="3" fill="currentColor"/>',
  stop:'<rect x="10" y="10" width="28" height="28" rx="3" fill="currentColor"/>',
  close:'<path d="M11 11 37 37M37 11 11 37" stroke-width="5"/>',
  select:'<path stroke-width="4" d="M7 17V7H17M31 7H41V17M41 31V41H31M17 41H7V31M15 24 22 30 33 17"/>',
  mouse:'<rect x="10" y="4" width="28" height="40" rx="14" stroke-width="3"/><path d="M10 22H38M24 4V22" stroke-width="3"/><path fill="currentColor" d="M14 18Q14 10 20 9V18Z"/>',
  tap:'<path stroke-width="3" d="M18 25V9A4 4 0 0 1 26 9V21C26 16 32 16 32 21Q37 19 38 24Q43 22 42 30L38 43H17L6 27Q5 21 10 22L18 30M11 14Q8 3 19 2"/>',
  back:'<path d="M19 8 5 23 19 38M6 23H31Q42 23 42 36" stroke-width="4"/>',
  check:'<path d="M7 23 19 35 41 12" stroke-width="5"/>'
};
function icon(name) {
  return '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5">'+icons[name]+'</svg>';
}
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
