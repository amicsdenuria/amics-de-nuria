import {
  PrimaryPageHeroContent,
  PrimaryPageNavItem,
  TextBlock,
} from '../interfaces/primary-page-interfaces';

interface RutesItinerarisContent {
  nav: PrimaryPageNavItem[];
  home: {
    hero: PrimaryPageHeroContent;
    intro: TextBlock;
    guide: TextBlock & { cta: PrimaryPageNavItem };
    currentRoute: {
      title: string;
      description: string;
      subscriptionCTA: PrimaryPageNavItem;
    };
    sortidesEsperit: {
      title: string;
      description: string;
      sortidesEsperitCTA: PrimaryPageNavItem;
    };
    routes: {
      title: string;
      description: string;
    };
  };
}

const annualPilgrimage: PrimaryPageNavItem = {
  label: "Pelegrinatge d'enguany",
  href: '/rutes-itineraris#current-route',
};
const spiritOutings: PrimaryPageNavItem = {
  label: "Sortides amb l'Esperit",
  href: '/rutes-itineraris#sortides-esperit',
};

export const rutesItinerarisContent: RutesItinerarisContent = {
  nav: [annualPilgrimage, spiritOutings, { label: 'Altres pelegrinatges', href: '/rutes-itineraris#routes' }],

  home: {
    hero: {
      pretitle: 'Mou-te',
      title: 'Rutes i itineraris',
      subtitle: 'Camina amb el cor',
      description:
        'Espais on la bellesa natural esdevé lloc de silenci, pregària i trobada interior, i on el paisatge ajuda a obrir la mirada i a escoltar amb més profunditat la grandesa de la creació.',
      ctas: [
        { label: 'Totes les rutes', href: '/rutes-itineraris/rutes' },
        annualPilgrimage,
        spiritOutings,
      ],
      img: {
        src: '/hero-muntanya-nuria.webp',
        alt: 'Muntanyes de la vall de Núria',
        className: 'object-top',
      },
    },

    intro: {
      title: 'Camins que uneixen fe, natura i país',
      body: 'Corriols amagats, senders antics, camins rurals i vies de pelegrinatge que connecten pobles, ermites, santuaris i monestirs, testimonis vius d’una espiritualitat en mig de muntanyes, colls, valls i camps, que arrelada al territori explica la manera com les comunitats han habitat el país, han treballat la terra i han expressat la seva fe.',
    },

    guide: {
      title: 'Guia al pelegrinatge espiritual',
      body: 'Prepara el Camí de Llum cap a Núria, pel teu compte o en comunitat. La guia recull el sentit dels signes del pelegrinatge, pregàries per a cada etapa i orientacions per viure l’arribada al santuari.',
      cta: {
        label: 'Llegir la guia (PDF)',
        href: '/documents/guia-pelegrinatge-espiritual.pdf',
      },
    },

    currentRoute: {
      title: "Pelegrinatge d'enguany",
      description:
        "Pelegrinatge d'uns 170 km que cada agost fem plegats. Et convidem a formar part durant uns 10 dies d’aquesta experiència compartida i oberta a tothom que vulgui viure amb fe i comunitat el camí.",
      subscriptionCTA: {
        label: 'Inscriu-te',
        href: 'https://forms.gle/LwS3Gij8aa84gUNdA',
      },
    },

    sortidesEsperit: {
      title: "Sortides amb l'Esperit",
      description:
        "Si sents la crida, et convidem a compartir plegats les sortides d'un dia que organitzem alguns caps de setmana. Caminem a la llum de l'Evangeli, convertint el sender en un espai de pregària, silenci i paraula compartida.",
      sortidesEsperitCTA: {
        label: 'Altres Sortides',
        href: '/agenda/activitats?period=upcoming&type=sortida',
      },
    },

    routes: {
      title: 'Altres pelegrinatges',
      description:
        "Itineraris en diverses etapes per arribar a Núria, d'una manera diferent: pregària i silenci, paisatge i territori, memòria i identitat, des de diferents punts del país.",
    },
  },
};
