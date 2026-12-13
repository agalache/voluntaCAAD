import type { TranslationKey } from '../../../i18n'

export type PublicDocumentId =
  | 'statutes'
  | 'internalRegulations'
  | 'volunteeringAgreement'
  | 'otherDocuments'

export interface PublicDocumentConfig {
  id: PublicDocumentId
  titleKey: TranslationKey
  descriptionKey: TranslationKey
  url: string | null
}

/**
 * Configuración centralizada de documentos públicos de VoluntaCAAD.
 * Cada documento permanece con `url: null` hasta que se publique su enlace oficial.
 */
export const DOCUMENTOS_PAGE_CONFIG: readonly PublicDocumentConfig[] = [
  {
    id: 'statutes',
    titleKey: 'pages.documents.items.statutes.title',
    descriptionKey: 'pages.documents.items.statutes.description',
    url: null,
  },
  {
    id: 'internalRegulations',
    titleKey: 'pages.documents.items.internalRegulations.title',
    descriptionKey: 'pages.documents.items.internalRegulations.description',
    url: null,
  },
  {
    id: 'volunteeringAgreement',
    titleKey: 'pages.documents.items.volunteeringAgreement.title',
    descriptionKey: 'pages.documents.items.volunteeringAgreement.description',
    url: null,
  },
  {
    id: 'otherDocuments',
    titleKey: 'pages.documents.items.otherDocuments.title',
    descriptionKey: 'pages.documents.items.otherDocuments.description',
    url: null,
  },
]
