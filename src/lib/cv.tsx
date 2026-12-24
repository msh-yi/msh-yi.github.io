// src/lib/cv.tsx
// The CV: shown on the About page and, as Markdown, in agent mode and at /cv.md.
import { isValidElement, ReactElement, ReactNode } from 'react'
import { getAllPosts } from './posts'

export interface Row { when?: string; title: ReactNode; lines?: ReactNode[] }

const Out = ({ to, children }: { to: string; children: ReactNode }) => <a href={to} target="_blank" rel="noopener noreferrer">{children}</a>

const MERCK = 'https://www.merck.com/'
const HARVARD = 'https://chemistry.harvard.edu/'
const YALE = 'https://chem.yale.edu/'

const TRAINING: Row[] = [
  { when: 'Aug 2026–present', title: <Out to="https://chemistry.mit.edu/">Massachusetts Institute of Technology</Out>, lines: [
    'Postdoctoral Researcher, Department of Chemistry', <>With <Out to="https://www.interphases.org/">Yogesh Surendranath</Out></>,
    'Electric-Field-Promoted Asymmetric Brønsted Acid Catalysis'] },
  { when: 'Aug 2021–May 2026', title: <Out to={HARVARD}>Harvard University</Out>, lines: [
    'Ph.D., Department of Chemistry and Chemical Biology', <>With <Out to="https://jacobsengroup.sites.fas.harvard.edu/">Eric N. Jacobsen</Out></>,
    'Thesis: Enzymatic Principles in Selective Small-Molecule Catalysis'] },
  { when: '2017–2021', title: <Out to={YALE}>Yale University</Out>, lines: [
    <>B.S./M.S. in Chemistry, summa cum laude, <Out to="https://www.pbk.org/">Phi Beta Kappa</Out></>, 'GPA 3.98/4.00'] },
]

const RESEARCH: Row[] = [
  { when: 'Feb–Jun 2025', title: <><Out to={MERCK}>Merck &amp; Co., Inc.</Out>, Boston</>, lines: [
    'Visiting Scientist, Process R&D Enabling Technologies',
    'High-throughput and automated experimentation for combinatorial screening'] },
  { when: 'Jan 2018–May 2021', title: <Out to={YALE}>Yale University</Out>, lines: [
    <>With <Out to="https://millerlab.yale.edu/">Scott J. Miller</Out></>, 'Peptide-catalyzed enantioselective reactions and associated mechanistic and computational studies'] },
  { when: 'May–Jul 2019', title: <Out to="https://www.uni-giessen.de/en">Justus-Liebig-Universität Giessen</Out>, lines: [
    <>With <Out to="https://www.uni-giessen.de/fbz/fb08/Inst/organische-chemie/agschreiner">Peter R. Schreiner</Out></>, 'Synthesis, computational studies, and matrix isolation of minimal mercaptocarbenes'] },
  { when: 'Jun 2015–Jul 2016', title: <Out to="https://chemistry.nus.edu.sg/">National University of Singapore</Out>, lines: [
    <>With <Out to="https://blog.nus.edu.sg/e0220151/">Yixin Lu</Out></>, 'Asymmetric phosphine catalysis of [3 + 2] and [3 + 3] cycloadditions'] },
]

const IN_PROGRESS: Row[] = [
  { when: 'In preparation', title: 'Mechanistic Generality Enables Multiple Selectivity Control in Hydrogen-Bond-Donor-Catalysis Towards α-Aminophosphonates', lines: [
    <><strong>Marcus H. Sak</strong>, John Rezk, Maximilian Frank, Eric N. Jacobsen</>] },
  { when: 'Submitted', title: <Out to="https://doi.org/10.26434/chemrxiv.15005989/v1">Chemical Shift Prediction Beyond the Electronic Structure Limit</Out>, lines: [
    <>K. Adams, C. C. Wagen, J. Wolford, <strong>M. H. Sak</strong>, J. Saurí, Z. Feng, A. S. Bhadauria, M. A. Bailey, J. S. Downs, S. Z. Li, A. I. Liu, T. Smidt, R. S. Paton, R. Y. Liu, C. W. Coley, E. E. Kwan</>] },
]

const TALKS: Row[] = [
  { when: 'Jun 2026', title: 'Enzymatic Principles in Selective Small-Molecule Catalysis', lines: [<><Out to="https://chem.ku.dk/">University of Copenhagen</Out> Special Seminar, Denmark</>] },
  { when: 'Dec 2025', title: 'Accelerating the Discovery of Cooperative Catalysis', lines: [<><Out to={MERCK}>Merck &amp; Co.</Out> Invited Lecture, Rahway, NJ</>] },
  { when: 'Jul 2025', title: 'Catalytic Principles in Phosphonium Dealkylation towards P-Stereogenic Compounds', lines: [<><Out to="https://www.organicdivision.org/grs/">ACS DOC Graduate Research Symposium</Out>, San Diego, CA</>] },
  { when: 'Jun 2025', title: 'Catalytic Principles in Phosphonium Dealkylation towards P-Stereogenic Compounds', lines: [<><Out to="https://www.jnj.com/innovativemedicine/">Johnson &amp; Johnson</Out> Graduate Research Symposium, San Diego, CA</>] },
  { when: 'Jan 2025', title: 'Accelerating the Discovery of Cooperative Catalysis', lines: [<><Out to="https://rowansci.com/">Rowan Scientific</Out> Lecture Series, Boston, MA</>] },
  { when: 'May 2023', title: 'Catalytic Enantioselective Arbuzov Reaction by Ion Pair Reorganization', lines: [<><Out to={HARVARD}>Harvard Chemistry &amp; Chemical Biology</Out> Symposium, Cambridge, MA</>] },
  { when: '2015', title: <Out to="https://doi.org/10.1109/ISSNIP.2015.7106930">Efficient data retrieval for large-scale smart city applications through applied Bayesian inference</Out>, lines: [
    'IEEE International Conference on Intelligent Sensors, Sensor Networks, and Information Processing, Singapore (Best Paper Nomination)'] },
]

const AWARDS: Row[] = [
  { when: '2024–2026', title: 'Industry-Sponsored Research Fellowship', lines: [<><Out to={MERCK}>Merck &amp; Co., Inc.</Out></>] },
  { when: '2023', title: 'Certificate of Distinction in Teaching', lines: [<><Out to={HARVARD}>Harvard University</Out></>] },
  { when: '2021', title: 'Exceptional Distinction in the Major', lines: [<><Out to={YALE}>Yale University</Out>, first award since 2015</>] },
  { when: '2021', title: 'Werner Bergmann Prize for Outstanding Senior in Chemistry', lines: [<><Out to={YALE}>Yale University</Out></>] },
  { when: '2019', title: <Out to="https://www.daad.de/rise/">DAAD Research Internship in Science and Engineering (RISE)</Out>, lines: [<><Out to="https://www.daad.de/en/">German Academic Exchange Service</Out></>] },
]

const TEACHING: Row[] = [
  { when: '2022–2023', title: <>Teaching Fellow, <Out to={HARVARD}>Harvard University</Out></>, lines: [
    'CHEM 105 (Advanced Organic Chemistry), CHEM 17 (Principles of Organic Chemistry), CHEM 20 (Organic Chemistry I)'] },
  { when: '2018–2021', title: <>Quantitative Reasoning/Science Peer Tutor, <Out to={YALE}>Yale University</Out></>, lines: [
    'General Chemistry I/II, Organic Chemistry I, Physical Chemistry I/II'] },
]

const MENTORING: Row[] = [
  { when: '2025–2026', title: 'L. Thompson', lines: ['Graduate student'] },
  { when: 'Jun–Oct 2025', title: 'Yichen Jiang', lines: [<>Visiting undergraduate, <Out to="https://english.pku.edu.cn/">Peking University</Out></>] },
  { when: 'May–Aug 2025', title: 'Maximilian Frank', lines: [<>Visiting Master’s student, <Out to="https://www.lmu.de/en/">LMU Munich</Out></>] },
  { when: '2022–2025', title: 'John Rezk', lines: ['Graduate student'] },
  { when: '2022–2025', title: 'Frank Lee', lines: ['Harvard College undergraduate'] },
]

const SERVICE: Row[] = [
  { when: '2024–present', title: <Out to="https://pubs.acs.org/journal/jacsat">Journal of the American Chemical Society</Out>, lines: ['Peer reviewer (10 manuscripts)'] },
  { when: '2024', title: <Out to="https://www.grc.org/stereochemistry-grs-conference/2024/">Stereochemistry Gordon Research Seminar</Out>, lines: ['Chair: managed finances, applications, and speaker program'] },
  { when: '2021–2022', title: <Out to="https://prescientist.org/">Letters to a Pre-Scientist</Out>, lines: [
    'STEM Professional: exchanged letters with rural middle-schoolers about experiences in STEM'] },
  { when: '2020', title: <Out to="http://www.yalescientific.org/">Yale Scientific Magazine</Out>, lines: [
    'Editor in Chief: headed editorial and business operations for a national popular science publication, and performed science demonstrations for local middle- and high-schoolers',
    'Previously Science Writer and Features Editor'] },
]

export interface Section { title: string; rows: Row[]; big?: boolean }

export async function getCv(): Promise<Section[]> {
  const papers = (await getAllPosts()).filter(p => p.meta.category === 'publications')
  const published: Row[] = papers.map(({ meta }) => {
    const [before, after] = (meta.authors || '').split('Marcus H. Sak')
    return {
      when: meta.year,
      title: <a href={`https://doi.org/${meta.doi}`} target="_blank" rel="noopener noreferrer" dangerouslySetInnerHTML={{ __html: meta.title }} />,
      lines: [
        <>{before}<strong>Marcus H. Sak</strong>{after}</>,
        <><em>{meta.journal}</em> <strong>{meta.year}</strong>, <em>{meta.volume}</em>, {meta.pages}</>,
      ],
    }
  })

  return [
    { title: 'Training', rows: TRAINING, big: true },
    { title: 'Research', rows: RESEARCH },
    { title: 'Publications', rows: [...IN_PROGRESS, ...published] },
    { title: 'Talks', rows: TALKS },
    { title: 'Fellowships and awards', rows: AWARDS },
    { title: 'Teaching', rows: TEACHING },
    { title: 'Mentoring', rows: MENTORING },
    { title: 'Service', rows: SERVICE },
  ]
}

type Props = { href?: string; to?: string; children?: ReactNode; dangerouslySetInnerHTML?: { __html: string } }

// Only the few elements the CV is written with
function inline(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(inline).join('')
  if (!isValidElement(node)) return typeof node === 'string' || typeof node === 'number' ? String(node) : ''
  const { type, props } = node as ReactElement<Props>
  const text = props.dangerouslySetInnerHTML ? props.dangerouslySetInnerHTML.__html.replace(/<[^>]+>/g, '') : inline(props.children)
  if (type === Out || type === 'a') return `[${text}](${props.to || props.href})`
  if (type === 'strong') return `**${text}**`
  if (type === 'em') return `*${text}*`
  return text
}

export function toMarkdown(cv: Section[]): string {
  const rows = (list: Row[]) => list.map(r => [
    `- **${inline(r.title)}**${r.when ? `, ${r.when}` : ''}`,
    ...(r.lines || []).map(line => `  - ${inline(line)}`),
  ].join('\n')).join('\n')
  return ['# Marcus Sak', 'https://msh-yi.github.io', ...cv.map(({ title, rows: list }) => `## ${title}\n\n${rows(list)}`)].join('\n\n') + '\n'
}
