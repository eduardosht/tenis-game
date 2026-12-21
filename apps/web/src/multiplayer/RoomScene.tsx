import { useState } from "react";
import { useParallax } from "../useParallax";
import "./RoomScene.css";

const CREATE = "/images/rebrand/room-create-background.jpg";
const JOIN = "/images/rebrand/room-join-background.jpg";

// Silhouettes follow the 1672 × 941 illustrations. The cutouts in the
// rackets reveal the moving court through a separate layer of strings.
function Bean({ id, src, outline, head }: { id: string; src: string; outline: string; head: string }) {
  return (
    <g className={id}>
      <clipPath id={id}><path clipRule="evenodd" d={outline + head} /></clipPath>
      <path d={head} fill="url(#room-strings)" />
      <image href={src} width="1672" height="941" clipPath={`url(#${id})`} />
    </g>
  );
}

function Rally() {
  return (
    <>
      <g className="room-players">
        <mask id="room-clay">
          <path filter="blur(7px)" fill="white" d="M476 663 L533 630 L554 639 L552 739 L638 748 L705 748
            L777 765 L940 751 L1269 772 L1277 827 L899 834 L601 828 L505 788 Z" />
        </mask>
        <image href={CREATE} width="1672" height="941" mask="url(#room-clay)" />
        <Bean id="room-runner" src={CREATE}
          outline={`M713 433 C738 357 852 326 914 394 Q938 389 944 433 Q945 444 935 445
            Q946 517 905 591 Q921 578 938 585 Q949 562 949 528
            C954 447 1044 381 1087 428 C1129 478 1061 580 998 584
            Q977 587 959 604 Q973 622 957 634 Q960 651 946 655 Q936 673 912 663
            Q904 687 882 666 L881 661 L866 652 L861 659 Q882 671 885 703
            Q905 706 899 729 Q914 733 925 743 Q962 742 965 775 Q972 779 966 798
            Q905 827 797 811 Q789 807 797 783 Q800 736 812 735 L821 735 L820 706
            Q746 725 698 686 Q679 690 665 705 Q690 707 685 750
            Q621 785 553 751 Q550 733 583 689 Q590 683 602 687 Q609 665 625 668
            Q642 647 669 638 Q665 598 695 553 L672 558 Q669 573 654 574
            Q647 604 628 595 Q605 614 591 578 Q583 551 622 526
            Q627 510 644 510 L653 515 Q677 501 707 506 L708 486 Q690 488 696 448 Q696 437 713 433 Z
            M957 586 L963 565 L978 574 Z`}
          head="M968 542 C958 491 1031 404 1071 433 C1113 472 1029 580 981 565 Q967 560 968 542 Z" />
      </g>
      <g className="room-ball">
        <g className="room-shot">
          <linearGradient id="room-streak">
            <stop stopColor="#eeff5b" stopOpacity="0" />
            <stop offset="1" stopColor="#ffff85" />
          </linearGradient>
          <path d="M1076 450 Q1140 397 1215 385 Q1140 403 1076 450 M1089 477 Q1155 433 1215 448 Q1155 427 1089 477
            M1080 469 Q1147 410 1216 403 L1205 431 Q1144 431 1080 469" fill="url(#room-streak)" />
          <clipPath id="room-air"><circle cx="1213" cy="417" r="33" /></clipPath>
          <image className="room-spin" href={CREATE} width="1672" height="941" clipPath="url(#room-air)" />
        </g>
      </g>
    </>
  );
}

function Greeting() {
  return (
    <>
      <g className="room-players">
        <g fill="#501911" opacity=".57" filter="blur(3px)">
          <path d="M710 714 Q833 681 1053 710 Q1137 742 1041 747 Q889 747 710 714
            M1280 735 Q1433 694 1647 733 L1723 766 Q1388 746 1280 735" />
        </g>
        <Bean id="room-blue" src={JOIN}
          outline={`M741 386 C759 301 853 270 920 325 Q951 319 960 366 L956 377
            Q974 425 967 470 L973 464 Q974 454 992 449 Q1001 426 1024 430
            Q1029 412 1024 386 C1009 301 1106 198 1140 277 L1141 332
            Q1120 402 1069 414 Q1053 420 1044 441 Q1064 448 1050 468
            Q1053 491 1025 499 Q1017 515 995 510 Q980 519 962 522
            Q955 581 909 613 L911 627 Q932 629 924 646 Q941 647 953 662
            Q986 660 984 703 Q961 729 836 709 Q830 699 836 688 Q836 646 853 640
            L853 628 L815 624 L805 639 Q812 646 804 654 L816 674 Q832 682 827 717
            Q817 734 740 721 Q721 704 707 667 Q706 648 729 624 Q737 605 757 606
            L765 594 Q744 572 745 537 L720 544 L676 562 Q661 566 659 553
            Q637 557 639 535 Q623 527 638 512 L666 498 L668 493 Q643 480 658 465
            Q665 460 684 473 L700 480 Q718 463 737 478 L747 475 L744 441
            Q729 443 726 407 Q725 394 741 386 Z M1030 428 L1032 403 L1046 409 Z`}
          head="M1038 377 C1033 318 1090 238 1121 270 C1148 306 1084 417 1048 398 Q1040 393 1038 377 Z" />
        <Bean id="room-red" src={JOIN}
          outline={`M1138 305 C1142 229 1220 245 1244 327 Q1254 364 1242 387 L1237 421
            Q1257 414 1270 441 Q1287 441 1291 466 L1296 468 Q1302 416 1325 384
            Q1318 372 1329 359 Q1347 328 1375 332 C1430 300 1524 339 1526 414
            Q1540 433 1524 463 Q1519 474 1511 473 L1507 489 L1518 486 Q1526 461 1550 469
            L1569 449 Q1581 432 1592 444 Q1600 450 1588 468 Q1591 474 1619 470
            Q1634 468 1632 487 Q1642 496 1625 511 Q1626 526 1609 525 L1565 528
            Q1548 545 1532 536 L1492 547 Q1487 591 1460 619 Q1497 632 1482 669
            Q1470 734 1395 717 Q1382 699 1398 675 L1394 655 L1376 644 L1371 653
            Q1376 664 1350 718 Q1342 744 1298 724 Q1230 669 1243 636
            Q1262 591 1309 612 L1311 609 Q1278 570 1286 518 L1259 501
            Q1243 504 1236 489 L1235 483 Q1207 479 1211 454 Q1198 440 1219 430
            Q1205 409 1183 400 Q1131 368 1138 305 Z M1214 404 L1230 400 L1230 420 Z`}
          head="M1158 317 C1149 241 1212 265 1231 332 C1256 421 1170 414 1158 317 Z" />
        <path className="room-spark" d="M1152 225l-14-24m41 19 6-36m20 47 18-17" fill="none" stroke="#daff66" strokeWidth="15" strokeLinecap="round" />
      </g>
      <g className="room-ball">
        <g className="room-roll">
          <ellipse cx="1104" cy="740" rx="53" ry="8" fill="#57190a" opacity=".68" filter="blur(2px)" />
          <clipPath id="room-ground"><circle cx="1088" cy="701" r="38.6" /></clipPath>
          <image href={JOIN} width="1672" height="941" clipPath="url(#room-ground)" />
        </g>
      </g>
    </>
  );
}

export function RoomScene({ joining, paused }: { joining: boolean; paused: boolean }) {
  const scene = useParallax(paused);
  const [artLoaded, setArtLoaded] = useState(false);
  const [courtLoaded, setCourtLoaded] = useState(false);
  return (
    <div ref={scene} aria-hidden="true" className={joining ? "lobby-arena is-joining" : "lobby-arena"}
      data-layered={courtLoaded && artLoaded}>
      <img className="lobby-background" src={joining ? JOIN : CREATE} alt="" onLoad={() => setArtLoaded(true)} />
      <div className="room-stage">
        <img className="room-court" alt="" onLoad={() => setCourtLoaded(true)}
          src={joining ? "/images/rebrand/menu-court.jpg" : "/images/rebrand/room-create-court.jpg"} />
        <svg className="room-art" viewBox="0 0 1672 941">
          <pattern id="room-strings" width="11" height="12" patternUnits="userSpaceOnUse"
            patternTransform={joining ? "rotate(32) skewX(-15)" : "rotate(-32) skewX(18)"}>
            <path d="M0 12V0H11" fill="none" stroke="#fff9d8" strokeWidth="4" />
          </pattern>
          {joining ? <Greeting /> : <Rally />}
        </svg>
      </div>
    </div>
  );
}
