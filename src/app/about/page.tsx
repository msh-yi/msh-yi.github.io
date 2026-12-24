// src/app/about/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import AgentMode from '@/components/home/AgentMode'
import Corners from '@/components/home/Corners'
import CvHint from '@/components/home/CvHint'
import Tetrahedra from '@/components/home/Tetrahedra'
import { getCv, Section, toMarkdown } from '@/lib/cv'

export const metadata: Metadata = {
  title: 'About | Marcus Sak',
  description: 'About Marcus Sak, postdoc in physical electrochemistry at MIT, with a full CV.',
  alternates: { types: { 'text/markdown': 'https://msh-yi.github.io/cv.md' } },
}

function Block({ title, rows, big }: Section) {
  return (
    <section className={`block ${big ? 'big' : ''}`}>
      <h3 data-text><span>{title}</span></h3>
      <ul>
        {rows.map((r, i) => (
          <li key={i}>
            <p className="when">{r.when}</p>
            <div>
              <h4>{r.title}</h4>
              {r.lines?.map((line, j) => <p key={j}>{line}</p>)}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default async function AboutPage() {
  const cv = await getCv()

  return (
    <div className="site page" data-section="about">
      <Tetrahedra />
      <div className="about">
        <header>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
          <img src="/images/headshot.webp" alt="Marcus Sak" width={900} height={900} />
          <div className="story">
            <h1 data-text><span>About</span></h1>
            <p>
              I’m a postdoc in physical electrochemistry at MIT, in the <a href="https://www.interphases.org/">Surendranath Lab</a>. I
              received my PhD from <a href="https://chemistry.harvard.edu/">Harvard University</a>, where I worked in
              the <a href="https://jacobsengroup.sites.fas.harvard.edu/">Jacobsen Group</a>.
            </p>
            <p>
              My primary research interests in graduate school were the development of new catalytic reactions and understanding reaction
              mechanisms. I applied physical and computational tools, including operando NMR and IR spectroscopy as well as quantum-chemical
              computational modeling. I routinely use programming, data science tools, and mathematics to automate and enhance experimental
              design and data analysis.
            </p>
            <p>
              In addition to research, I enjoy writing about science for a general audience, and I’m interested in the sociology of scientific
              research (see <Link href="/#blog">my blog posts</Link>). Also important for my happiness are <a href="https://bicarb.substack.com/">eating and making food</a>.
            </p>
            <p>
              From 2017 to 2021 I was an undergraduate at Yale University, where I studied peptide-catalyzed reactions in
              the <a href="https://millerlab.yale.edu/">Miller Group</a>. Prior to that I attended <a href="https://www.nushigh.edu.sg/">high school</a> in
              Singapore after growing up in Penang, Malaysia.
            </p>
          </div>
        </header>

        <div className="cv" id="cv">
          <AgentMode markdown={toMarkdown(cv)}>
            {cv.map(section => <Block key={section.title} {...section} />)}
          </AgentMode>
        </div>
      </div>
      <CvHint />
      <Corners section="about" />
    </div>
  )
}
