import { Link } from 'react-router-dom'
import { PageSection } from '../../layout/PageSection/PageSection'
import { SectionHeading } from '../../ui'
import { ArrowRightIcon, ChevronDownIcon } from '../icons/PublicIcons'
import styles from './PublicFaqSection.module.css'

export type PublicFaqBackground = 'canvas' | 'subtle'

export interface PublicFaqItem {
  id: string
  question: string
  answer: string
  link?: {
    label: string
    to: string
  }
}

export interface PublicFaqSectionProps {
  id?: string
  headingId: string
  title: string
  description?: string
  items: readonly PublicFaqItem[]
  tone?: PublicFaqBackground
}

export function PublicFaqSection({
  id,
  headingId,
  title,
  description,
  items,
  tone = 'canvas',
}: PublicFaqSectionProps) {
  const toneClass = tone === 'subtle' ? styles.bgSubtle : styles.bgCanvas
  const sectionClasses = [styles.section, toneClass].join(' ')

  return (
    <PageSection
      id={id}
      background="default"
      spacing="compact"
      container="public"
      className={sectionClasses}
      aria-labelledby={headingId}
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id={headingId}
          level={2}
          align="center"
          title={title}
          description={description}
          className={styles.sectionHeading}
        />

        <div className={styles.faqList}>
          {items.map((item) => (
            <details key={item.id} className={styles.faqItem}>
              <summary className={styles.summary}>
                <span>{item.question}</span>
                <ChevronDownIcon width={16} height={16} className={styles.chevron} />
              </summary>
              <div className={styles.answerWrap}>
                <p className={styles.answerText}>{item.answer}</p>
                {item.link ? (
                  <Link to={item.link.to} className={styles.itemLink}>
                    <span>{item.link.label}</span>
                    <ArrowRightIcon width={16} height={16} />
                  </Link>
                ) : null}
              </div>
            </details>
          ))}
        </div>
      </div>
    </PageSection>
  )
}
