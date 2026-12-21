import { useState, type RefObject } from "react";
import { useParallax } from "./useParallax";
import "./MenuScene.css";

const ART = "/images/rebrand/menu-main-background.jpg";

// Paths are in the original key art's 1672 × 941 coordinate system. Keep
// the strings transparent so the stands can move behind the racket.
function Player() {
  return (
    <svg viewBox="775 190 620 485" className="menu-player">
      <defs>
        <clipPath id="menu-player-shape">
          <path clipRule="evenodd" d={`
            M898 275 C922 202 1023 170 1088 232
            Q1117 232 1126 269 Q1129 282 1120 287
            Q1136 348 1120 388 L1127 386 Q1149 365 1175 377
            Q1193 353 1207 310 C1221 269 1281 201 1338 202
            C1395 201 1398 273 1353 329 Q1301 399 1235 392
            Q1205 391 1193 403 Q1200 418 1185 435 Q1171 459 1146 454
            Q1124 470 1112 457 L1094 467 Q1080 501 1054 528
            Q1064 535 1064 546 Q1113 534 1123 575
            C1139 612 1086 636 1046 655 C1026 667 974 676 969 654
            Q964 640 969 590 Q970 584 981 578 L984 562
            Q929 567 900 533 Q881 539 871 535
            Q847 555 842 573 C827 600 780 588 785 550
            Q785 524 812 498 Q844 448 875 473
            Q873 440 888 395 Q871 393 863 397 Q861 406 844 409
            Q824 428 805 425 Q781 419 787 390 Q792 366 825 360
            Q831 347 846 350 L849 353 Q870 348 891 349 L892 332
            Q874 333 880 302 Q883 284 898 275 Z
            M1182 385 L1203 351 L1208 373 Z
            M1216 348 C1213 295 1287 217 1336 217
            C1383 217 1357 290 1321 325 C1280 366 1227 391 1216 348 Z
          `} />
        </clipPath>
        <pattern id="menu-strings" width="15" height="12" patternUnits="userSpaceOnUse"
          patternTransform="matrix(1 -.59 .04 1 0 0)">
          <path d="M0 12V0H15" stroke="#fff6d6" strokeWidth="3.6" fill="none" />
        </pattern>
      </defs>
      <path d="M1215 348 C1212 294 1286 216 1336 216 C1385 216 1358 291 1322 326 C1280 367 1226 392 1215 348Z"
        fill="url(#menu-strings)" />
      <image href={ART} width="1672" height="941" clipPath="url(#menu-player-shape)" />
    </svg>
  );
}

function Ball() {
  return (
    <svg className="menu-ball" viewBox="1190 84 504 356">
      <defs>
        <linearGradient id="menu-slipstream">
          <stop stopColor="#fffac2" stopOpacity="0" />
          <stop offset="1" stopColor="#f4ff78" stopOpacity=".95" />
        </linearGradient>
        <radialGradient id="menu-felt">
          <stop offset="88%" stopColor="white" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="menu-ball-mask">
          <circle cx="1531" cy="265" r="121" fill="url(#menu-felt)" />
        </mask>
      </defs>
      <g fill="none" stroke="url(#menu-slipstream)" strokeLinecap="round">
        <path d="M1200 284 Q1354 133 1531 164 M1280 421 Q1378 346 1514 355" strokeWidth="5" />
        <path d="M1251 268 Q1356 173 1531 169 M1260 407 Q1387 330 1501 348" strokeWidth="12" opacity=".53" />
        <path d="M1208 244 Q1360 113 1512 158 M1321 413 Q1408 360 1510 362" strokeWidth="2" />
      </g>
      <image className="menu-spin" href={ART} width="1672" height="941" mask="url(#menu-ball-mask)" />
    </svg>
  );
}

function Ground() {
  return (
    <svg viewBox="600 520 1000 280" className="menu-ground">
      <defs>
        <radialGradient id="menu-clay">
          <stop offset="46%" stopColor="white" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="menu-dust-mask">
          <ellipse cx="751" cy="645" rx="141" ry="76" fill="url(#menu-clay)" />
        </mask>
        <pattern id="menu-string-shadow" width="16" height="6" patternUnits="userSpaceOnUse"
          patternTransform="matrix(1 .05 -.92 1 0 0)">
          <path d="M0 6V0H16" stroke="#481b14" strokeWidth="3" fill="none" />
        </pattern>
      </defs>
      <image href={ART} width="1672" height="941" mask="url(#menu-dust-mask)" />
      <g opacity=".64" filter="blur(2px)">
        <path fill="#481b14" d="M790 670 Q784 659 821 665 L918 683 Q954 698 1048 707
          C935 679 1212 691 1280 717 L1347 724 L1321 737 L1254 733
          Q1170 751 1047 729 Q954 731 879 692 Z" />
        <ellipse cx="1435" cy="749" rx="130" ry="22" transform="rotate(6 1435 749)"
          fill="url(#menu-string-shadow)" stroke="#481b14" strokeWidth="9" />
      </g>
      <g fill="#bb4d1c" className="menu-grit">
        <circle cx="763" cy="625" r="4" />
        <circle cx="798" cy="608" r="2.5" />
        <circle cx="716" cy="610" r="2" />
        <circle cx="747" cy="640" r="3" />
      </g>
      <g fill="#ffcc85" className="menu-grit menu-grit-light">
        <circle cx="740" cy="619" r="3" />
        <circle cx="783" cy="631" r="2" />
        <circle cx="767" cy="607" r="2" />
        <circle cx="697" cy="603" r="2.5" />
      </g>
    </svg>
  );
}

export function MenuScene({ menuArt, paused }: {
  menuArt: RefObject<HTMLImageElement | null>;
  paused: boolean;
}) {
  const scene = useParallax(paused);
  const [plateLoaded, setPlateLoaded] = useState(false);
  const [artLoaded, setArtLoaded] = useState(false);

  return (
    <div className="home-arena" aria-hidden="true" ref={scene} data-layered={plateLoaded && artLoaded}>
      <img ref={menuArt} src={ART} alt="" fetchPriority="high" onLoad={() => setArtLoaded(true)} />
      <img className="menu-court" src="/images/rebrand/menu-court.jpg" alt="" onLoad={() => setPlateLoaded(true)} />
      <div className="menu-scene">
        <div className="menu-floor"><Ground /></div>
        <div className="menu-runner"><Player /></div>
        <div className="menu-flight"><Ball /></div>
      </div>
    </div>
  );
}
