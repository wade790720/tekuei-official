import { Suspense } from 'react'
import type { ReactNode } from 'react'
import { Card } from './Card.tsx'
import { Skeleton } from './Skeleton.tsx'
import { DEMOS } from './demos/index.ts'
import '../styles/cards.css'
import '../styles/demoCard.css'
// The demo code loads on demand, but its CSS has to be in the server-rendered page or the demos restyle after load.
import '../styles/textDemos.css'
import '../styles/motionDemos.css'
import '../styles/visualDemos.css'
import '../styles/safeTriangleDemo.css'

export interface DemoCardProps {
  /** a key of DEMOS; an unknown key renders nothing */
  demo: string
  /** usually text; the editor passes an input to type it in place */
  caption?: ReactNode
}

/** An interactive demo inside a post, on the shared card surface. */
export function DemoCard({ demo, caption }: DemoCardProps) {
  const Demo = DEMOS[demo]
  if (!Demo) return null
  return (
    <figure className="post-figure">
      <Card className="demo-card">
        <Suspense fallback={<Skeleton className="demo-card__loading" />}>
          <Demo />
        </Suspense>
      </Card>
      {caption ? <figcaption className="post-figure__caption">{caption}</figcaption> : null}
    </figure>
  )
}
