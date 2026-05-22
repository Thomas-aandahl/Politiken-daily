import { NewsItem } from './rssParser';

const BAGGRUND: Record<string, string> = {
  Klima: 'Klimaforandringerne er en af vor tids største udfordringer. Siden Parisaftalen i 2015 har verdenssamfundet arbejdet på at begrænse den globale opvarmning til under 1,5 grader. Danmark har sat ambitiøse mål om klimaneutralitet og investerer massivt i vedvarende energi og grøn omstilling.',
  Kultur: 'Kulturen spiller en central rolle i det danske samfund og identitet. Staten bruger hvert år milliarder af kroner på at støtte kunst, film, musik og teater. Den danske kulturmodel bygger på en bred offentlig finansiering kombineret med kommercielle markeder.',
  Politik: 'Det danske folketing er en etkammerparlament med 179 sæder. Siden 2022 har en bred koalitionsregering styret landet under skiftende udfordringer. De politiske partier spænder fra venstrefløjen til højrefløjen, og flertallet dannes typisk af forhandlinger på tværs.',
  Tech: 'Teknologisektoren er i rivende udvikling og påvirker alle dele af samfundet. Kunstig intelligens, automatisering og digitalisering er blandt de vigtigste tendenser. Danmark rangerer konsekvent højt på internationale digitaliseringsindeks, men debatten om regulering og datasikkerhed er intens.',
  Sport: 'Dansk sport har en stærk tradition på internationalt niveau. Fodbold er den mest populære sportsgren, men Danmark har også markeret sig inden for håndbold, cykling og atletik. De nationale landshold samler millioner af danskere foran skærmene.',
  Økonomi: 'Den danske økonomi er en af verdens mest konkurrencedygtige med et stærkt velfærdssystem finansieret af høje skatter. Nationalbanken styrer pengepolitikken i tæt samspil med Den Europæiske Centralbank. Arbejdsmarkedet er præget af flexicurity-modellen.',
  Udland: 'Danmark er et aktivt medlem af både NATO og EU og spiller en rolle i internationale forhandlinger og fredsbevarende operationer. Udenrigspolitikken balancerer tætte bånd til USA og Europa med globale humanitære forpligtelser.',
  Videnskab: 'Danmarks universiteter og forskningsinstitutioner leverer verdensklasse-forskning inden for en række felter. Staten investerer betydeligt i forskning og innovation, og samarbejdet mellem offentlige institutioner og private virksomheder er tæt. Danmark har særligt stærke forskningsmiljøer inden for bioteknologi, klimavidenskab og fysik.',
};

export function buildArticleParams(item: NewsItem): Record<string, string> {
  const resumé = `${item.title}. Det bekræfter kilder tæt på sagen over for Politiken. Situationen udvikler sig fortsat, og Politikens journalister følger historien tæt. Eksperter vurderer, at begivenheden kan få mærkbare konsekvenser på kort og langt sigt – både herhjemme og internationalt. Politiken vender tilbage med den seneste udvikling.`;

  const baggrund = BAGGRUND[item.emne] ?? 'Historien er en del af Politikens løbende dækning af de vigtigste begivenheder i Danmark og verden. Politiken har siden 1884 dækket de afgørende historier med journalistisk grundighed og kritisk analyse.';

  return {
    id: item.link,
    emne: item.emne,
    overskrift: item.title,
    resumé,
    baggrund,
  };
}
