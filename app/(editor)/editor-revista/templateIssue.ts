import { newIssue, samplePhotos, templates } from './issue';
import type { Issue, MediaBlock, Photo, Section, TextBlock } from './issue';

type SampleImage = keyof typeof samplePhotos;
type TemplateBlock = Omit<TextBlock, 'id'> | Omit<MediaBlock, 'id'> | { kind: 'break' };
type TemplateSection = Pick<Section, 'kind' | 'title' | 'author' | 'intro'>
  & Partial<Pick<Section, 'columns' | 'featured'>>
  & { blocks: TemplateBlock[] };

function photo(src: SampleImage, y = 50): Photo {
  return { src, alt: samplePhotos[src], x: 50, y, fit: 'cover' };
}

function picture(src: SampleImage, caption: string, ratio: MediaBlock['ratio'] = 'landscape'): TemplateBlock {
  return { kind: 'image', ratio, photos: [photo(src)], caption };
}

function diptych(left: SampleImage, right: SampleImage, caption: string): TemplateBlock {
  return { kind: 'gallery', ratio: 'landscape', photos: [photo(left), photo(right)], caption };
}

function text(...paragraphs: string[]): TemplateBlock {
  return { kind: 'text', text: paragraphs.join('\n\n') };
}

export function templateIssue(id = crypto.randomUUID()): Issue {
  const sections: TemplateSection[] = [
    {
      kind: 'editorial',
      title: 'Tornar a mirar',
      author: 'La redacció',
      intro: 'Aquesta primavera seguim el rastre de l’aigua per tornar a llegir una vall que ens pensem que coneixem.',
      blocks: [
        text(
          'Hi ha matins en què, des de la riba, el santuari sembla tenir un segon edifici enfonsat al llac. Dura ben poc. Un cop de vent trenca el reflex i la paret torna a ser només pedra. Però aquells segons basten per fer-nos adonar que, fins i tot en un lloc conegut, encara podem mirar per primera vegada.',
          'Amb aquella disposició, seguim el camí des del primer torrent fins al llac. Ens hi acompanyen les persones amb qui compartim les pauses i, de tornada, les fotografies i les notes que ens ajuden a recordar-les.',
        ),
        picture('/hero-muntanya-nuria.webp', 'La llum passa de vessant a vessant abans d’arribar a la riba.'),
        { kind: 'quote', text: 'Una vall es coneix per allò que hi aprenem a mirar.' },
      ],
    },
    {
      kind: 'article',
      title: 'A peu d’aigua',
      author: 'Quadern de camí',
      intro: 'Una passejada a ritme de torrent, des de les primeres pedres humides fins a l’aigua quieta del llac.',
      featured: true,
      blocks: [
        text(
          'Abans de veure el torrent ja el sentim. Arriba per sota dels matolls amb una remor baixa i constant, que es fa més clara a cada revolt. A prop de l’aigua l’aire és més fred i la pedra té una lluentor fosca. L’ull, que fins aleshores buscava el pas següent, es posa a seguir les vores blanques de l’escuma.',
          'Fem la primera pausa al costat d’una roca que sobresurt com una petita illa. El corrent se separa a banda i banda, s’arremolina al darrere i torna a ajuntar-se. A terra hi ha tres fulles enganxades a la grava. De cop, el món que semblava tot de muntanyes immenses cap en un tros de riba que amb prou feines fa un pam.',
        ),
        picture('/santuari/creu-riba.webp', 'La Creu d’en Riba, amb els vessants de Núria al fons.'),
        { kind: 'heading', text: 'Les petites aturades' },
        text(
          'Quan tornem a caminar, les passes ja no tenen la mateixa pressa. Allà on abans hauríem vist un tram de pujada, ara distingim una clariana, una paret coberta de molsa i una ombra que es desplaça sobre el camí. De tant en tant ens girem per tornar a mirar un paisatge que ja hem deixat enrere.',
          'D’una aturada en surt una conversa sobre el temps. No pas sobre el rellotge: sobre el que triga a assecar-se una llosa al sol o a desaparèixer un núvol rere la carena. Caminem una bona estona sense afegir-hi res. La resposta és al mateix lloc que la pregunta.',
        ),
        { kind: 'break' },
        { kind: 'heading', text: 'A l’altra banda del reflex' },
        text(
          'El llac apareix quan ja gairebé ens hem oblidat de buscar-lo. La vista s’eixampla i el soroll del torrent recula. A una banda, els edificis dibuixen la línia més recta del paisatge. A l’altra, les herbes arrodoneixen el marge, que canvia de color tan bon punt hi passa l’ombra d’un núvol.',
          'Seguim la riba una estona. Mirat de gairell, el llac recull trossos de cel entremig de les muntanyes invertides. Algunes onades arriben senceres fins als nostres peus; unes altres es desfan quan troben un grup de joncs. Fem una fotografia i després deixem la càmera a la motxilla. Ara podem esperar els canvis sense haver-los d’enquadrar.',
        ),
        picture('/hero-santuari-nuria.webp', 'El santuari i els prats, vistos des de sobre del llac.', 'square'),
        { kind: 'heading', text: 'Què ens enduem' },
        text(
          'Quan toca marxar, cadascú recorda una cosa diferent. Una persona es queda amb la fredor del primer torrent; una altra, amb la ratlla clara que feia l’aigua a la vora. Jo hi afegiria la manera com han canviat les converses a mesura que ens anàvem aturant. Al final, el camí ha tingut tantes versions com persones el caminàvem.',
          'L’endemà, en obrir el quadern, hi trobem una sola paraula anotada a correcuita: lluentor. No sabríem dir si era la de la roca, la del llac o la del cel que s’aclaria. Potser l’apunt funciona precisament perquè les reuneix totes.',
        ),
      ],
    },
    {
      kind: 'report',
      title: 'La vall en sis mirades',
      author: 'Quadern fotogràfic',
      intro: 'Sis enquadraments per recórrer la distància entre el paisatge obert i el detall més proper.',
      featured: true,
      blocks: [
        picture('/hero-vall-nuria.webp', '01  El relleu es tanca al voltant del santuari, els prats i el llac.'),
        diptych('/santuari/vall-nuria-2.webp', '/santuari/basilica.webp', '02–03  De la profunditat de la vall a les línies rectes de la façana de la basílica.'),
        { kind: 'break' },
        picture('/santuari/via-crucis.webp', '04  Pedra treballada, formes irregulars i una filera d’arbres al darrere.'),
        diptych('/santuari/sant-gil.webp', '/santuari/llar-amadeu.webp', '05–06  La pedra de l’ermita i el color del vitrall, dues maneres de retenir la llum.'),
        text('El canvi d’escala és el fil del reportatge. Primer mirem d’on venim i cap on s’obre la vall. Després ens acostem prou per llegir les textures i veure d’on entra la llum.'),
      ],
    },
    {
      kind: 'article',
      title: 'Allò que guarda la pedra',
      author: 'Quadern de patrimoni',
      intro: 'Formes, eines i símbols que conviden a acostar-nos a les parets del santuari.',
      featured: true,
      blocks: [
        text(
          'De lluny, gairebé totes les parets fan el mateix efecte. Es tornen grises, contínues i una mica opaques. A tocar, en canvi, es poden resseguir els cantells de cada peça i la manera com encaixen les pedres. Del conjunt passem a les mans que el van alçar.',
          'Tres figures demanen una mirada més lenta: la creu, l’olla i la campana. Es poden reconèixer en una fotografia, però la pedra en canvia la lectura quan el sol entra de costat. L’ombra ressegueix el gravat i allò que semblava pla pren volum.',
        ),
        picture('/santuari/creu-olla-campana.webp', 'La creu, l’olla i la campana, en un detall del gravat a la pedra.', 'square'),
        { kind: 'heading', text: 'Del mur al vitrall' },
        text(
          'L’interior proposa una pausa diferent. El vitrall hi posa retalls de color i els canvia d’intensitat a mesura que el cel es cobreix. La pedra fa de marc a aquesta llum moguda, que ens obliga a fixar-nos tant en l’espai que trepitgem com en les figures que hi tenim davant.',
          'Quan tornem a sortir, ens sorprèn la claredat del prat. El patrimoni continua al mateix lloc. La mirada, després d’haver-se acostumat a veure detalls, reconeix ara també els canvis de color de l’herba i la textura dels vessants.',
        ),
      ],
    },
    {
      kind: 'poem',
      title: 'Riba de tarda',
      author: 'Espai poètic',
      intro: 'Un poema per llegir quan baixa el sol i l’aigua s’enfosqueix.',
      blocks: [
        picture('/santuari/vall-nuria-2.webp', 'Ombres de tarda sobre el llac de Núria.'),
        {
          kind: 'verse',
          text: 'Una ombra baixa pel prat,\ntroba l’aigua i s’hi atura.\nAl fil del marge, un brillant\nfa lloc a la nit futura.\n\nPleguem el mapa i el vent\nens en gira una cantonada.\nEl camí que deixem enrere\nens espera a l’altra albada.',
        },
      ],
    },
    {
      kind: 'article',
      title: 'Notes per a la pròxima pujada',
      author: 'El quadern dels lectors',
      intro: 'Tres maneres de guardar el record d’una sortida i reprendre’l la pròxima vegada.',
      blocks: [
        { kind: 'heading', text: 'Apunta una escena' },
        text('Escriu dues ratlles aquell mateix dia. Quina olor feia el lloc? Què senties quan vas deixar de caminar? Un detall precís t’ajudarà a recordar la resta quan tornis a obrir el quadern.'),
        { kind: 'heading', text: 'Torna al mateix enquadrament' },
        text('Tria una vista que et sigui fàcil de retrobar. Fes-ne una fotografia cada vegada que hi tornis i posa-hi la data. Vistes juntes, les imatges deixaran veure com ha canviat la llum, l’aigua o el color del vessant.'),
        picture('/santuari/creu-riba.webp', 'Un punt de vista per tornar a fotografiar en una altra estació.'),
        { kind: 'heading', text: 'Demana una altra versió' },
        text('Ensenya les teves notes a algú que fes la mateixa sortida. Potser es va fixar en el que tu vas passar per alt. Si poseu els dos records de costat, tindràs un punt de partida per al relat.'),
        { kind: 'quote', text: 'El record creix quan hi afegim els ulls d’algú altre.' },
      ],
    },
    {
      kind: 'notice',
      title: 'La vida de la revista',
      author: 'Amics de Núria',
      intro: 'Propostes per fer créixer el quadern de la vall entre totes les persones que el llegeixen.',
      blocks: [
        { kind: 'heading', text: 'Envieu-nos una fotografia' },
        text('Busquem imatges que expliquin un moment viscut a Núria. Feu-nos arribar una selecció breu, amb el lloc, l’any i l’autoria de cada fotografia. Una llegenda que situï l’escena ens ajuda a llegir-la amb els vostres ulls.'),
        { kind: 'heading', text: 'Compartiu un record' },
        text('Un passatge d’un dietari, una conversa recordada o una anècdota de camí poden obrir el pròxim quadern. Expliqueu-nos qui hi era, què hi feia i quin detall us ha quedat gravat.'),
        { kind: 'heading', text: 'Seguiu les activitats' },
        text('Podeu consultar les dates, els punts de trobada i la informació de cada sortida a l’agenda d’amicsdenuria.cat.'),
        diptych('/santuari/basilica.webp', '/santuari/sant-gil.webp', 'Dues parades per mirar el santuari a una altra escala.'),
      ],
    },
    {
      kind: 'article',
      title: 'Un moment de silenci',
      author: 'Quadern del santuari',
      intro: 'Una última aturada a dins del santuari, abans de tornar al camí.',
      columns: 1,
      blocks: [
        text(
          'A fora, el vent fa córrer l’aigua en petites ratlles. A dins, un cop la porta s’ha tancat, triguem una estona a acostumar-nos a la llum. Ens asseiem al fons i deixem que el soroll de les passes desaparegui sota la volta.',
          'Quan tornem a alçar els ulls, el vidre que protegeix la imatge recull reflexos de tot l’interior. Ens movem un pas i els reflexos canvien. La figura, quieta, continua al mateix lloc.',
        ),
        picture('/santuari/mare-de-deu-2.webp', 'La imatge de la Mare de Déu de Núria sota la campana de vidre.'),
        { kind: 'heading', text: 'Abans de tornar' },
        text('Sortim sense pressa. Des de la porta tornem a veure el prat i ens quedem un moment al llindar. A la llibreta hi afegim una darrera nota: recordar també les estones en què no passava res.'),
      ],
    },
    {
      kind: 'sponsor',
      title: 'Feu lloc a les vostres històries',
      author: 'Amb Amics de Núria',
      intro: 'Una invitació a participar en els pròxims números de Flor de Neu.',
      blocks: [
        picture('/hero-santuari-nuria.webp', 'El santuari, punt de trobada de molts dels relats de la revista.'),
        text(
          'Cada edició aplega fotografies, records i cròniques compartides per gent que coneix la vall de maneres diferents. Si teniu un text, un arxiu d’imatges o una proposta de col·laboració, ens agradarà saber d’on neix.',
          'Trobareu els canals de contacte i el catàleg de publicacions a amicsdenuria.cat.',
        ),
      ],
    },
  ];

  const issue = newIssue(id);
  return {
    ...issue,
    name: 'Plantilla · El fil de l’aigua',
    number: '08',
    period: 'Primavera 2026',
    theme: 'petroli',
    cover: {
      title: 'El fil de l’aigua',
      note: 'Camins, memòria i mirades des de la riba de Núria.',
      photo: photo('/santuari/vall-nuria-2.webp', 60),
    },
    credits: 'Edició i redacció · Amics de Núria\nImatges · Fons fotogràfic del web d’Amics de Núria\nEdició de mostra del taller de Flor de Neu',
    back: {
      ...issue.back,
      title: 'Fins a la pròxima pujada',
      text: 'Torneu amb temps per fer una parada més. Potser el millor record del camí us espera just allà.',
      photo: photo('/hero-vall-nuria.webp', 55),
    },
    sections: sections.map(({ blocks, ...section }, index) => {
      const sectionId = `${id}-${index + 1}`;
      return {
        ...section,
        id: sectionId,
        columns: section.columns ?? templates[section.kind].columns,
        featured: section.featured ?? false,
        blocks: blocks.map((block, blockIndex) => ({ ...block, id: `${sectionId}-${blockIndex + 1}` })),
      };
    }),
  };
}
