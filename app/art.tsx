export function Face({ n = 0 }: { n?: number }) {
  const bg = [
    "#ffdfd6",
    "#cee7ff",
    "#fce4a5",
    "#d9d2ff",
    "#b9efe3",
    "#ffd6ed",
    "#d5e9d5",
    "#efe4ce",
    "#f6dfd1",
  ][n];
  const hair = [
      "#63392e",
      "#303449",
      "#7f4933",
      "#3c3341",
      "#3d3047",
      "#a1512c",
      "#e4e5e6",
      "#bec2cd",
      "#9c6b4c",
    ][n],
    long = [0, 2, 5, 6].includes(n);
  return (
    <svg viewBox="0 0 80 80" className="face" aria-hidden="true">
      <circle cx="40" cy="40" r="40" fill={bg} />
      {(n === 0 || n === 6) && <circle cx="47" cy="17" r="13" fill={hair} />}
      {n === 2 && (
        <g fill={hair}>
          <circle cx="17" cy="38" r="11" />
          <circle cx="63" cy="38" r="11" />
        </g>
      )}
      <path
        fill={hair}
        d={
          long
            ? "M14 57C21 43 8 13 39 12Q64 11 64 39L68 62Q42 75 14 57"
            : "M18 42Q11 8 37 12L59 9 57 15Q67 22 61 43Z"
        }
      />
      <path
        d="M11 82C13 53 65 51 69 82"
        fill={
          [
            "#e56965",
            "#4874d7",
            "#008d91",
            "#7956dd",
            "#028d81",
            "#ed7551",
            "#468b82",
            "#92633a",
            "#f5a444",
          ][n]
        }
      />
      <path d="M34 53v8q6 9 12 0v-8" fill="#f1ae87" />
      <g fill="#ffcca5">
        <circle cx="20" cy="41" r="5" />
        <circle cx="60" cy="41" r="5" />
        <rect x="20" y="17" width="40" height="43" rx="19" />
      </g>
      <path
        fill={hair}
        d={
          long
            ? "M18 37Q16 12 40 14Q61 14 62 35Q48 33 43 23Q37 34 18 37"
            : "M18 34Q14 12 40 13L58 12 57 19Q65 21 61 36L54 26Q39 32 27 28L20 36Z"
        }
      />
      {n === 1 && (
        <path
          d="M20 41Q24 52 34 49Q40 46 46 49Q55 51 60 41C60 69 20 69 20 41"
          fill={hair}
        />
      )}
      <g fill="#342633">
        <ellipse cx="32" cy="40" rx="2.1" ry="2.9" />
        <ellipse cx="48" cy="40" rx="2.1" ry="2.9" />
      </g>
      <path
        d="M36 49Q40 53 44 49"
        stroke={n === 1 ? "#fff" : "#923f3b"}
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M25 45h3m24 0h3"
        stroke="#ff9b88"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {[4, 6, 7].includes(n) && (
        <g stroke="#374266" strokeWidth="2" fill="none">
          <circle cx="31" cy="40" r="7" />
          <circle cx="49" cy="40" r="7" />
          <path d="M38 39h4" />
        </g>
      )}
      {n === 7 && (
        <path
          d="M40 47Q34 44 30 51Q36 52 40 49Q44 52 50 51Q46 44 40 47"
          fill="#fff"
        />
      )}
      {n === 8 && (
        <g>
          <circle cx="40" cy="51" r="7" fill="#fff" />
          <circle cx="40" cy="52" r="5" fill="#71bcea" />
          <circle cx="40" cy="53" r="2" fill="#fff" />
        </g>
      )}
    </svg>
  );
}

export function Art() {
  return (
    <svg className="art" viewBox="0 0 235 182" aria-hidden="true">
      <defs>
        <linearGradient id="glass">
          <stop stopColor="#bed5ff" />
          <stop offset=".2" stopColor="white" />
          <stop offset=".65" stopColor="#f8fbff" />
          <stop offset="1" stopColor="#b8d2fa" />
        </linearGradient>
        <linearGradient id="lid" x2="0" y2="1">
          <stop stopColor="#7ea3ff" />
          <stop offset="1" stopColor="#446ee7" />
        </linearGradient>
        <linearGradient id="coral" x2=".15" y2="1">
          <stop stopColor="#ffaaa0" />
          <stop offset="1" stopColor="#ff776b" />
        </linearGradient>
      </defs>
      <ellipse cx="115" cy="160" rx="88" ry="10" fill="#b6cdf6" opacity=".7" />
      <g stroke="#5da9ab" strokeWidth="2" strokeLinejoin="round">
        <path
          d="M148 146Q215 141 211 114Q190 111 172 137Q208 96 190 79Q163 92 165 129Q162 101 149 102Z"
          fill="#87d8c4"
        />
        <path d="M172 131L188 93M174 138L201 122" />
      </g>
      <path
        fill="#fff"
        d="M21 62q12-2 14-16 2 14 14 16-12 2-14 16-2-14-14-16M184 51q9-2 11-11 2 9 11 11-9 2-11 11-2-9-11-11"
      />
      <path
        d="M48 28h12m-6-6v12m105 1h11m-5.5-5.5v11"
        stroke="#ffb948"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <g transform="rotate(9 110 83)" stroke="#324e91" strokeWidth="2.6">
        <path
          fill="url(#glass)"
          d="M85 43H139V58Q157 63 157 80V135Q157 152 139 152H85Q67 152 67 135V80Q67 63 85 58Z"
        />
        <rect x="78" y="22" width="68" height="28" rx="8" fill="url(#lid)" />
        <path
          d="M88 30v12m8-12v12m8-12v12m8-12v12m8-12v12m8-12v12m8-12v12"
          stroke="#365dba"
          strokeLinecap="round"
        />
        <path fill="#849ffb" d="M67 80H157V133H67Z" />
        <path
          fill="#fff"
          stroke="none"
          d="M105 87h14v12h12v14h-12v12h-14v-12H93V99h12z"
        />
      </g>
      <g transform="rotate(-35 66 133)" stroke="#324e91" strokeWidth="2.6">
        <rect
          x="22"
          y="111"
          width="84"
          height="42"
          rx="21"
          fill="url(#glass)"
        />
        <path d="M64 111H43a21 21 0 0 0 0 42H64Z" fill="url(#coral)" />
        <path
          d="M34 124Q38 118 47 118"
          stroke="#ffdbd3"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
      </g>
      <g stroke="#324e91" strokeWidth="2.6">
        <circle cx="160" cy="132" r="29" fill="#ffcb66" />
        <circle cx="160" cy="132" r="23" fill="#fffaf2" />
        <path
          strokeWidth="3.6"
          strokeLinecap="round"
          d="M160 117v15l11 6"
          fill="none"
        />
      </g>
      <g fill="#91b3fb">
        <circle cx="16" cy="104" r="4" />
        <circle cx="172" cy="69" r="4" />
        <circle cx="216" cy="72" r="3" />
      </g>
    </svg>
  );
}
