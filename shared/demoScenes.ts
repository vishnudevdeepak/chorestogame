import type { ChoreType } from './types';

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export function getDemoSceneSvg(choreId: ChoreType, phase: 'before' | 'after'): string {
  switch (choreId) {
    case 'dishes':
      return phase === 'before'
        ? encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
  <rect width="640" height="420" fill="#F8FAFC"/>
  <g stroke="#E2E8F0" stroke-width="1.5">
    <path d="M0 70 H640 M0 140 H640 M0 210 H640 M106 0 V255 M212 0 V255 M318 0 V255 M424 0 V255 M530 0 V255"/>
  </g>
  <rect y="255" width="640" height="165" fill="#EDEBE4"/>
  <rect x="130" y="275" width="360" height="110" rx="10" fill="#CBD5E1" stroke="#94A3B8" stroke-width="2.5"/>
  <path d="M310 275 V195 C310 175 340 175 340 198" fill="none" stroke="#94A3B8" stroke-width="10" stroke-linecap="round"/>
  <ellipse cx="240" cy="340" rx="68" ry="18" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
  <ellipse cx="245" cy="326" rx="65" ry="17" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="2"/>
  <ellipse cx="235" cy="312" rx="60" ry="16" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
  <ellipse cx="248" cy="298" rx="54" ry="14" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="2"/>
  <circle cx="220" cy="298" r="6" fill="#FB923C" opacity="0.85"/>
  <circle cx="255" cy="294" r="4" fill="#F59E0B" opacity="0.75"/>
  <ellipse cx="385" cy="328" rx="56" ry="22" transform="rotate(-14 385 328)" fill="#64748B" stroke="#475569" stroke-width="2.5"/>
  <rect x="425" y="278" width="90" height="11" rx="5" transform="rotate(-28 425 278)" fill="#64748B"/>
  <rect x="52" y="218" width="38" height="44" rx="4" fill="#FB923C"/>
  <path d="M90 228 H100 A8 10 0 0 1 100 250 H90" fill="none" stroke="#FB923C" stroke-width="5"/>
  <rect x="530" y="212" width="36" height="48" rx="4" fill="#FFFFFF" stroke="#CBD5E1"/>
  <rect x="576" y="225" width="32" height="35" rx="4" fill="#60A5FA"/>
  <rect x="498" y="348" width="44" height="22" rx="4" fill="#FDE047" transform="rotate(12 498 348)"/>
</svg>`)
        : encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
  <rect width="640" height="420" fill="#F8FAFC"/>
  <g stroke="#E2E8F0" stroke-width="1.5">
    <path d="M0 70 H640 M0 140 H640 M0 210 H640 M106 0 V255 M212 0 V255 M318 0 V255 M424 0 V255 M530 0 V255"/>
  </g>
  <rect y="255" width="640" height="165" fill="#F1EFE9"/>
  <rect x="130" y="275" width="360" height="110" rx="10" fill="#E2E8F0" stroke="#CBD5E1" stroke-width="2.5"/>
  <circle cx="310" cy="332" r="13" fill="#94A3B8" stroke="#64748B" stroke-width="2"/>
  <path d="M310 275 V195 C310 175 340 175 340 198" fill="none" stroke="#CBD5E1" stroke-width="10" stroke-linecap="round"/>
  <rect x="515" y="232" width="102" height="32" rx="6" fill="#64748B"/>
  <line x1="532" y1="208" x2="532" y2="254" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
  <line x1="546" y1="208" x2="546" y2="254" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
  <line x1="560" y1="208" x2="560" y2="254" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
  <rect x="580" y="218" width="24" height="34" rx="4" fill="#60A5FA"/>
  <rect x="65" y="212" width="28" height="44" rx="6" fill="#4ADE80"/>
  <rect x="74" y="200" width="10" height="12" fill="#E2E8F0"/>
</svg>`);

    case 'desk':
      return phase === 'before'
        ? encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
  <rect width="640" height="420" fill="#F8FAFC"/>
  <rect x="40" y="260" width="560" height="28" rx="4" fill="#D4A373"/>
  <rect x="70" y="288" width="22" height="132" fill="#94A3B8"/>
  <rect x="548" y="288" width="22" height="132" fill="#94A3B8"/>
  <rect x="210" y="95" width="220" height="132" rx="8" fill="#334155" stroke="#64748B" stroke-width="4"/>
  <rect x="222" y="107" width="196" height="108" fill="#475569"/>
  <rect x="304" y="227" width="32" height="33" fill="#94A3B8"/>
  <rect x="228" y="198" width="28" height="24" fill="#FEF08A" transform="rotate(-8 228 198)"/>
  <rect x="380" y="185" width="28" height="24" fill="#FDA4AF" transform="rotate(10 380 185)"/>
  <path d="M120 260 C150 220 180 285 230 245 C265 218 290 275 340 250 C395 225 430 285 480 245" fill="none" stroke="#F87171" stroke-width="4"/>
  <path d="M140 260 C175 238 205 270 250 255 C310 235 345 275 410 255" fill="none" stroke="#475569" stroke-width="3"/>
  <rect x="72" y="218" width="34" height="42" rx="4" fill="#FB923C"/>
  <rect x="118" y="226" width="26" height="34" rx="4" fill="#60A5FA"/>
  <rect x="462" y="228" width="88" height="12" rx="2" fill="#FFFFFF" stroke="#E2E8F0" transform="rotate(-7 462 228)"/>
  <rect x="470" y="238" width="84" height="12" rx="2" fill="#F1F5F9" stroke="#E2E8F0" transform="rotate(5 470 238)"/>
  <rect x="488" y="205" width="30" height="55" rx="6" fill="#4ADE80"/>
</svg>`)
        : encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
  <rect width="640" height="420" fill="#F8FAFC"/>
  <rect x="40" y="260" width="560" height="28" rx="4" fill="#DDB892"/>
  <rect x="70" y="288" width="22" height="132" fill="#94A3B8"/>
  <rect x="548" y="288" width="22" height="132" fill="#94A3B8"/>
  <rect x="210" y="95" width="220" height="132" rx="8" fill="#334155" stroke="#94A3B8" stroke-width="4"/>
  <rect x="222" y="107" width="196" height="108" fill="#60A5FA"/>
  <rect x="304" y="227" width="32" height="33" fill="#94A3B8"/>
  <rect x="195" y="248" width="250" height="12" rx="3" fill="#E2E8F0"/>
  <rect x="235" y="244" width="130" height="8" rx="2" fill="#FFFFFF"/>
  <ellipse cx="395" cy="247" rx="14" ry="6" fill="#FFFFFF"/>
  <rect x="495" y="222" width="32" height="38" rx="5" fill="#FFFFFF" stroke="#E2E8F0"/>
  <circle cx="511" cy="206" r="18" fill="#4ADE80"/>
  <circle cx="498" cy="212" r="12" fill="#86EFAC"/>
  <circle cx="524" cy="212" r="12" fill="#22C55E"/>
  <rect x="85" y="246" width="76" height="14" rx="3" fill="#94A3B8"/>
</svg>`);

    case 'laundry':
      return phase === 'before'
        ? encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
  <rect width="640" height="420" fill="#F8FAFC"/>
  <rect y="330" width="640" height="90" fill="#E9E7E0"/>
  <rect x="120" y="220" width="400" height="120" rx="10" fill="#CBD5E1"/>
  <path d="M110 250 C140 160 220 140 270 190 C320 130 410 140 440 205 C490 175 540 215 530 265 Z" fill="#A78BFA"/>
  <path d="M160 260 C190 185 260 195 295 235 C345 180 420 205 460 265 Z" fill="#60A5FA"/>
  <path d="M210 275 C240 215 320 220 365 265 C405 225 465 245 480 285 Z" fill="#FB923C"/>
  <ellipse cx="95" cy="368" rx="22" ry="9" fill="#FFFFFF" transform="rotate(-20 95 368)"/>
  <ellipse cx="535" cy="365" rx="22" ry="9" fill="#F472B6" transform="rotate(15 535 365)"/>
</svg>`)
        : encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
  <rect width="640" height="420" fill="#F8FAFC"/>
  <rect y="330" width="640" height="90" fill="#E9E7E0"/>
  <rect x="120" y="220" width="400" height="120" rx="10" fill="#CBD5E1"/>
  <rect x="132" y="200" width="95" height="35" rx="8" fill="#FFFFFF"/>
  <rect x="330" y="196" width="76" height="18" rx="3" fill="#60A5FA"/>
  <rect x="332" y="176" width="72" height="18" rx="3" fill="#A78BFA"/>
  <rect x="334" y="156" width="68" height="18" rx="3" fill="#FB923C"/>
  <rect x="424" y="196" width="72" height="18" rx="3" fill="#4ADE80"/>
  <rect x="426" y="176" width="68" height="18" rx="3" fill="#FFFFFF"/>
</svg>`);

    case 'trash':
      return phase === 'before'
        ? encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
  <rect width="640" height="420" fill="#F8FAFC"/>
  <rect y="325" width="640" height="95" fill="#EAE8E1"/>
  <path d="M235 190 L405 190 L385 350 L255 350 Z" fill="#94A3B8" stroke="#64748B" stroke-width="3"/>
  <circle cx="285" cy="170" r="34" fill="#FFFFFF" stroke="#CBD5E1"/>
  <circle cx="338" cy="160" r="38" fill="#F1F5F9" stroke="#CBD5E1"/>
  <rect x="300" y="110" width="46" height="58" rx="6" fill="#D97706" transform="rotate(16 300 110)"/>
  <circle cx="252" cy="184" r="24" fill="#FDA4AF"/>
  <rect x="420" y="318" width="68" height="32" rx="4" fill="#FEF08A" transform="rotate(8 420 318)"/>
  <rect x="145" y="325" width="44" height="24" rx="4" fill="#93C5FD" transform="rotate(-12 145 325)"/>
</svg>`)
        : encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
  <rect width="640" height="420" fill="#F8FAFC"/>
  <rect y="325" width="640" height="95" fill="#EAE8E1"/>
  <path d="M235 190 L405 190 L385 350 L255 350 Z" fill="#94A3B8" stroke="#64748B" stroke-width="3"/>
  <path d="M228 190 L412 190 L405 215 L235 215 Z" fill="#FFFFFF"/>
  <path d="M225 182 H415" stroke="#4ADE80" stroke-width="8" stroke-linecap="round"/>
</svg>`);

    case 'bathroom':
      return phase === 'before'
        ? encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
  <rect width="640" height="420" fill="#F8FAFC"/>
  <rect x="170" y="55" width="300" height="175" rx="8" fill="#E2E8F0" stroke="#CBD5E1" stroke-width="4"/>
  <path d="M230 110 Q280 90 310 130 T390 120" fill="none" stroke="#FFFFFF" stroke-width="8" opacity="0.8" stroke-linecap="round"/>
  <circle cx="255" cy="175" r="14" fill="#FFFFFF" opacity="0.65"/>
  <rect x="60" y="265" width="520" height="155" fill="#E5E7EB"/>
  <ellipse cx="320" cy="272" rx="115" ry="26" fill="#FFFFFF"/>
  <rect x="115" y="218" width="28" height="47" rx="4" fill="#F472B6"/>
  <rect x="155" y="232" width="44" height="33" rx="4" fill="#FDE047" transform="rotate(-14 155 232)"/>
  <rect x="468" y="220" width="34" height="45" rx="4" fill="#60A5FA"/>
  <path d="M495 262 Q525 235 555 265" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round"/>
</svg>`)
        : encodeSvg(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420">
  <rect width="640" height="420" fill="#F8FAFC"/>
  <rect x="170" y="55" width="300" height="175" rx="8" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="4"/>
  <line x1="205" y1="85" x2="255" y2="185" stroke="#FFFFFF" stroke-width="6" opacity="0.9" stroke-linecap="round"/>
  <line x1="230" y1="85" x2="265" y2="155" stroke="#FFFFFF" stroke-width="4" opacity="0.7" stroke-linecap="round"/>
  <rect x="60" y="265" width="520" height="155" fill="#E5E7EB"/>
  <ellipse cx="320" cy="272" rx="115" ry="26" fill="#FFFFFF"/>
  <rect x="125" y="222" width="28" height="43" rx="6" fill="#38BDF8"/>
  <rect x="490" y="236" width="58" height="28" rx="6" fill="#FFFFFF"/>
</svg>`);
  }
}
