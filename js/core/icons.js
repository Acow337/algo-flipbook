/* 手绘小图标。画在以 (0,0) 为中心、约 46×46 的范围里；描边统一用墨色。 */
(function () {
  'use strict';
  const AF = window.AF;
  const I = {
    orange: '<circle cy="2" r="16.5" fill="#ff9d33" class="k"/><path d="M-10.5 -2a12.5 12.5 0 0 1 7 -7.5" class="w"/><path d="M1 -14c2 -7 9 -8.500 14 -6c-2 5.500 -8.500 8 -14 6z" fill="#58b368" class="k"/><path d="M0 -14.500v-4" class="k"/>',
    rotten: '<path d="M-17 4c-1 -10 7 -17 16 -17c11 0 18 7 17 16c-1 10 -8 15 -17 15c-9 0 -15.500 -5 -16 -14z" fill="#9a8b45" class="k"/><circle cx="-7" cy="2" r="4" fill="#6d6230"/><circle cx="7" cy="8" r="3" fill="#6d6230"/><circle cx="5" cy="-5" r="2.200" fill="#6d6230"/><path d="M-6 -17c-2.500 -3 2 -3.500 0 -6.500M4 -17c-2.500 -3 2 -3.500 0 -6.500" class="g"/>',
    house: '<path d="M-15 -3L0 -16L15 -3V18H-15Z" fill="#fff1cf" class="k"/><path d="M-20 -1L0 -19L20 -1" class="k" stroke-width="5"/><path d="M-20 -1L0 -19L20 -1" fill="none" stroke="#e2503f" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4 18V7H4V18Z" fill="#a4714a" class="k"/><path d="M-11.500 0h5v5h-5zM6.500 0h5v5h-5z" fill="#9fd0ff" class="k" stroke-width="1.400"/>',
    thief: '<path d="M-14 18c0 -10 6 -14 14 -14s14 4 14 14z" fill="#3d4a57" class="k"/><circle cy="-5" r="11" fill="#ffd9b8" class="k"/><path d="M-11 -8h22v6h-22z" fill="#26313b"/><circle cx="-4.500" cy="-5" r="1.800" fill="#fff"/><circle cx="4.500" cy="-5" r="1.800" fill="#fff"/><path d="M-11 -9c1 -10 21 -10 22 0z" fill="#3d4a57" class="k"/><path d="M-3 2q3 2 6 0" class="k"/>',
    coin: '<circle r="17" fill="#ffd24a" class="k"/><circle r="12" fill="none" stroke="#c98d14" stroke-width="1.600"/><path d="M-9 -9a12.700 12.700 0 0 1 6 -3.600" class="w"/>',
    frog: '<path d="M-19 14c0 -4 4 -7 7 -7h24c3 0 7 3 7 7z" fill="#4da65a" class="k"/><ellipse cy="4" rx="15" ry="11.500" fill="#74cf7a" class="k"/><circle cx="-8" cy="-8" r="6" fill="#74cf7a" class="k"/><circle cx="8" cy="-8" r="6" fill="#74cf7a" class="k"/><circle cx="-7.500" cy="-8" r="2.400" fill="#14211c"/><circle cx="8.500" cy="-8" r="2.400" fill="#14211c"/><path d="M-8 5q8 6 16 0" class="k"/>',
    queen: '<path d="M-14 12L-18 -8L-8.500 0L0 -14L8.500 0L18 -8L14 12Z" fill="#ffd24a" class="k"/><circle cx="-18" cy="-9.500" r="2.600" fill="#e2503f" class="k"/><circle cy="-15.500" r="2.900" fill="#e2503f" class="k"/><circle cx="18" cy="-9.500" r="2.600" fill="#e2503f" class="k"/><path d="M-14.500 12h29v5.500h-29z" fill="#f0b429" class="k"/>',
    palm: '<path d="M-1 16c-1 -8 0 -14 3 -20" class="k" stroke-width="5"/><path d="M-1 16c-1 -8 0 -14 3 -20" fill="none" stroke="#b67b43" stroke-width="2.600"/><path d="M2 -6c-6 -7 -14 -5 -17 1c6 -2 11 -2 17 -1zM2 -6c5 -8 13 -7 17 -1c-6 -2 -11 -1 -17 1zM2 -6c-2 -8 -9 -10 -14 -7c6 1 10 3 14 7zM2 -6c1 -8 8 -11 13 -9c-6 2 -9 5 -13 9z" fill="#4fae5b" class="k" stroke-width="1.400"/>',
    wave: '<path d="M-15 -5q4 -4 7.500 0t7.500 0t7.500 0t7.500 0M-15 6q4 -4 7.500 0t7.500 0t7.500 0t7.500 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/>',
    banana: '<path d="M-15 -9c1 13 12 22 27 18c2 -1 2 -3 0 -4c-11 1 -20 -5 -22 -16c-1 -2 -5 -1 -5 2z" fill="#ffe14d" class="k"/><path d="M-15 -9l-1 -4l4 -1l2 4" fill="#8b6a2b" class="k" stroke-width="1.400"/><path d="M-10 -3c3 7 9 11 16 11" class="w"/>',
    hare: '<path d="M-3 -7c-4 -5 -5 -13 -2 -14s5 7 5 13M3 -8c0 -6 2 -14 5 -13s1 10 -2 14" fill="#fff" class="k"/><path d="M-13 9c0 -10 7 -17 14 -17s13 6 13 14s-6 11 -13 11s-14 -1 -14 -8z" fill="#fff" class="k"/><circle cx="7" cy="1" r="2" fill="#14211c"/><circle cx="13.500" cy="5" r="1.800" fill="#ff8f86"/><circle cx="-13" cy="9" r="4" fill="#fff" class="k"/>',
    tortoise: '<path d="M-11 12v5M7 12v5" class="k" stroke-width="5"/><path d="M12 6c2 -8 10 -8 10 -2s-6 8 -12 8z" fill="#a9d977" class="k"/><circle cx="18" cy="3" r="1.500" fill="#14211c"/><path d="M-18 12c0 -14 7 -21 15 -21s16 7 16 21z" fill="#5fa85e" class="k"/><path d="M-3 -8l-6 8l5 11h7l4 -11zM-9 0h-7M7 0h5" fill="none" class="k" stroke-width="1.400"/>',
    climber: '<circle cy="-13" r="5.500" fill="#ffd9b8" class="k"/><path d="M0 -7.500V6M0 6L-7 17M0 6L7 15M0 -3L-9 3M0 -3L9 -8" class="k" stroke-width="3"/>',
    flag: '<path d="M-9 19V-18" class="k" stroke-width="3"/><path d="M-9 -17L15 -10L-9 -2Z" fill="#e2503f" class="k"/>',
    star: '<path d="M0 -16L4.700 -5.500L16 -4.500L7.500 3.200L10 14.500L0 8.500L-10 14.500L-7.500 3.200L-16 -4.500L-4.700 -5.500Z" fill="#ffd24a" class="k"/>',
    drop: '<path d="M0 -15c7 9 11 13 11 19a11 11 0 0 1 -22 0c0 -6 4 -10 11 -19z" fill="#6fb8ff" class="k"/><path d="M-6 5a6 6 0 0 0 4 5.500" class="w"/>',
    book: '<path d="M-17 -12c6 -3 12 -3 17 1c5 -4 11 -4 17 -1V14c-6 -3 -12 -3 -17 1c-5 -4 -11 -4 -17 -1Z" fill="#fff" class="k"/><path d="M0 -11V15" class="k"/>',
    yes: '<path d="M-10 1l7 7L11 -8" class="k" stroke-width="4.500" style="stroke:#1c9d57"/>',
    no: '<path d="M-8 -8L8 8M8 -8L-8 8" class="k" stroke-width="4.500" style="stroke:#e2382d"/>',
    key: '<circle cx="-7" r="7.500" fill="#ffd24a" class="k"/><circle cx="-7" r="2.500" fill="#fff" class="k" stroke-width="1.400"/><path d="M0 0H17V6M11 0V5" class="k" stroke-width="3"/>',
  };
  AF.ICONS = I;
  AF.icon = (n) => I[n] || '';
})();
