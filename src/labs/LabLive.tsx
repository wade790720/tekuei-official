import { useParams } from 'react-router'
import './lab.css'
import CaseStub from '../components/CaseStub.tsx'
import { AsciiReveal } from './ascii-reveal/AsciiReveal.tsx'
import { ShatterFooterStage } from './shatter-footer/ShatterFooter.tsx'
import { HOME_HERO } from '../data/homepage.ts'
import { useLang } from '../i18n'
import { LAB_BY_ID } from './index.ts'
import { PageHead } from '../components/PageHead.tsx'

/** The bare piece behind each lab page, without the site nav. LabPage shows it in an iframe. */
export default function LabLive() {
  const { slug } = useParams()
  const { lang } = useLang()

  const lab = slug && Object.hasOwn(LAB_BY_ID, slug) ? LAB_BY_ID[slug]?.[lang] : undefined
  return (
    <>
      {lab ? <PageHead title={`${lab.title} · TEKUEI`} description={lab.summary} path={`/labs/${slug}/live`} oneUrl noindex /> : null}
      {slug === 'ascii-reveal' ? (
        <AsciiReveal name={HOME_HERO[lang].name} label="ASCII Reveal" />
      ) : slug === 'shatter-footer' ? (
        <ShatterFooterStage />
      ) : (
        <CaseStub />
      )}
    </>
  )
}
