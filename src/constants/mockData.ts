export interface Article {
  id: string;
  emne: string;
  overskrift: string;
  resumé: string;
  baggrund: string;
}

export const allArticles: Article[] = [
  {
    id: '1',
    emne: 'Klima',
    overskrift: 'Danmark sætter nyt mål: Klimaneutral i 2045',
    resumé:
      'Regeringen præsenterede i dag en ny klimaplan, der rykker Danmarks mål om klimaneutralitet fem år frem. Planen indeholder massive investeringer i vindenergi, grøn brint og offentlig transport. Eksperter kalder det ambitiøst, men advarer om, at finansieringen fortsat er uklar. Oppositionen er splittet og kræver større byrdefordeling.',
    baggrund:
      'Danmark har siden 2019 haft et lovbundet mål om 70 pct. CO₂-reduktion i 2030. Den nye plan bygger på EU\'s Green Deal og en rapport fra Klimarådet, der i januar anbefalede hurtigere handling i transport- og landbrugssektoren.',
  },
  {
    id: '2',
    emne: 'Kultur',
    overskrift: 'Ny dansk film vinder hovedprisen ved Cannes',
    resumé:
      'Instruktøren Laura Kjær modtog Palme d\'Or for sin sort-hvide drama "Stilhed". Filmen, der handler om en kvinde, der vender tilbage til sin hjemby på Bornholm, blev hyldet af juryen som "et mesterværk af dansk filmkunst". Det er kun tredje gang i historien, at en dansk film vinder prisen. Distributionsaftaler er allerede på plads i 40 lande.',
    baggrund:
      'Cannes Film Festival er verdens mest prestigefyldte filmfestival og har siden 1946 uddelt Palme d\'Or. Danmark har tidligere vundet med "Babettes Gæstebud" (1988) og "Melancholia" (2011).',
  },
  {
    id: '3',
    emne: 'Politik',
    overskrift: 'Mette Frederiksen: Danmark sender soldater til Ukraine',
    resumé:
      'Statsminister Mette Frederiksen meddelte torsdag, at Danmark vil sende op til 500 soldater til Ukraine som en del af en europæisk fredsbevarende styrke. Beslutningen er truffet efter konsultationer med NATO og EU-partnere. Soldaterne forventes udstationeret i seks måneder med mulighed for forlængelse. Oppositionen støtter overordnet beslutningen, men efterlyser en bredere Folketing-debat.',
    baggrund:
      'Siden Ruslands invasion i 2022 har Danmark bidraget med over 10 mia. kr. til Ukraine i militær og humanitær hjælp. Den nye udstationering er en del af den europæiske "Réarmement"-plan, som Frankrig og Tyskland lancerede i marts.',
  },
  {
    id: '4',
    emne: 'Tech',
    overskrift: 'Dansk AI-startup opkøbt af Google for 4 mia. kr.',
    resumé:
      'Aarhus-virksomheden NordAI, der udvikler sprogsoftware til skandinaviske sprog, er blevet opkøbt af Google for knap fire milliarder kroner. Det er den største tech-exit i dansk historie. Grundlæggerne bag NordAI oplyser, at holdet fortsætter i Google DeepMind-afdelingen i København. Opkøbet er underlagt godkendelse fra EU\'s konkurrencemyndigheder.',
    baggrund:
      'NordAI blev grundlagt i 2021 af tre tidligere DTU-forskere og har siden udviklet en sprogmodel, der overgår GPT-4 på dansk, norsk og svensk ifølge uafhængige benchmarks.',
  },
  {
    id: '5',
    emne: 'Sport',
    overskrift: 'FC København til Champions League-finale for første gang',
    resumé:
      'FC København slog Manchester City ud i semifinalen og er for første gang i klubbens historie klar til Champions League-finalen. Kampen fandt sted på Parken foran 37.000 tilskuere, og det endte 2-1 efter forlænget spilletid. Finalen spilles i München om tre uger mod Real Madrid. Billetter til finalen er allerede udsolgt på Viagogo til priser over 15.000 kr.',
    baggrund:
      'FC København deltager for syvende gang i Champions League-gruppespillet siden 2000. Klubben har aldrig tidligere nået kvartfinalen, og sejren over Manchester City beskrives som "det største resultat i dansk klubfodbold nogensinde".',
  },
  {
    id: '6',
    emne: 'Økonomi',
    overskrift: 'Nationalbanken varsler rentenedsættelse til sommer',
    resumé:
      'Danmarks Nationalbank signalerede onsdag, at en rentenedsættelse kan komme allerede i august, hvis inflationen fortsætter med at falde. Inflationen ligger nu på 2,1 pct. – det laveste niveau siden 2020. Boligøkonomer vurderer, at en nedsættelse vil reducere en gennemsnitlig husejer-ydelse med op til 1.500 kr. om måneden. Aktiemarkederne reagerede positivt på nyheden.',
    baggrund:
      'Nationalbanken har siden 2022 hævet renten ni gange for at bekæmpe inflationen. Den nuværende udlånsrente er 4,1 pct., hvilket er det højeste niveau siden finanskrisen. ECB har allerede sænket renten to gange i 2025.',
  },
  {
    id: '7',
    emne: 'Udland',
    overskrift: 'Fredsforhandlinger i Gaza bryder sammen igen',
    resumé:
      'Forhandlingerne om en ny våbenhvile i Gaza kollapsede natten til torsdag, efter at Hamas trak sig fra aftaleteksten i sidste øjeblik. USA\'s udsending beskriver situationen som "dybt frustrerende". FN advarer om, at den humanitære situation i Gaza er "katastrofal" med over 1,2 mio. internt fordrevne. En ny forhandlingsrunde er planlagt til næste uge i Doha.',
    baggrund:
      'Konflikten i Gaza begyndte den 7. oktober 2023. Over 45.000 palæstinensere er ifølge Gazas sundhedsministerium omkommet siden da. Tre tidligere våbenhvileaftaler er brudt sammen over spørgsmålet om permanente israelske tilbagetrækning.',
  },
  {
    id: '8',
    emne: 'Videnskab',
    overskrift: 'Danske forskere opdager antibiotikum mod resistente bakterier',
    resumé:
      'Et hold fra Københavns Universitet har identificeret et nyt antibiotikum, der er effektivt mod MRSA og andre multiresistente bakterier. Opdagelsen, der er publiceret i Nature Medicine, bygger på et stof fra en nordgrønlandsk jordprøve. Kliniske tests forventes at begynde i 2027. Forskerne kalder det "det mest lovende fund i to årtier".',
    baggrund:
      'Antibiotikaresistens betegnes af WHO som en af de største trusler mod global sundhed. Hvert år dør ca. 700.000 mennesker på verdensplan af infektioner med resistente bakterier. Ingen nye antibiotikaklasser er godkendt til klinisk brug siden 1987.',
  },
];

export function getArticlesByTopics(topics: string[]): Article[] {
  if (topics.length === 0) return allArticles.slice(0, 3);
  const filtered = allArticles.filter((a) => topics.includes(a.emne));
  return filtered.length >= 3 ? filtered.slice(0, 3) : allArticles.slice(0, 3);
}
