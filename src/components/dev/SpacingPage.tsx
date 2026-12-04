import { useMemo } from 'react'
import { DocCode } from './doc/DocCode.tsx'
import { DocSection } from './doc/DocSection.tsx'
import { DocTable } from './doc/DocTable.tsx'
import { RuleList } from './doc/RuleList.tsx'
import { TokenScale } from './doc/TokenScale.tsx'
import { rootVar, useHydrated } from './doc/tokens.ts'
import { SPACE_RULES, SPACE_SCALE } from './foundations.data.ts'
import { GUIDES } from './guides.data.ts'
import { SpecView } from './SpecView.tsx'

const g = GUIDES.spacing
const TOKENS = SPACE_SCALE.map(([t]) => t)
const tokenCode = TOKENS.map((t) => `var(${t});`).join('\n')

export function SpacingPage() {
  const hydrated = useHydrated()
  const values = useMemo(() => new Map(hydrated ? TOKENS.map((t) => [t, rootVar(t)]) : []), [hydrated])
  const rows = SPACE_SCALE.map(([t, use]) => [t, values.get(t) ?? '', use])
  return (
    <>
      <DocSection id="scale" title="刻度" lead={g.scale}>
        <TokenScale tokens={TOKENS} kind="space" label={(t) => (values.get(t) ?? '').replace('px', '')} />
        <DocTable head={['Token', '值', '用在']} rows={rows} code={[0, 1]} />
        <DocCode code={tokenCode} lang="css" />
      </DocSection>

      <DocSection id="rhythm" title="節奏" lead={g.rhythm}>
        <DocTable head={['節奏', 'Token', '值', '例子']} rows={g.rhythmRows} code={[1, 2]} />
      </DocSection>

      <DocSection id="spec" title="實際使用" lead={g.spec}>
        <SpecView mode="spacing" />
      </DocSection>

      <DocSection id="rules" title="原則">
        <RuleList items={SPACE_RULES} />
      </DocSection>
    </>
  )
}
