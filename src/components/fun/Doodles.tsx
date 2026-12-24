// src/components/fun/Doodles.tsx
// Ink drawings on the fun page. fun.css moves their parts.

export const Cake = () => (
  <svg className="doodle cake" viewBox="0 0 300 240" aria-hidden="true">
    <g className="bubbles">
      <circle cx="52" cy="160" r="10" /><circle cx="250" cy="150" r="13" /><circle cx="236" cy="188" r="7" />
      <circle cx="68" cy="112" r="6" /><circle cx="262" cy="104" r="7" /><circle cx="40" cy="196" r="6" />
    </g>
    <path className="white" d="M151 206L150 226M116 231Q150 222 186 231" />
    <path className="white" d="M60 197Q150 184 240 196Q236 212 151 213Q64 212 60 197Z" />
    <g className="rise">
      <path className="yellow" d="M82 194Q79 150 84 126Q150 116 216 126Q222 160 218 194Q150 205 82 194Z" />
      <path className="white" d="M80 134Q78 106 96 101Q150 90 206 101Q223 106 220 134Q217 152 206 150Q196 148 194 138Q188 129 182 140Q181 161 169 160Q157 158 158 142Q150 131 142 142Q140 153 130 152Q120 150 120 138Q112 129 106 142Q103 157 92 153Q82 149 80 134Z" />
      <path className="hot" d="M150 100Q126 86 133 64Q150 55 168 64Q174 86 150 100Z" />
      <path className="mint" d="M131 65Q139 52 149 61Q158 49 170 64Q160 74 150 67Q141 75 131 65Z" />
      <path className="thin" d="M143 78v4M157 78v4M150 87v4" />
      <g className="face"><circle cx="131" cy="170" r="4" /><circle cx="169" cy="170" r="4" /><path d="M141 178Q150 188 159 178" /></g>
    </g>
  </svg>
)

export const Cloche = () => (
  <svg className="doodle cloche" viewBox="0 0 300 240" aria-hidden="true">
    <path className="none" d="M26 206V120M12 78V104Q13 120 26 120Q39 120 40 104V78M26 78V118" />
    <path className="white" d="M274 206V78Q292 96 289 142Q282 148 274 145" />
    <path className="white" d="M54 201Q150 187 246 200Q240 222 150 223Q60 222 54 201Z" />
    <g className="globe">
      <path className="blue" d="M150 98Q203 100 202 150Q200 199 150 200Q99 199 98 149Q100 99 150 98Z" />
      <path className="mint" d="M108 126Q120 108 142 106Q154 112 142 122Q148 134 134 136Q128 150 114 146Q104 138 108 126Z" />
      <path className="mint" d="M168 122Q184 116 195 130Q201 146 192 160Q178 164 176 150Q162 146 163 134Z" />
      <path className="mint" d="M126 168Q142 158 156 170Q160 186 146 195Q130 192 126 168Z" />
    </g>
    <g className="lid">
      <path className="white" d="M70 198Q68 88 150 86Q232 88 230 197Q150 208 70 198Z" />
      <circle className="white" cx="150" cy="76" r="10" />
      <path className="none" d="M90 168Q92 128 118 112" />
    </g>
    <path className="none steam" d="M112 62Q104 50 112 40Q120 30 112 18M188 62Q180 50 188 40Q196 30 188 18" />
  </svg>
)

export const Easel = () => (
  <svg className="doodle easel" viewBox="0 0 300 240" aria-hidden="true">
    <path className="leg" d="M112 160L90 220Q80 219 74 226H92" />
    <path className="leg" d="M188 160L212 220Q220 218 228 226H210" />
    <path className="none" d="M150 30V50M140 30H160" />
    <path className="white" d="M62 50Q150 42 236 48Q241 110 238 170Q150 176 64 172Q58 110 62 50Z" />
    <g className="strokes">
      <path pathLength={100} stroke="var(--blue)" d="M84 146C98 74 134 72 134 108S164 150 214 74" />
      <path pathLength={100} stroke="var(--yellow)" d="M84 78C124 60 164 92 216 146" />
      <path pathLength={100} stroke="var(--coral)" d="M90 112C126 150 176 160 214 108" />
      <path pathLength={100} stroke="var(--mint)" d="M112 72C96 120 134 152 176 70" />
    </g>
    <path className="white" d="M52 173Q150 184 248 171L249 183Q150 195 53 185Z" />
    <g className="brush">
      <path className="yellow" d="M284 22Q292 28 288 36L244 88L234 80Z" />
      <path className="white" d="M234 80L244 88L236 98L225 89Z" />
      <path className="hot" d="M225 89L236 98Q228 114 208 114Q218 104 225 89Z" />
    </g>
  </svg>
)
