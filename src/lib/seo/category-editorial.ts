export interface CategoryFaqItem {
  question: string;
  answer: string;
}

export interface CategoryEditorialContent {
  categoryPath: string;
  heading: string;
  metaTitle: string;
  metaDescription: string;
  leadSummary: string;
  whatTheyDoTitle: string;
  whatTheyDoParagraphs: string[];
  keyActives: Array<{
    name: string;
    benefit: string;
  }>;
  whyBuyBullets: Array<{
    title: string;
    detail: string;
  }>;
  geoCoverageParagraph: string;
  faqs: CategoryFaqItem[];
}

interface SpecificCategorySeed {
  metaTitle: string;
  focusLabel: string;
  purposeSummary: string;
  mechanismParagraph: string;
  routineParagraph: string;
  actives: Array<{ name: string; benefit: string }>;
  recommendedBrands: string;
  specificProblem: string;
}

const CATEGORY_SEEDS: Record<string, SpecificCategorySeed> = {
  dermocosmetica: {
    metaTitle: 'Dermocosmética Clínica Original en Chile — Precios que alivian',
    focusLabel: 'dermocosmética clínica y cuidado dermatológico',
    purposeSummary:
      'proteger, reparar y optimizar la salud cutánea mediante fórmulas respaldadas por estudios clínicos y alta tolerancia dermatológica',
    mechanismParagraph:
      'Los productos de dermocosmética combinan activos en concentraciones eficaces —como ácido hialurónico fragmentado, niacinamida, retinol puro, thiamidol, ceramidas y filtros solares de amplio espectro— que actúan sobre las capas superficiales y medias de la epidermis sin alterar el manto hidrolipídico.',
    routineParagraph:
      'Una rutina dermocosmética efectiva se estructura en cuatro pasos esenciales: higiene suave respetuosa del pH fisiológico, tratamiento concentrado en sérum según necesidad (firmeza, manchas o imperfecciones), crema hidratante reparadora de barrera y fotoprotección diaria FPS 50+ durante todo el año en Chile.',
    actives: [
      {
        name: 'Ácido Hialurónico + Péptidos',
        benefit: 'Rellena líneas de deshidratación, retiene agua epidérmica y mejora la elasticidad.',
      },
      {
        name: 'Niacinamida (Vitamina B3) y Ceramidas',
        benefit: 'Calma rojeces, refuerza la barrera cutánea y equilibra el tono facial.',
      },
      {
        name: 'Thiamidol, Ácido Tranexámico y Melasyl',
        benefit: 'Regulan la síntesis excesiva de melanina para atenuar manchas solares y melasma.',
      },
      {
        name: 'Filtros UVA/UVB FPS 50+',
        benefit: 'Previenen el fotoenvejecimiento prematuro y la reaparición de hiperpigmentaciones.',
      },
    ],
    recommendedBrands: 'Eucerin, La Roche-Posay, Avène, Vichy, ISDIN, CeraVe, Laboratorios Babé y Uriage',
    specificProblem: 'deshidratación, sensibilidad reactiva, manchas solares, acné adulto y pérdida de firmeza',
  },
  'dermocosmetica/rostro': {
    metaTitle: 'Cuidado Facial Dermocosmético en Chile: Sérums, Cremas y Limpieza',
    focusLabel: 'cuidado facial dermocosmético',
    purposeSummary:
      'mantener la piel del rostro hidratada, luminosa, uniforme y protegida frente a la radiación UV, contaminación urbana y cambios climáticos',
    mechanismParagraph:
      'La piel del rostro es más delgada y está permanentemente expuesta a factores ambientales extremos a lo largo de Chile, desde la sequedad del norte y valle central hasta el frío austral. Las fórmulas dermocosméticas faciales entregan vehículos ligeros no comedogénicos que penetran rápidamente sin obstruir poros.',
    routineParagraph:
      'Por la mañana se priorizan antioxidantes, ácido hialurónico hidratante y fotoprotector FPS 50+; por la noche se incorporan activos transformadores como retinol encapsulado, retinal, alfahidroxiácidos (AHA) o despigmentantes intensivos que aprovechan el ciclo natural de regeneración celular.',
    actives: [
      {
        name: 'Ácido Hialurónico Multimolecular',
        benefit: 'Hidrata en superficie y estimula la turgencia dérmica desde el interior.',
      },
      {
        name: 'Retinol Puro y Bakuchiol',
        benefit: 'Aceleran la renovación celular nocturna suavizando arrugas y marcas.',
      },
      {
        name: 'Niacinamida al 6% y Ácido Salicílico',
        benefit: 'Refinan la textura de los poros, controlan el sebo y previenen imperfecciones.',
      },
      {
        name: 'Complejos Despigmentantes (Thiamidol / Vitamina C)',
        benefit: 'Unifican el tono apagado y corrigen manchas oscuras localizadas.',
      },
    ],
    recommendedBrands: 'Eucerin, La Roche-Posay, Avène, Vichy, ISDIN, CeraVe, Babé y Uriage',
    specificProblem: 'arrugas finas, pérdida de luminosidad, manchas faciales, poros dilatados y tirantez',
  },
  'dermocosmetica/rostro/antiedad': {
    metaTitle: 'Cremas y Sérums Antiedad y Firmeza en Chile — Ácido Hialurónico y Retinol',
    focusLabel: 'productos de antiedad y firmeza facial',
    purposeSummary:
      'prevenir, atenuar y corregir arrugas profundas, líneas de expresión, flacidez del contorno facial y pérdida de densidad dérmica provocada por el envejecimiento cronológico y solar',
    mechanismParagraph:
      'A partir de los 25 a 30 años disminuye progresivamente la síntesis natural de colágeno, elastina y ácido hialurónico, proceso que se acelera tras los 50 años y en la etapa de menopausia. Los tratamientos dermocosméticos de antiedad y firmeza actúan mediante mecanismos sinérgicos: rellenan microfisuras epidérmicas por captación hídrica inmediata, estimulan los fibroblastos para producir nuevo colágeno, combaten la glicación de proteínas (como la carnosina en ISDIN A.G.E. Reverse) y reactivan genes de juventud cutánea (tecnología epigenética Epicelline de Eucerin).',
    routineParagraph:
      'Para obtener resultados clínicamente visibles entre las 2 y 8 semanas de uso continuo, aplica en la mañana un sérum de ácido hialurónico o péptidos sobre piel limpia, sella con una crema remodelante de día (como Eucerin Hyaluron-Filler Día, Avène Hyaluron Activ B3, Vichy Neovadiol Post-Meno o ISDIN Age Reverse) y finaliza siempre con fotoprotector FPS 50+. En la noche, alterna o incorpora concentrados renovadores con Retinol B3 o cremas multireparadoras nocturnas.',
    actives: [
      {
        name: 'Ácido Hialurónico de Alto y Bajo Peso Molecular',
        benefit: 'Hidrata intensamente la superficie y penetra en capas epidérmicas para rellenar arrugas desde adentro.',
      },
      {
        name: 'Retinol Puro + Vitamina B3 (Niacinamida)',
        benefit: 'Corrige signos de fotoenvejecimiento y arrugas marcadas protegiendo la tolerancia de la piel sensible.',
      },
      {
        name: 'Epicelline, Glicina Saponina y Arctiina',
        benefit: 'Reactivan funciones celulares jóvenes y aceleran la renovación de colágeno en pieles maduras.',
      },
      {
        name: 'Proxylane, Bakuchiol y Carnosina Antiglicación',
        benefit: 'Redefinen el óvalo facial, combaten la flacidez post-menopausia y protegen las fibras de sostén.',
      },
    ],
    recommendedBrands: 'Eucerin Hyaluron-Filler, La Roche-Posay Retinol B3, Avène Hyaluron Activ B3, Vichy Neovadiol, ISDIN Age Reverse y Babé HealthyAging+',
    specificProblem: 'arrugas en frente, surco nasogeniano, patas de gallo, flacidez del óvalo facial y piel desvitalizada',
  },
  'dermocosmetica/rostro/despigmentantes': {
    metaTitle: 'Despigmentantes y Sérums Antimanchas en Chile — Thiamidol, Melasyl y B3',
    focusLabel: 'tratamientos despigmentantes y antimanchas faciales',
    purposeSummary:
      'reducir manchas solares, melasma, lentigos de la edad y marcas post-acné, bloqueando la hiperproducción de melanina y devolviendo un tono uniforme y luminoso',
    mechanismParagraph:
      'Las manchas oscuras aparecen cuando la radiación ultravioleta, los cambios hormonales o la inflamación cutánea sobreestimulan la enzima tirosinasa. Los despigmentantes modernos disponibles en Farmacias Vertical utilizan moléculas patentadas de alta precisión —como Thiamidol (Eucerin Anti-Pigment), Melasyl + Niacinamida (Vichy Liftactiv B3), Ácido Tranexámico liposomado (Babé Depigment+) y Mela Technology con Vitamina C al 20% (Uriage Depiderm)— que regulan el pigmento en su origen sin despigmentar la piel sana circundante.',
    routineParagraph:
      'El éxito de cualquier rutina despigmentante exige constancia diaria durante al menos 4 a 12 semanas: inicia con un gel limpiador renovador con AHA suave, aplica tu sérum antimanchas mañana y noche, y protege rigurosamente cada mañana con fluido solar antimanchas FPS 50+ reaplicado cada 3 horas.',
    actives: [
      {
        name: 'Thiamidol Patentado (Eucerin)',
        benefit: 'Actúa en la raíz de la hiperpigmentación con resultados visibles desde las 2 semanas de uso regular.',
      },
      {
        name: 'Melasyl + Niacinamida B3 (Vichy)',
        benefit: 'Intercepta el exceso de melanina antes de que marque la piel y protege con FPS 50.',
      },
      {
        name: 'Ácido Tranexámico + Retinal (Babé)',
        benefit: 'Acción nocturna liposomada ideal para manchas rebeldes y pieles sensibles.',
      },
      {
        name: 'Complejo AHA 2% y Vitamina C Estable',
        benefit: 'Exfolian suavemente células pigmentadas superficiales aportando efecto glow inmediato.',
      },
    ],
    recommendedBrands: 'Eucerin Anti-Pigment, Vichy Liftactiv B3, Laboratorios Babé Depigment+, Uriage Depiderm y CeraVe',
    specificProblem: 'manchas por el sol, paño o melasma, marcas oscuras post-imperfecciones y tono desigual',
  },
  'dermocosmetica/rostro/antiacne': {
    metaTitle: 'Sérums Control de Imperfecciones y Marcas Post-Acné en Chile',
    focusLabel: 'productos para control de imperfecciones y piel con tendencia acneica',
    purposeSummary:
      'desobstruir poros, regular el exceso de sebo, alisar comedones y atenuar marcas residuales sin resecar ni irritar la barrera cutánea',
    mechanismParagraph:
      'El acné adolescente y adulto requiere queratolíticos precisos combinados con activos calmantes. Fórmulas como La Roche-Posay Effaclar Sérum Ultra Concentrado y CeraVe Sérum Retinol Anti-Marcas asocian ácidos exfoliantes (salicílico, glicólico y LHA) o retinol encapsulado con niacinamida y ceramidas esenciales para renovar la textura cutánea manteniendo la hidratación.',
    routineParagraph:
      'Aplica 3 a 4 gotas por la noche sobre rostro limpio y seco evitando el contorno de ojos, y acompaña cada mañana con un fotoprotector fluido toque seco FPS 50+ para evitar que las marcas recientes se pigmenten con el sol.',
    actives: [
      {
        name: 'Ácido Salicílico (BHA) y LHA',
        benefit: 'Penetran en el poro lipofílico disolviendo el sebo retenido y puntos negros.',
      },
      {
        name: 'Ácido Glicólico Renovador',
        benefit: 'Estimula la renovación epidérmica suavizando relieves e irregularidades.',
      },
      {
        name: 'Retinol Encapsulado + Extracto de Regaliz',
        benefit: 'Atenúa marcas post-acné y mejora visiblemente la uniformidad de la piel.',
      },
      {
        name: 'Niacinamida + 3 Ceramidas Esenciales',
        benefit: 'Calman la inflamación local y restauran la barrera protectora.',
      },
    ],
    recommendedBrands: 'La Roche-Posay Effaclar y CeraVe',
    specificProblem: 'brotes recurrentes, poros obstruidos, brillo excesivo y marcas post-imperfecciones',
  },
  'dermocosmetica/proteccion-solar': {
    metaTitle: 'Protectores Solares Dermatológicos FPS 50+ en Chile — Rostro y Cuerpo',
    focusLabel: 'fotoprotectores solares dermatológicos FPS 50+',
    purposeSummary:
      'bloquear la radiación UVB, UVA larga y luz visible de alta energía (HEVL), previniendo quemaduras solares, manchas, daño al ADN celular y envejecimiento prematuro',
    mechanismParagraph:
      'Chile registra algunos de los índices de radiación ultravioleta más altos del hemisferio sur, incluso en días nublados o meses de invierno. Los fotoprotectores de farmacia incorporan filtros fotoestables avanzados junto con antioxidantes reparadores y activos antimanchas que permiten un uso diario cómodo bajo maquillaje o al aire libre.',
    routineParagraph:
      'Aplica el equivalente a dos líneas extendidas en los dedos para cubrir rostro, cuello y orejas 20 minutos antes de la exposición solar, reaplicando cada 2 a 3 horas o tras transpiración intensa.',
    actives: [
      {
        name: 'Sistema de Filtros UVA/UVB FPS 50+',
        benefit: 'Escudo fotoestable de muy alta protección frente a eritema solar y fotoenvejecimiento.',
      },
      {
        name: 'Licochalcona A y Ácido Glicirretínico',
        benefit: 'Neutralizan radicales libres inducidos por luz UV y HEVIS apoyando la reparación cutánea.',
      },
      {
        name: 'Thiamidol y Melasyl Antimanchas',
        benefit: 'Corrigen manchas existentes mientras protegen de nuevas hiperpigmentaciones.',
      },
      {
        name: 'Texturas Fluidas Oil-Control',
        benefit: 'Absorción rápida sin residuo blanco ni sensación grasa.',
      },
    ],
    recommendedBrands: 'Eucerin Sun Pigment Control y Vichy Capital Soleil / Liftactiv SPF 50',
    specificProblem: 'radiación UV extrema en Chile, manchas solares, fotodaño y sensibilidad solar',
  },
  'dermocosmetica/cuerpo/reparadores': {
    metaTitle: 'Cremas y Bálsamos Reparadores de Piel Sensible en Chile — Cicalfate',
    focusLabel: 'bálsamos y cremas reparadoras epidérmicas',
    purposeSummary:
      'acelerar la regeneración de la piel irritada, agrietada, sensibilizada por frío o post-procedimientos dermatológicos superficiales en bebés, niños y adultos',
    mechanismParagraph:
      'Fórmulas icónicas de botiquín dermatológico como Avène Cicalfate+ combinan activos postbióticos reparadores (C+-Restore derivado del Agua Termal de Avène) con sulfatos de cobre y zinc de acción purificante, creando un film protector transpirable efecto apósito.',
    routineParagraph:
      'Aplica de 1 a 2 veces al día sobre la zona limpia y seca realizando un suave masaje hasta su absorción.',
    actives: [
      {
        name: 'C+-Restore Postbiótico',
        benefit: 'Acelera el proceso natural de reparación epidérmica calmando de inmediato.',
      },
      {
        name: 'Sulfato de Cobre + Sulfato de Zinc',
        benefit: 'Limitan el riesgo de proliferación bacteriana en pieles fragilizadas.',
      },
      {
        name: 'Agua Termal Calmante',
        benefit: 'Alivia el ardor, tirantez y enrojecimiento en pieles hipersensibles.',
      },
    ],
    recommendedBrands: 'Eau Thermale Avène Cicalfate',
    specificProblem: 'irritaciones cotidianas, rojeces, sequedad severa, rozaduras y piel post-procedimiento',
  },
  'cuidado-capilar': {
    metaTitle: 'Cuidado Capilar de Farmacia en Chile: Acondicionadores, Óleos y Anticaída',
    focusLabel: 'productos de cuidado, nutrición y fortalecimiento capilar',
    purposeSummary:
      'restaurar la fibra capilar dañada, sellar la cutícula para devolver el brillo, hidratar sin apelmazar y fortalecer el folículo frente al quiebre y la caída',
    mechanismParagraph:
      'El lavado frecuente con aguas duras, el uso de secador o plancha y las tinturas abren las escamas de la cutícula capilar provocando porosidad, frizz y puntas abiertas. Nuestra línea capilar reúne acondicionadores con ácido glicólico, ácido hialurónico vegetal, keratina hidrolizada, óleos nutritivos y complejos botánicos fortalecedores con jalea real y bambú.',
    routineParagraph:
      'Lava el cuero cabelludo con masajes suaves, aplica el acondicionador de medios a puntas dejando actuar 2 a 3 minutos antes de enjuagar con agua tibia, y finaliza con unas gotas de óleo capilar protector térmico y antifrizz.',
    actives: [
      {
        name: 'Ácido Glicólico y Keratina Hidrolizada',
        benefit: 'Alisan la superficie porosa de la fibra capilar aportando brillo espejo inmediato.',
      },
      {
        name: 'Ácido Hialurónico Vegetal y Glicerina',
        benefit: 'Rellenan de hidratación el cabello seco o teñido sin dejar sensación pesada.',
      },
      {
        name: 'Óleos de Argán, Coco Virgen y Flores Preciosas',
        benefit: 'Nutren puntas resecas, controlan el frizz y protegen del calor hasta 230 °C.',
      },
      {
        name: 'Jalea Real, Bambú, Biotina y Henna',
        benefit: 'Fortalecen el tallo desde la raíz disminuyendo la caída por quiebre.',
      },
    ],
    recommendedBrands: "L'Oréal Elvive, Pantene, Tío Nacho, Dove, Herbal Essences, Simonds, Familand y Johnson's Baby",
    specificProblem: 'cabello opaco, puntas abiertas, caída por quiebre, frizz y daño por coloración',
  },
  'cuidado-personal': {
    metaTitle: 'Cuidado Personal, Afeitado e Insumos de Botiquín en Chile',
    focusLabel: 'artículos de cuidado personal, afeitado e insumos de botiquín',
    purposeSummary:
      'resolver la higiene diaria de toda la familia, lograr un rasurado suave sin irritación y mantener un botiquín domiciliario seguro con antisépticos certificados',
    mechanismParagraph:
      'Reunimos en un solo pedido los esenciales de reposición mensual para el hogar: máquinas y cartuchos originales Gillette Mach3 / Prestobarba con bandas lubricantes para piel sensible, espumas ricas en manzanilla o aloe vera sin alcohol irritante, alcoholes higienizantes al 70% y algodón hidrófilo 100% natural para primeros auxilios.',
    routineParagraph:
      'Abastece tu hogar de forma programada combinando tus productos de higiene personal y botiquín junto a tu pedido de dermocosmética o vitaminas para optimizar el envío a domicilio.',
    actives: [
      {
        name: 'Hojas DuraComfort + Banda con Aloe y Vitamina E',
        benefit: 'Corte al ras con menor presión y deslizamiento suave en pieles sensibles.',
      },
      {
        name: 'Espumas 0% Alcohol con Manzanilla (Nivea / Gillette)',
        benefit: 'Ablandamiento de la barba y prevención de foliculitis o ardor post-afeitado.',
      },
      {
        name: 'Alcohol Etílico e Isopropílico 70° Certificado',
        benefit: 'Acción antiséptica eficaz para higienización de manos, instrumental y superficies.',
      },
      {
        name: 'Algodón Hidrófilo Natural en Tórulas',
        benefit: 'Alta absorción libre de partículas para curaciones, higiene infantil y desmaquillado.',
      },
    ],
    recommendedBrands: 'Gillette, Nivea Men, Difem Pharma y Cranberry',
    specificProblem: 'irritación al afeitarse, reposición de repuestos originales y abastecimiento de botiquín familiar',
  },
  'vitaminas-bienestar': {
    metaTitle: 'Vitaminas, Omega 3 y Suplementos de Bienestar en Chile',
    focusLabel: 'vitaminas, minerales, omega 3 y suplementos nutricionales',
    purposeSummary:
      'complementar la alimentación diaria reforzando la inmunidad, salud ósea, energía celular, memoria cognitiva y bienestar cardiovascular',
    mechanismParagraph:
      'El ritmo de vida actual, la baja exposición solar invernal y dietas bajas en pescados grasos generan brechas nutricionales frecuentes en la población chilena. Nuestra selección de bienestar incorpora Vitamina C efervescente de rápida absorción, Vitamina D3 800 UI, Vitamina E antioxidante, Omega 3 de alta pureza libre de sabor residual (PureMax) y fitoesteroles vegetales clínicamente respaldados como Cardiosmile.',
    routineParagraph:
      'Consume tus suplementos respetando la porción diaria recomendada por el fabricante o tu profesional de salud, preferentemente junto a las comidas principales para optimizar la biodisponibilidad de vitaminas liposolubles (D y E) y ácidos grasos Omega 3.',
    actives: [
      {
        name: 'Vitamina C 1.000 mg + Vitamina D3 800 UI',
        benefit: 'Soporte directo del sistema inmune, síntesis de colágeno y mantenimiento óseo.',
      },
      {
        name: 'Omega-3 (DHA + EPA) + Complejo B',
        benefit: 'Apoya la neuroprotección, concentración, memoria y función cardiovascular.',
      },
      {
        name: 'Fitoesteroles Vegetales 2.000 mg (Cardiosmile)',
        benefit: 'Ayudan naturalmente a reducir la absorción intestinal de colesterol LDL.',
      },
      {
        name: 'Vitamina E Antioxidante',
        benefit: 'Protege las membranas celulares frente al estrés oxidativo.',
      },
    ],
    recommendedBrands: 'Cardiosmile, Exeltis Regenesis, Nutrapharm Ergosel D, German Energy y Línea Bienestar Vertical',
    specificProblem: 'fatiga estacional, defensas bajas, cuidado del colesterol y soporte cognitivo',
  },
  medicamentos: {
    metaTitle: 'Orientación Farmacéutica y Medicamentos en Mesón — Farmacias Vertical',
    focusLabel: 'medicamentos de consulta en mesón presencial bajo normativa ISP',
    purposeSummary:
      'brindar información transparente sobre condiciones de expendio sanitario (Venta Directa, Receta Simple y Receta Retenida) y facilitar la consulta directa con nuestro Químico Farmacéutico en mesón',
    mechanismParagraph:
      'En cumplimiento estricto del Código Sanitario y el Decreto Supremo N° 466 del Ministerio de Salud e Instituto de Salud Pública de Chile (ISP), Farmacias Vertical mantiene la dispensación de especialidades farmacéuticas exclusivamente en su mesón presencial mientras culmina la habilitación regulatoria para comercio electrónico de medicamentos.',
    routineParagraph:
      'Puedes revisar precios referenciales, verificar bioequivalencia, enviarnos tu receta o consultar stock inmediato por WhatsApp con atención directa de nuestra Dirección Técnica Químico Farmacéutica para retiro ágil en local.',
    actives: [
      {
        name: 'Bioequivalentes Certificados ISP',
        benefit: 'Alternativas con eficacia terapéutica comprobada y precios que alivian el presupuesto familiar.',
      },
      {
        name: 'Validación por Químico Farmacéutico',
        benefit: 'Revisión responsable de posología, interacciones medicamentosas y vigencia de recetas.',
      },
      {
        name: 'Trazabilidad y Cadena de Conservación',
        benefit: 'Almacenamiento bajo control estricto de temperatura y humedad en establecimiento autorizado.',
      },
    ],
    recommendedBrands: 'Laboratorios certificados ante el Instituto de Salud Pública (ISP) de Chile',
    specificProblem: 'adherencia a tratamientos crónicos, consultas de bioequivalencia y reserva en mesón',
  },
};

function findBestSeed(categoryPath: string, categoryName: string): SpecificCategorySeed {
  if (CATEGORY_SEEDS[categoryPath]) {
    return CATEGORY_SEEDS[categoryPath]!;
  }
  const segments = categoryPath.split('/');
  for (let len = segments.length - 1; len >= 1; len--) {
    const parentPath = segments.slice(0, len).join('/');
    if (CATEGORY_SEEDS[parentPath]) {
      const parent = CATEGORY_SEEDS[parentPath]!;
      return {
        ...parent,
        metaTitle: `${categoryName} en Chile — Compra Online con Precios que alivian`,
        focusLabel: `productos de ${categoryName.toLowerCase()}`,
      };
    }
  }
  return {
    ...CATEGORY_SEEDS.dermocosmetica!,
    metaTitle: `${categoryName} en Chile — Farmacias Vertical`,
    focusLabel: `productos de ${categoryName.toLowerCase()}`,
  };
}

export function getCategoryEditorialContent(
  categoryPath: string,
  categoryName: string,
  productCount: number,
): CategoryEditorialContent {
  const seed = findBestSeed(categoryPath, categoryName);
  const isPharma = categoryPath.startsWith('medicamentos');
  const cleanLabel = categoryName.trim();

  const faqs: CategoryFaqItem[] = isPharma
    ? [
        {
          question: `¿Por qué consultar mis ${seed.focusLabel} en Farmacias Vertical?`,
          answer:
            'Porque somos una farmacia chilena establecida con Dirección Técnica de Químico Farmacéutico permanente, enfoque en alternativas bioequivalentes certificadas y nuestra promesa comercial "Precios que alivian" para cuidar la adherencia de tu tratamiento.',
        },
        {
          question: '¿Puedo comprar medicamentos directamente en el carro online hoy?',
          answer:
            'En esta etapa operativa puedes comprar online toda nuestra dermocosmética, cuidado capilar, higiene, botiquín y vitaminas. Los medicamentos con condición ISP se consultan por WhatsApp y se dispensan en nuestro mesón presencial cumpliendo el Decreto Supremo N° 466.',
        },
        {
          question: '¿Cómo consulto stock y precio exacto de una receta médica por WhatsApp?',
          answer:
            'Haz clic en el botón "Consultar en mesón" de cualquier ficha o en el botón de WhatsApp de la esquina inferior derecha. Nuestro equipo farmacéutico te confirmará disponibilidad inmediata, alternativas bioequivalentes y dejará preparado tu retiro.',
        },
        {
          question: '¿Qué diferencia existe entre Venta Directa, Receta Simple y Receta Retenida?',
          answer:
            'Los medicamentos de Venta Directa no exigen prescripción; la Receta Simple requiere presentar orden médica vigente para su validación; y la Receta Retenida exige la entrega física del documento original timbrado para resguardo sanitario en la farmacia.',
        },
        {
          question: '¿Cómo garantizan la originalidad y conservación de los productos?',
          answer:
            'Abastecemos nuestro inventario exclusivamente a través de laboratorios y droguerías autorizadas por el ISP en Chile, con control diario de temperatura ambiental, lote vigente y trazabilidad documental.',
        },
        {
          question: '¿Cuentan con orientación de Químico Farmacéutico para dudas de uso?',
          answer:
            'Sí. Nuestra Dirección Técnica Farmacéutica orienta gratuitamente sobre modo de administración, conservación en el hogar, posibles interacciones y equivalencia terapéutica.',
        },
        {
          question: '¿Puedo enviar una foto de mi receta médica antes de ir al local?',
          answer:
            'Por supuesto. Desde la sección "Subir documento / receta" o vía WhatsApp puedes adelantar la revisión de tu receta para ahorrar tiempo en fila al retirar en mesón.',
        },
        {
          question: '¿Qué productos sí puedo recibir con despacho a regiones y comunas sin farmacia?',
          answer:
            'Todos los productos de libre comercio sanitario —dermocosmética clínica, protectores solares, cuidado capilar, afeitado, alcoholes, curaciones, vitaminas y suplementos— se despachan a las 16 regiones de Chile mediante Starken y Blue Express.',
        },
        {
          question: '¿Emiten boleta electrónica válida para reembolso en Isapres y seguros complementarios?',
          answer:
            'Sí, cada compra presencial u online en Farmacias Vertical incluye su boleta electrónica tributaria detallada para que gestiones reembolsos según la cobertura de tu seguro de salud.',
        },
        {
          question: '¿Tienen beneficios para pacientes crónicos o familias en el Club Vertical?',
          answer:
            'Sí. Al inscribir tu RUT sin costo en el Club Bienestar Vertical accedes a descuentos preferenciales y seguimiento periódico de reposición para aliviar el gasto mensual de salud familiar.',
        },
      ]
    : [
        {
          question: `¿Para qué sirven exactamente los ${seed.focusLabel} de esta categoría?`,
          answer: `Están formulados para ${seed.purposeSummary}. Ayudan de forma directa frente a ${seed.specificProblem}, entregando resultados medibles cuando se integran de manera constante en tu rutina diaria.`,
        },
        {
          question: `¿Por qué me conviene comprar ${cleanLabel} en Farmacias Vertical y no en un marketplace informal?`,
          answer: `En Farmacias Vertical compras a una farmacia física chilena establecida con supervisión de Químico Farmacéutico. Eso garantiza productos 100% originales, sellados, lejos del calor o humedad que degradan activos delicados (como retinol, vitamina C o probióticos), y a precios justos bajo nuestro compromiso "Precios que alivian".`,
        },
        {
          question: `¿Qué marcas originales encuentro disponibles en ${cleanLabel}?`,
          answer: `Trabajamos con líneas reconocidas de alta rotación y respaldo clínico como ${seed.recommendedBrands}, todas abastecidas por distribuidores oficiales en Chile con número de lote y vencimiento al día.`,
        },
        {
          question: '¿Hacen envíos a regiones, zonas rurales y comunas de Chile donde no hay farmacias?',
          answer:
            'Sí, es uno de nuestros pilares GEO principales. Despachamos a las 16 regiones de Chile mediante Starken y Blue Express —tanto a domicilio como a agencia de retiro— acercando dermocosmética, higiene y suplementos originales a comunas y localidades sin cobertura de grandes cadenas.',
        },
        {
          question: `¿En cuánto tiempo veré resultados al usar estos ${seed.focusLabel}?`,
          answer:
            'El confort, hidratación y suavidad suelen percibirse desde las primeras aplicaciones, mientras que los cambios estructurales profundos (firmeza, reducción de arrugas, despigmentación de manchas o fortalecimiento capilar/nutricional) alcanzan su máximo beneficio clínico entre las 4 y 8 semanas de uso continuo.',
        },
        {
          question: '¿Puedo hacer mi pedido directo por WhatsApp si necesito ayuda para elegir?',
          answer:
            'Sí. Puedes agregar los productos a tu carro y finalizar con el botón "Enviar pedido por WhatsApp", o escribirnos directamente para que te orientemos según tu tipo de piel, edad o presupuesto antes de pagar.',
        },
        {
          question: '¿Son aptos para pieles sensibles o reactivas?',
          answer:
            'La gran mayoría de nuestras líneas dermocosméticas y de cuidado personal están testeadas dermatológicamente e incluyen opciones hipoalergénicas o sin alcohol irritante. Si inicias activos potentes como retinol o AHA, recomendamos introducirlos en noches alternas junto a fotoprotección FPS 50+.',
        },
        {
          question: '¿Cuánto cuesta el despacho y cómo funciona el retiro gratis en mesón?',
          answer:
            'El retiro en nuestro mesón presencial tiene costo $0. En la Región Metropolitana ofrecemos tarifa plana referencial con envío gratis en compras sobre $30.000 CLP, y hacia regiones enviamos vía Starken o Blue Express con seguimiento de orden.',
        },
        {
          question: '¿Qué medios de pago y facilidades ofrece Farmacias Vertical en Fase 1?',
          answer:
            'Puedes completar tu pedido online generando tu orden instantánea con RUT y elegir transferencia bancaria electrónica, coordinación de link de pago seguro o pago directo al retirar en mesón, recibiendo siempre tu comprobante descargable en PDF.',
        },
        {
          question: `¿Cómo aprovecho un mejor precio al armar mi rutina completa de ${cleanLabel}?`,
          answer:
            'Revisa nuestras etiquetas de descuento activo en catálogo, combina limpieza + tratamiento + protección en un mismo carro para superar el umbral de despacho gratuito RM o prorratear tu envío regional Starken/Blue Express, e inscribe tu RUT en Club Vertical para beneficios recurrentes.',
        },
      ];

  return {
    categoryPath,
    heading: `Guía especializada en ${cleanLabel}: para qué sirven y por qué comprar en Farmacias Vertical`,
    metaTitle: seed.metaTitle,
    metaDescription: `Compra ${cleanLabel} originales en Farmacias Vertical Chile (${productCount > 0 ? `${productCount} productos seleccionados` : 'catálogo verificado'}). Precios que alivian, respaldo de Químico Farmacéutico, pedido rápido por WhatsApp y despacho a todo Chile por Starken y Blue Express.`,
    leadSummary: `Explora nuestra selección curada de ${seed.focusLabel} diseñada para ${seed.purposeSummary}, respaldada por almacenamiento farmacéutico certificado y precios transparentes en pesos chilenos.`,
    whatTheyDoTitle: `¿Para qué sirven los ${seed.focusLabel} y cómo actúan?`,
    whatTheyDoParagraphs: [seed.mechanismParagraph, seed.routineParagraph],
    keyActives: seed.actives,
    whyBuyBullets: [
      {
        title: 'Autenticidad de farmacia establecida',
        detail: `Productos 100% originales (${seed.recommendedBrands}) conservados bajo estándar sanitario y supervisión de Químico Farmacéutico.`,
      },
      {
        title: 'Precios que alivian tu rutina mensual',
        detail:
          'Estructura comercial eficiente pensada para que sostener tu tratamiento dermocosmético o de bienestar sea realmente accesible.',
      },
      {
        title: 'Compra ágil online o asistida por WhatsApp',
        detail:
          'Arma tu carro en segundos, genera tu comprobante con RUT y coordina al instante por WhatsApp o retiro gratis en mesón.',
      },
    ],
    geoCoverageParagraph:
      'Despachamos desde nuestra farmacia hacia las 16 regiones de Chile —desde Arica y Parinacota, Antofagasta, Valparaíso y Región Metropolitana hasta Maule, Biobío, Araucanía, Los Lagos, Aysén y Magallanes— operando última milla con Starken y Blue Express para abastecer también a comunas rurales y localidades sin acceso cercano a farmacias.',
    faqs,
  };
}
