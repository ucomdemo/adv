const paths={
  guide:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6" fill="#64d6f1"/><path d="M12 6v14M5 9l3 .3M5 13l3 .3M19 9l-3 .3M19 13l-3 .3"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8.5q3 3.5 0 7M19 5q6 7 0 14"/>',
  silent:'<path d="M2 9h4l5-4v14l-5-4H2z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
  screen:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5" stroke-width="3"/>',
  exit:'<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5" stroke-width="3"/>',
  play:'<path d="M5 4.5Q5 1.2 8 3l13 7q3.1 2 0 4L8 21q-3 1.8-3-1.5z" fill="currentColor"/>',
  mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 7v3"/>',
  drag:'<path d="M2 12h20M12 2v20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3"/>',
  target:'<circle cx="12" cy="12" r="8"/><path d="M2 12h5m10 0h5M12 2v5m0 10v5"/>',
  check:'<path d="m4 12 5 5L20 6" stroke-width="3.3"/>',
  close:'<path d="m5 5 14 14M5 19 19 5" stroke-width="3"/>',
  home:'<path d="m2 11 10-9 10 9M5 9v11h5v-6h4v6h5V9"/>',
  next:'<path d="m9 5 7 7-7 7" stroke-width="3"/>',
  back:'<path d="m15 5-7 7 7 7" stroke-width="3"/>',
  restart:'<path d="M4 11a8 8 0 1 1 1.3 5M4 4v7h7"/>',
  bulb:'<path d="M9 17h6c0-4 4-4 4-9A7 7 0 0 0 5 8c0 5 4 5 4 9Z" fill="#ffde4f"/><path d="M10 21h4m-2-5v-5l-2-2m2 2 2-2"/>',
  trophy:'<path d="M8 5H2q0 8 7 8m7-8h6q0 8-7 8M12 14v5m-5 2h10" stroke-width="2.4"/><path d="M6 3h12q0 12-6 12T6 3" fill="#ffcc35"/>',
  star:'<path d="m12 1.8 3.1 6.4 7.2 1-5.1 5 1.2 7.1-6.4-3.4-6.4 3.4 1.2-7.1-5.1-5 7.2-1Z" fill="var(--star,#ffcf2a)" stroke-width="1.85"/>',
  skip:'<path d="m4 5 11 7-11 7zM19 5v14" stroke-width="2.6" fill="currentColor"/>'
}
export const icon=name=>`<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" stroke-width="2.13" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-linecap="round">${paths[name]}</svg>`
