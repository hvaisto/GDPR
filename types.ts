
export interface Message {
  role: 'user' | 'model';
  text: string;
}

export interface InterviewState {
  currentQuestionIndex: number;
  answers: Record<number, string>;
  isComplete: boolean;
  history: Message[];
}

export const INTERVIEW_QUESTIONS = [
  "Rekisterinpitäjä: Yrityksen nimi, y-tunnus, osoite, sähköposti ja puhelinnumero.",
  "Yhteyshenkilö: Kuka vastaa tietosuoja-asioista? (Nimi ja yhteystiedot, jos eri kuin yllä).",
  "Rekisterin nimi: Esim. 'Asiakasrekisteri', 'Markkinointirekisteri' tai 'Työnhakijarekisteri'.",
  "Henkilötietojen käsittelyn tarkoitus ja oikeusperuste: Miksi tietoja kerätään? (Esim. asiakassuhteen hoito, sopimus, suostumus, lakisääteinen velvoite).",
  "Rekisterin tietosisältö: Mitä tietoja tallennetaan? (Esim. nimi, osoite, tilaushistoria, IP-osoite).",
  "Säännönmukaiset tietolähteet: Mistä tiedot saadaan? (Esim. rekisteröidyltä itseltään, evästeet).",
  "Tietojen luovutukset ja siirrot: Luovutetaanko tietoja kolmansille osapuolille? Siirretäänkö tietoja EU:n tai ETA:n ulkopuolelle?",
  "Rekisterin suojauksen periaatteet: Miten tiedot on suojattu? (Esim. salasanat, palomuurit, lukitut tilat).",
  "Tietojen säilytysaika: Kuinka kauan tietoja säilytetään tai millä perusteella aika määräytyy?",
  "Automaattinen päätöksenteko: Tehdäänkö tiedoilla automaattista profilointia tai päätöksentekoa? (Kyllä/Ei)."
];
