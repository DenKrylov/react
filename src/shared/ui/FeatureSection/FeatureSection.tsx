import type { ReactNode } from 'react'
import styles from './FeatureSection.module.css'

type FeatureSectionProps = {
  title: string
  description: string
  children: ReactNode
}

export const FeatureSection = ({ title, description, children }: FeatureSectionProps) => {
  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.description}>{description}</p>
      </header>
      <div className={styles.content}>{children}</div>
    </section>
  )
}
