-- VoluntaCAAD - Datos iniciales de configuración del MVP
-- Operación controlada del sistema (catálogo fijo de actividades y cuotas anuales iniciales)
-- Compatible con SQLite / Cloudflare D1

INSERT INTO volunteer_activities (
  id,
  code,
  name_es,
  name_ca,
  description_es,
  description_ca,
  requires_training,
  requires_accompaniment,
  has_calendar,
  is_enabled,
  display_order,
  created_at,
  updated_at
) VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'DOG_WALKING',
    'Paseo de perros',
    'Passeig de gossos',
    'Paseo de los perros del CAAD por parte de voluntarios habilitados.',
    'Passeig dels gossos del CAAD per part de voluntaris habilitats.',
    1,
    1,
    1,
    1,
    10,
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'CAT_VISITS',
    'Visita a gatos',
    'Visita a gats',
    'Visitas y socialización de los gatos del CAAD por parte de voluntarios habilitados.',
    'Visites i socialització dels gats del CAAD per part de voluntaris habilitats.',
    1,
    0,
    1,
    1,
    20,
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'EVENTS',
    'Ferias',
    'Fires',
    'Participación en ferias y eventos organizados por la asociación.',
    'Participació en fires i esdeveniments organitzats per l''associació.',
    0,
    0,
    0,
    1,
    30,
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'SOCIAL_MEDIA',
    'Redes sociales',
    'Xarxes socials',
    'Colaboración en la difusión de información y contenido sobre los animales del CAAD.',
    'Col·laboració en la difusió d''informació i contingut sobre els animals del CAAD.',
    0,
    0,
    0,
    1,
    40,
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  )
ON CONFLICT(code) DO NOTHING;

INSERT INTO membership_fees (
  year,
  amount_cents,
  valid_from,
  valid_until,
  renewal_deadline,
  created_by,
  created_at,
  updated_at
) VALUES
  (
    2026,
    1500,
    '2026-01-01',
    '2026-12-31',
    '2026-01-31',
    NULL,
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  ),
  (
    2027,
    2000,
    '2027-01-01',
    '2027-12-31',
    '2027-01-31',
    NULL,
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
    strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  )
ON CONFLICT(year) DO NOTHING;
