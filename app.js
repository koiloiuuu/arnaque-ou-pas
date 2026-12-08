const input = document.querySelector('#message-input');
const count = document.querySelector('#character-count');
const result = document.querySelector('#result');
const examples = {
  parcel: 'Votre colis est bloqué faute de paiement. Réglez 1,99 € sous 2 heures pour éviter le retour : https://suivi-laposte-colis.com/paie',
  account: 'ALERTE SÉCURITÉ : votre compte bancaire sera suspendu aujourd’hui. Confirmez immédiatement votre mot de passe et vos coordonnées bancaires : https://banque-verification-client.net',
  ordinary: 'Bonjour, notre rendez-vous est confirmé demain à 14 h au cabinet. Vous pouvez nous appeler au numéro habituel si besoin.'
};

const patterns = [
  { re: /\b(immédiatement|immediatement|urgent|urgence|sous\s+\d+\s*(?:h|heures?|minutes?)|derni[eè]re\s+chance|aujourd'hui|dans\s+\d+\s*(?:h|heures?))\b/i, text: 'Le message vous presse ou impose un délai court. L’urgence artificielle pousse souvent à agir sans vérifier.' },
  { re: /\b(mot\s+de\s+passe|identifiants?|coordonn[eé]es?\s+bancaires?|num[eé]ro\s+de\s+carte|cryptogramme|code\s+(?:de\s+)?v[eé]rification|confirmez?\s+votre\s+compte|v[eé]rifiez?\s+votre\s+identit[eé])\b/i, text: 'Le texte évoque des mots de passe, des coordonnées bancaires ou des codes. Ne les communiquez jamais depuis un lien reçu dans un message.' },
  { re: /\b(payer|paiement|r[eé]glez?|frais?\s+de\s+livraison|remboursement|virement|amende|somme\s+de|€|euros?)\b/i, text: 'Le message demande ou évoque un paiement. Vérifiez la demande directement auprès de l’organisme, par ses canaux officiels.' },
  { re: /\b(compte\s+(?:sera\s+)?(?:bloqu[eé]|suspendu|ferm[eé])|perdre\s+acc[eè]s|suspension|derni[eè]re\s+tentative|action\s+requise)\b/i, text: 'Le message menace de bloquer un compte ou exige une action. Une menace pressante mérite une vérification indépendante.' },
  { re: /\b(gagn[eé]|gagnant|cadeau\s+gratuit|r[eé]compense|offre\s+exceptionnelle|lotterie|vous\s+avez\s+[eé]t[eé]\s+s[eé]lectionn[eé])\b/i, text: 'Une récompense inattendue est annoncée. Méfiez-vous des offres qui demandent ensuite des frais ou des informations personnelles.' },
  { re: /\b(pi[eè]ce\s+jointe|facture\.pdf|ouvrez?\s+(?:le\s+)?fichier|document\s+joint)\b/i, text: 'Le message mentionne une pièce jointe ou un fichier inattendu. Ne l’ouvrez pas avant d’avoir vérifié l’expéditeur.' }
];

const knownBrands = [
  { re: /\b(?:la\s+poste|laposte|colissimo)\b/i, domains: ['laposte.fr', 'laposte.net', 'colissimo.fr'] },
  { re: /\b(?:ameli|assurance\s+maladie)\b/i, domains: ['ameli.fr'] },
  { re: /\b(?:impots?\.gouv|imp[oô]ts(?:\.gouv\.fr)?)\b/i, domains: ['impots.gouv.fr'] },
  { re: /\b(?:paypal)\b/i, domains: ['paypal.com'] },
  { re: /\b(?:amazon)\b/i, domains: ['amazon.fr', 'amazon.com'] },
  { re: /\b(?:banque|conseiller\s+bancaire)\b/i, domains: [] },
  { re: /\b(?:caf)\b/i, domains: ['caf.fr'] },
  { re: /\b(?:edf)\b/i, domains: ['edf.fr'] },
  { re: /\b(?:chronopost)\b/i, domains: ['chronopost.fr'] }
];

function extractUrls(text) {
  const found = text.match(/(?:https?:\/\/|www\.)[^\s<>()\[\]{}"']+|\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:fr|com|net|org|gouv|io|co|eu|info|xyz)(?:\/[^\s<>()\[\]{}"']*)?/gi) || [];
  return [...new Set(found.map(value => value.replace(/[.,!?;:]+$/, '')))];
}

function hostnameOf(value) {
  try { return new URL(value.startsWith('www.') ? `https://${value}` : value.includes('://') ? value : `https://${value}`).hostname.toLowerCase(); }
  catch { return ''; }
}

function analyze(text) {
  const signals = [];
  for (const pattern of patterns) if (pattern.re.test(text)) signals.push(pattern.text);

  const urls = extractUrls(text);
  if (urls.length) {
    signals.push('Le message contient un lien. Sa présence seule ne prouve pas une fraude : vérifiez le nom de domaine sans cliquer et ouvrez le site officiel vous-même.');
    const hosts = urls.map(hostnameOf).filter(Boolean);
    if (hosts.some(host => /(^|\.)(bit\.ly|tinyurl\.com|t\.co|is\.gd|rb\.gy|cutt\.ly)$/.test(host))) {
      signals.push('Un raccourcisseur de lien masque la destination réelle. N’ouvrez pas le lien si vous ne pouvez pas confirmer sa provenance.');
    }
    if (hosts.some(host => /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.includes('xn--'))) {
      signals.push('L’adresse contient un format inhabituel (adresse IP ou nom international encodé). Vérifiez-la par un autre canal.');
    }
    for (const brand of knownBrands) {
      if (!brand.re.test(text)) continue;
      const domainMatches = brand.domains.length === 0
        ? hosts.some(host => !['gouv.fr', 'service-public.fr', 'cybermalveillance.gouv.fr'].some(domain => host === domain || host.endsWith(`.${domain}`)))
        : hosts.some(host => brand.domains.some(domain => host === domain || host.endsWith(`.${domain}`)));
      if (!domainMatches) {
        signals.push('Le nom d’un organisme connu apparaît, mais aucun domaine officiel correspondant n’a été repéré dans le message. Une usurpation est possible.');
        break;
      }
    }
  }

  if (!signals.length) signals.push('Aucun des signaux simples recherchés n’a été trouvé. Un message frauduleux peut toutefois sembler tout à fait ordinaire.');
  return signals;
}

function showResult() {
  const text = input.value.trim();
  if (!text) {
    input.focus();
    document.querySelector('#privacy-caption').textContent = 'Collez un message pour lancer l’analyse.';
    return;
  }
  const signals = analyze(text);
  const positives = signals.filter(signal => !signal.startsWith('Aucun'));
  const isHigh = positives.length >= 3 || (positives.length >= 2 && /coordonnées bancaires|mots de passe|coordonn[eé]es? bancaires|codes/.test(positives.join(' ')));
  const level = isHigh ? 'high' : positives.length ? 'medium' : 'low';
  const heading = isHigh ? 'Plusieurs signaux suspects' : positives.length ? 'Quelques points à vérifier' : 'Peu de signaux repérés';
  const summary = isHigh
    ? 'Plusieurs éléments du texte méritent votre attention. Ne cliquez pas et ne transmettez aucune information.'
    : positives.length
      ? 'Un ou plusieurs éléments méritent une vérification indépendante avant toute action.'
      : 'L’analyse n’a pas trouvé de signal courant. Cela ne garantit pas que le message est fiable.';

  document.querySelector('#result-title').textContent = heading;
  document.querySelector('#result-summary').textContent = summary;
  document.querySelector('#result-mark').textContent = isHigh ? '!' : positives.length ? '·' : '✓';
  const list = document.querySelector('#signals-list');
  list.replaceChildren();
  for (const signal of signals) {
    const item = document.createElement('li');
    item.textContent = signal;
    list.append(item);
  }
  result.dataset.level = level;
  result.hidden = false;
  result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

input.addEventListener('input', () => {
  count.textContent = `${input.value.length.toLocaleString('fr-FR')} / 5 000`;
  document.querySelector('#privacy-caption').textContent = 'Rien ne quitte cette page.';
});
document.querySelector('#analyze-button').addEventListener('click', showResult);
document.querySelector('#clear-button').addEventListener('click', () => {
  input.value = '';
  count.textContent = '0 / 5 000';
  document.querySelector('#privacy-caption').textContent = 'Rien ne quitte cette page.';
  result.hidden = true;
  input.focus();
});
document.querySelectorAll('.example-chip').forEach(button => button.addEventListener('click', () => {
  input.value = examples[button.dataset.example];
  input.dispatchEvent(new Event('input'));
  input.focus();
}));
