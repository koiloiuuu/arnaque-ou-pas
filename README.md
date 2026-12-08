# Arnaque ou Pas ?

Une petite application web de sensibilisation qui repère des indices fréquents dans un SMS ou un e-mail suspect.

## Utiliser

Ouvrir `index.html` dans un navigateur. Collez ou saisissez un texte, puis choisissez **Analyser le message**. Trois exemples permettent de découvrir l’outil.

## Vie privée et limites

L’analyse s’exécute dans le navigateur à partir de règles simples. Aucun texte n’est transmis à un serveur, envoyé à un service d’analyse ou conservé par l’application. Le site ne consulte pas la réputation des domaines et ne vérifie pas les liens. Évitez tout de même de coller des informations privées dans des outils en ligne.

Les résultats sont des pistes de vigilance, pas un diagnostic ni une preuve de fraude. Un message légitime peut contenir certains signaux et un message frauduleux peut ne présenter aucun des indices recherchés. HTTPS, une bonne orthographe ou un nom d’expéditeur connu ne garantissent pas qu’un message soit sûr.

## Sources officielles

- [Cybermalveillance.gouv.fr — Hameçonnage (phishing) : que faire ?](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing)
- [Service-Public.fr — Hameçonnage : comment le signaler ?](https://www.service-public.gouv.fr/particuliers/vosdroits/F34800)
- [17Cyber — Service d’aide et d’orientation](https://17cyber.gouv.fr/)
- [33700 — Signaler un SMS ou appel indésirable](https://www.33700.fr/)

Les conseils affichés sont une synthèse générale de ces ressources; ils ne remplacent pas leur diagnostic ni les instructions des organismes concernés. Vérifiez les coordonnées en passant vous-même par le site officiel.

## Publication

Site statique compatible avec GitHub Pages. Aucun backend, compte, analytique ni bibliothèque distante n’est requis.

## Transparence

**Projet vibe codé avec l’aide de ChatGPT.** Le concept, l’orientation et la validation finale appartiennent à la personne qui maintient le projet. Les règles de détection sont heuristiques et doivent être améliorées avec prudence.

## Licence

Code sous licence MIT. Voir [`LICENSE`](LICENSE).
