# TanyKely — règles proposées du MVP

Ce document distingue les règles données par le cahier des charges des
propositions qui restent à valider. Les propositions ne sont pas des règles
définitives : le moteur ne doit pas être développé avant leur validation.

## 1. Règles déjà spécifiées

- Une partie locale réunit 2 à 4 joueurs.
- Le plateau compte 32 cases : 4 coins, 20 propriétés, 6 cases événement et
  2 cases taxe.
- Les 20 propriétés sont réparties en 6 groupes inspirés des anciennes
  provinces, de tailles 4, 4, 3, 3, 3 et 3.
- Chaque joueur commence avec 1 500 000 Ar.
- Chaque passage par Départ rapporte 200 000 Ar.
- Un lancer utilise deux dés ; un double donne un tour supplémentaire.
- Une propriété disponible peut être achetée au prix affiché, sans enchères.
- Le loyer est doublé lorsque le propriétaire détient le groupe complet.
- Un groupe complet permet de construire jusqu'à 3 niveaux par propriété.
- En cas de dette, les constructions peuvent être revendues à la banque à
  50 % de leur coût. Si la dette ne peut pas être réglée, le joueur fait
  faillite et ses biens retournent à la banque.
- La partie s'arrête lorsqu'il ne reste qu'un joueur solvable ou après
  20 tours complets. Dans ce dernier cas, le joueur au patrimoine le plus élevé
  gagne.

## 2. Décisions ouvertes — propositions à valider

Tous les éléments ci-dessous sont des propositions de départ. Vous pouvez
valider l'ensemble, demander des changements par numéro de section ou fournir
vos propres règles.

### 2.1 Les quatre coins

| Position | Nom proposé | Effet proposé |
|---:|---|---|
| 0 | Départ | Case initiale. Le joueur reçoit 200 000 Ar lorsqu'il la franchit dans le sens horaire ou y arrive après un déplacement direct. Un déplacement en arrière ne déclenche pas la prime. Pas de prime au début de la partie. |
| 8 | Halte | Aucun effet ; le joueur peut s'y arrêter sans payer. |
| 16 | Repos | Aucun effet. |
| 24 | Invitation au voyage | Piocher et résoudre une carte événement. Un déplacement provoqué par cette carte ne déclenche pas une seconde pioche. |

### 2.2 Ordre proposé des 32 cases

L'ordre part de Départ et suit le plateau dans le sens horaire. Les numéros
servent d'identifiants de cases.

| Nº | Case | Type / groupe |
|---:|---|---|
| 0 | Départ | Coin |
| 1 | Antananarivo | Propriété — Antananarivo |
| 2 | Antsirabe | Propriété — Antananarivo |
| 3 | Événement | Pioche |
| 4 | Miarinarivo | Propriété — Antananarivo |
| 5 | Tsiroanomandidy | Propriété — Antananarivo |
| 6 | Taxe de marché | Taxe — 50 000 Ar proposés |
| 7 | Antsiranana | Propriété — Antsiranana |
| 8 | Halte | Coin |
| 9 | Nosy Be | Propriété — Antsiranana |
| 10 | Ambilobe | Propriété — Antsiranana |
| 11 | Événement | Pioche |
| 12 | Sambava | Propriété — Antsiranana |
| 13 | Fianarantsoa | Propriété — Fianarantsoa |
| 14 | Ambositra | Propriété — Fianarantsoa |
| 15 | Contribution locale | Taxe — 100 000 Ar proposés |
| 16 | Repos | Coin |
| 17 | Manakara | Propriété — Fianarantsoa |
| 18 | Mahajanga | Propriété — Mahajanga |
| 19 | Maevatanana | Propriété — Mahajanga |
| 20 | Événement | Pioche |
| 21 | Marovoay | Propriété — Mahajanga |
| 22 | Toamasina | Propriété — Toamasina |
| 23 | Moramanga | Propriété — Toamasina |
| 24 | Invitation au voyage | Coin |
| 25 | Événement | Pioche |
| 26 | Fenoarivo Atsinanana | Propriété — Toamasina |
| 27 | Toliara | Propriété — Toliara |
| 28 | Morondava | Propriété — Toliara |
| 29 | Taolagnaro | Propriété — Toliara |
| 30 | Événement | Pioche |
| 31 | Événement | Pioche |

Cette proposition comprend bien 20 propriétés, 6 cases événement, 2 cases taxe
et 4 coins. Les membres d'un même groupe peuvent être séparés sur le parcours ;
leur appartenance est déterminée par le groupe indiqué, pas par leur
positionnement côte à côte.

### 2.3 Propriétés, loyers et constructions

Les prix ci-dessous sont proposés en ariary. Le loyer de base est égal à 10 %
du prix d'achat. Chaque niveau de construction double le loyer de la propriété
par rapport au niveau précédent : niveau 0, 1, 2 ou 3. Le bonus de groupe
complet double le loyer obtenu, y compris celui d'une propriété construite.

| Groupe | Propriété | Prix proposé | Loyer de base proposé |
|---|---|---:|---:|
| Antananarivo | Antananarivo | 100 000 Ar | 10 000 Ar |
| Antananarivo | Antsirabe | 120 000 Ar | 12 000 Ar |
| Antananarivo | Miarinarivo | 140 000 Ar | 14 000 Ar |
| Antananarivo | Tsiroanomandidy | 160 000 Ar | 16 000 Ar |
| Antsiranana | Antsiranana | 180 000 Ar | 18 000 Ar |
| Antsiranana | Nosy Be | 200 000 Ar | 20 000 Ar |
| Antsiranana | Ambilobe | 220 000 Ar | 22 000 Ar |
| Antsiranana | Sambava | 240 000 Ar | 24 000 Ar |
| Fianarantsoa | Fianarantsoa | 260 000 Ar | 26 000 Ar |
| Fianarantsoa | Ambositra | 280 000 Ar | 28 000 Ar |
| Fianarantsoa | Manakara | 300 000 Ar | 30 000 Ar |
| Mahajanga | Mahajanga | 320 000 Ar | 32 000 Ar |
| Mahajanga | Maevatanana | 340 000 Ar | 34 000 Ar |
| Mahajanga | Marovoay | 360 000 Ar | 36 000 Ar |
| Toamasina | Toamasina | 380 000 Ar | 38 000 Ar |
| Toamasina | Moramanga | 400 000 Ar | 40 000 Ar |
| Toamasina | Fenoarivo Atsinanana | 420 000 Ar | 42 000 Ar |
| Toliara | Toliara | 440 000 Ar | 44 000 Ar |
| Toliara | Morondava | 460 000 Ar | 46 000 Ar |
| Toliara | Taolagnaro | 480 000 Ar | 48 000 Ar |

Le coût proposé de chaque niveau de construction est le même pour toutes les
propriétés d'un groupe :

| Groupe | Coût proposé par niveau |
|---|---:|
| Antananarivo | 50 000 Ar |
| Antsiranana | 75 000 Ar |
| Fianarantsoa | 100 000 Ar |
| Mahajanga | 125 000 Ar |
| Toamasina | 150 000 Ar |
| Toliara | 175 000 Ar |

Chaque propriété peut recevoir jusqu'à 3 niveaux, dès que son propriétaire
détient tout le groupe. Il n'y a pas de règle de construction équilibrée entre
les propriétés du groupe dans cette proposition. L'achat d'une propriété
disponible est facultatif ; si le joueur refuse, elle reste à la banque, sans
enchère. Aucun joueur ne peut vendre une propriété à un autre joueur ni à la
banque dans cette proposition.

### 2.4 Taxes

- Case « Taxe de marché » : payer 50 000 Ar à la banque.
- Case « Contribution locale » : payer 100 000 Ar à la banque.
- Le paiement est dû une seule fois lors de l'arrivée sur la case.

### 2.5 Cartes événement

Proposition : un paquet de 8 cartes, mélangé avec le générateur aléatoire de la
partie. Lorsqu'il est épuisé, la défausse est mélangée pour former un nouveau
paquet.

| Carte proposée | Effet proposé |
|---|---|
| Bonne récolte | Recevoir 100 000 Ar de la banque. |
| Marché animé | Recevoir 50 000 Ar de la banque. |
| Contribution au village | Payer 50 000 Ar à la banque. |
| Réparations | Payer 25 000 Ar par niveau de construction possédé. |
| Retour au Départ | Aller sur Départ et recevoir 200 000 Ar. |
| Route vers Antsirabe | Avancer jusqu'à Antsirabe ; recevoir la prime de Départ si le déplacement le franchit, puis résoudre la propriété normalement. |
| Repos bien mérité | Aller directement sur Repos, sans autre effet. |
| Détour | Reculer de 3 cases et résoudre la case d'arrivée, sauf qu'une case événement atteinte ainsi ne déclenche pas une seconde pioche. |

Un déplacement causé par une carte applique la prime de Départ s'il franchit
Départ dans le sens horaire ou y conduit directement, comme la carte « Retour
au Départ ». Un déplacement en arrière ne déclenche pas la prime. Les effets de
destination sont résolus une fois, à l'exception de la pioche en chaîne
explicitement exclue ci-dessus.

### 2.6 Doubles successifs

Proposition : après la résolution complète d'un lancer double, le joueur rejoue.
Au troisième double consécutif pendant le même tour, il est envoyé directement
sur Repos ; son tour se termine sans résoudre la case Repos. Le compteur de
doubles repart à zéro au début du prochain tour.

### 2.7 Paiement, vente de constructions et faillite

Proposition d'ordre de résolution :

1. Si la trésorerie couvre le paiement, le montant est transféré au créancier
   (ou à la banque pour une taxe).
2. Sinon, le joueur peut vendre, un niveau à la fois, les constructions de son
   choix à la banque. Chaque niveau vendu rapporte 50 % de son coût initial.
   La vente ne transfère pas la propriété.
3. Dès qu'il a assez d'argent, le joueur règle intégralement la dette.
4. S'il ne peut pas ou ne veut pas réunir le montant, il fait faillite. Son
   argent restant est versé au créancier, dans la limite de la somme due, ou
   revient à la banque si la dette lui était due. Toutes ses propriétés et
   constructions retournent à la banque ; le solde impayé est annulé.

Le solde ne devient jamais négatif. Un joueur en faillite est retiré de l'ordre
de jeu. Cette proposition ne permet pas de vendre des propriétés pour éviter
une faillite.

### 2.8 Tours complets, fin de partie et patrimoine

- Un tour complet de table correspond à un tour de chacun des joueurs qui
  étaient solvables au début de ce cycle. Les doubles supplémentaires restent
  dans le tour du même joueur. Un joueur éliminé avant son tour est simplement
  ignoré.
- À la fin du 20e tour complet, la partie se termine après l'action et les
  éventuels doubles du dernier joueur de ce cycle. Si un seul joueur reste
  solvable avant cela, la partie s'arrête immédiatement.
- Patrimoine proposé : argent disponible + prix d'achat affiché de chaque
  propriété possédée + valeur de revente des constructions (50 % de leur coût
  initial par niveau).
- En cas d'égalité de patrimoine à la fin du 20e tour, départager dans cet
  ordre : trésorerie la plus élevée, puis nombre de propriétés, puis nombre de
  groupes complets. Si l'égalité persiste, les joueurs sont co-vainqueurs.

## 3. Validation demandée

Merci de valider les propositions telles quelles ou d'indiquer les numéros et
valeurs à modifier. La prochaine étape — le moteur de jeu — ne commencera
qu'après votre accord sur ces règles.
