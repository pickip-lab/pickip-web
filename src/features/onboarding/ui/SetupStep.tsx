import type { ReactNode } from 'react'

type Props = {
  number: string
  title: string
  status: string
  done?: boolean
  current?: boolean
  children: ReactNode
}

export function SetupStep({ number, title, status, done, current, children }: Props) {
  return <li className={done ? 'step-done' : current ? 'step-current' : ''} aria-current={current ? 'step' : undefined}>
    <span className="onboarding-number" aria-hidden="true">{done ? '✓' : number}</span>
    <div>
      <div className="onboarding-step-head"><h2>{title}</h2><span>{status}</span></div>
      {children}
    </div>
  </li>
}
