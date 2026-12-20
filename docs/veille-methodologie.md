# Méthodologie de veille : l'hameçonnage (BTS SIO SISR)

**Sujet :** l'hameçonnage et ses quatre canaux : e-mail (phishing), SMS (smishing), appel (vishing) et QR code (quishing).

**Pourquoi ce sujet :** j'ai animé des sessions de sensibilisation sur ces quatre canaux en entreprise. La veille me sert à garder mes exemples à jour.

## Sources
- [Cybermalveillance.gouv.fr, fiche réflexe hameçonnage](https://www.cybermalveillance.gouv.fr/medias/2026/02/260129_FicheReflexe_Hameconnage.pdf) (lecture manuelle)
- [economie.gouv.fr, comment se prémunir contre l'hameçonnage](https://www.economie.gouv.fr/particuliers/numerique-et-cybersecurite/comment-se-premunir-contre-lhameconnage) (lecture manuelle)
- Flux automatiques : Google Actualités (requête hameçonnage), actualités du CERT-FR, actualités de Cybermalveillance.gouv.fr

## Collecte
Le script `scripts/maj_veille.py` lit les flux, garde les articles qui parlent d'hameçonnage et les classe par canal. L'action GitHub `.github/workflows/veille-rss.yml` le lance toutes les six heures et met à jour `data/veille-phishing.json` et `data/veille-offline.js` (copie pour le mode hors ligne). Si une source tombe en panne, les anciennes données restent affichées.

## Analyse personnelle
Chaque semaine : lire les nouveaux articles, noter un exemple utile pour une prochaine session de sensibilisation, et vérifier que les numéros de signalement sont toujours valables.
