export type ShippingZone = 'RM' | 'CENTRO' | 'NORTE_SUR' | 'EXTREMA';

export interface ChileRegionOption {
  code: string;
  name: string;
  zone: ShippingZone;
  sampleComunas: string[];
}

export const CHILE_REGIONS: ChileRegionOption[] = [
  {
    code: 'XV',
    name: 'Arica y Parinacota',
    zone: 'EXTREMA',
    sampleComunas: ['Arica', 'Putre', 'Camarones', 'General Lagos'],
  },
  {
    code: 'I',
    name: 'Tarapacá',
    zone: 'NORTE_SUR',
    sampleComunas: ['Iquique', 'Alto Hospicio', 'Pozo Almonte', 'Pica', 'Huara'],
  },
  {
    code: 'II',
    name: 'Antofagasta',
    zone: 'NORTE_SUR',
    sampleComunas: ['Antofagasta', 'Calama', 'Tocopilla', 'Mejillones', 'San Pedro de Atacama', 'Taltal'],
  },
  {
    code: 'III',
    name: 'Atacama',
    zone: 'NORTE_SUR',
    sampleComunas: ['Copiapó', 'Vallenar', 'Caldera', 'Chañaral', 'Huasco', 'Tierra Amarilla'],
  },
  {
    code: 'IV',
    name: 'Coquimbo',
    zone: 'CENTRO',
    sampleComunas: ['La Serena', 'Coquimbo', 'Ovalle', 'Illapel', 'Vicuña', 'Salamanca', 'Los Vilos'],
  },
  {
    code: 'V',
    name: 'Valparaíso',
    zone: 'CENTRO',
    sampleComunas: [
      'Valparaíso',
      'Viña del Mar',
      'Quilpué',
      'Villa Alemana',
      'San Antonio',
      'Quillota',
      'Los Andes',
      'San Felipe',
      'La Ligua',
      'Casablanca',
    ],
  },
  {
    code: 'RM',
    name: 'Región Metropolitana de Santiago',
    zone: 'RM',
    sampleComunas: [
      'Santiago',
      'Providencia',
      'Las Condes',
      'Ñuñoa',
      'La Florida',
      'Maipú',
      'Puente Alto',
      'San Bernardo',
      'San Miguel',
      'Macul',
      'Peñalolén',
      'Colina',
      'Lampa',
      'Buin',
      'Paine',
      'Melipilla',
      'Talagante',
      'Alhué',
      'San Pedro',
    ],
  },
  {
    code: 'VI',
    name: "Libertador General Bernardo O'Higgins",
    zone: 'CENTRO',
    sampleComunas: ['Rancagua', 'Machalí', 'San Fernando', 'Rengo', 'Santa Cruz', 'Pichilemu', 'Litueche'],
  },
  {
    code: 'VII',
    name: 'Maule',
    zone: 'CENTRO',
    sampleComunas: ['Talca', 'Curicó', 'Linares', 'Constitución', 'Cauquenes', 'Parral', 'Chanco'],
  },
  {
    code: 'XVI',
    name: 'Ñuble',
    zone: 'CENTRO',
    sampleComunas: ['Chillán', 'San Carlos', 'Bulnes', 'Quirihue', 'Yungay', 'Cobquecura'],
  },
  {
    code: 'VIII',
    name: 'Biobío',
    zone: 'NORTE_SUR',
    sampleComunas: ['Concepción', 'Talcahuano', 'San Pedro de la Paz', 'Los Ángeles', 'Coronel', 'Arauco', 'Lebu'],
  },
  {
    code: 'IX',
    name: 'La Araucanía',
    zone: 'NORTE_SUR',
    sampleComunas: ['Temuco', 'Padre Las Casas', 'Villarrica', 'Pucón', 'Angol', 'Victoria', 'Lonquimay'],
  },
  {
    code: 'XIV',
    name: 'Los Ríos',
    zone: 'NORTE_SUR',
    sampleComunas: ['Valdivia', 'La Unión', 'Río Bueno', 'Panguipulli', 'Paillaco', 'Futrono'],
  },
  {
    code: 'X',
    name: 'Los Lagos',
    zone: 'NORTE_SUR',
    sampleComunas: ['Puerto Montt', 'Puerto Varas', 'Osorno', 'Castro', 'Ancud', 'Quellón', 'Chaitén'],
  },
  {
    code: 'XI',
    name: 'Aysén del General Carlos Ibáñez del Campo',
    zone: 'EXTREMA',
    sampleComunas: ['Coyhaique', 'Puerto Aysén', 'Chile Chico', 'Cochrane', 'Cisnes'],
  },
  {
    code: 'XII',
    name: 'Magallanes y de la Antártica Chilena',
    zone: 'EXTREMA',
    sampleComunas: ['Punta Arenas', 'Puerto Natales', 'Porvenir', 'Cabo de Hornos'],
  },
];

export function getRegionByCode(code: string): ChileRegionOption | undefined {
  return CHILE_REGIONS.find((r) => r.code === code);
}
