"use strict";

const warehouseTheory = {
  1: {
    rule: "L’entité juridique porte les opérations de l’entreprise. Le site regroupe des entrepôts, et chaque entrepôt contient des emplacements. Une plaque LP identifie une unité de manutention et son contenu. Son emplacement suit ses mouvements.",
    example: "Dans FR01, au site Ivry, WH-MAIN contient huit emplacements et WH-RETAIL en contient quatre. A-01-02 se lit comme une adresse dans WH-MAIN. La plaque LP-1002 identifie le contenant qui y est stocké au départ.",
    observe: "Passez de WH-MAIN à WH-RETAIL. Les emplacements et les palettes du plan changent avec le périmètre sélectionné.",
    diagnose: "Si une palette semble absente, vérifiez l’entrepôt actif et le code d’emplacement avant d’en rechercher la plaque LP.",
    question: "Après avoir déplacé LP-1002 vers A-01-01, quelle référence permet de retrouver la même palette ?",
    answer: "LP-1002 reste l’identifiant du contenant. L’adresse de stockage devient A-01-01.",
    source: ["Organisation et emplacements en WMS", "https://learn.microsoft.com/fr-fr/dynamics365/supply-chain/warehousing/warehouse-management-overview"]
  },
  2: {
    rule: "Le profil d’emplacement définit des règles de stockage, comme le suivi par plaque LP. Le statut d’inventaire indique si la quantité peut être utilisée. Une réservation engage des unités pour un besoin. Le stock réservable dépend de ces deux informations.",
    example: "À l’état initial, A-01-01 contient 120 unités de CAF-1KG sur LP-1001. Sans réservation, 120 unités sont réservables. Après blocage de la LP, le stock physique reste à 120 et le stock réservable de cette cellule passe à zéro.",
    observe: "Sélectionnez A-01-01 et bloquez LP-1001. La palette change de couleur. Comparez les valeurs « Stock physique » et « Stock réservable ».",
    diagnose: "Stockroom refuse le blocage si des unités de la LP sont déjà réservées. Pour tester la couleur et le recalcul, choisissez une palette disponible sans réservation.",
    question: "Une palette disponible contient 120 unités et 40 sont réservées. Combien d’unités restent réservables ?",
    answer: "80 unités restent réservables. Les 40 réservées font encore partie des 120 unités physiques.",
    source: ["Statuts d’inventaire et blocage", "https://learn.microsoft.com/fr-fr/dynamics365/supply-chain/inventory/inventory-statuses"]
  },
  3: {
    rule: "La réception enregistre l’arrivée physique d’une quantité sur une commande fournisseur. La plaque LP permet de suivre le contenant et ses articles. Le rangement est une étape suivante, créée si la réception et les règles de travail le prévoient.",
    example: "PO-1001 prévoit 150 unités de CAF-1KG. Sur une ligne intacte, réceptionner 20 unités laisse 130 unités à recevoir. Stockroom crée une LP de 20 unités sur RECEPTION et propose son rangement.",
    observe: "Validez 20 unités sur PO-1001. Repérez la nouvelle LP sur le quai RECEPTION, puis ouvrez le travail de rangement.",
    diagnose: "Si la ligne a disparu de la liste de réception, vérifiez le solde de la commande. Le sélecteur affiche les lignes qui ont encore une quantité à recevoir.",
    question: "Où chercher la LP juste après avoir confirmé la réception, avant l’exécution du travail ?",
    answer: "Au quai RECEPTION. L’adresse de destination du travail indique où la palette sera déposée après l’exécution du rangement.",
    source: ["Réception par plaque LP sur terminal mobile", "https://learn.microsoft.com/fr-fr/dynamics365/supply-chain/supply-chain-management-mobile-app/license-plate-receiving"]
  },
  4: {
    rule: "Un travail d’entrepôt contient un en-tête et des lignes d’exécution. Le modèle de travail définit les étapes, par exemple Pick puis Put. Les directives proposent les emplacements. La ligne Put d’une paire s’exécute après son Pick.",
    example: "Pour ranger une LP de 20 unités reçue sur RECEPTION, Stockroom montre deux segments. Pick retire les 20 unités du quai et les place en transit. Put dépose ces mêmes 20 unités à l’adresse proposée.",
    observe: "Confirmez Pick et observez la palette en transit. Confirmez Put et cliquez sur la cellule cible pour retrouver la même LP.",
    diagnose: "Si aucun travail n’est ouvert, réceptionnez d’abord un article ou lancez une vague. Si la destination est saturée, vérifiez sa capacité avant de confirmer le Put.",
    question: "À quel moment la palette figure-t-elle dans le stock physique de la cellule cible ?",
    answer: "Après la validation du Put. Une fois le Pick validé, elle figure encore dans le transit de Stockroom.",
    source: ["Modèles de travail et directives d’emplacement", "https://learn.microsoft.com/fr-fr/dynamics365/supply-chain/warehousing/control-warehouse-location-directives"]
  },
  5: {
    rule: "Une directive d’emplacement s’applique à un type de travail, comme Pick ou Put, dans un périmètre donné. La séquence détermine l’ordre d’évaluation. La destination dépend aussi de l’éligibilité de la cellule, de sa capacité et de ses règles de stockage.",
    example: "Sur les données initiales de WH-MAIN, le CAF-1KG est proposé en A-01-02 avec DIR-PUT-01 en tête. Placez DIR-PUT-02 en tête et la proposition passe à B-01-02 tant que la capacité et les règles de cette cellule le permettent.",
    observe: "Inversez la priorité des directives et suivez le changement de cible sur la carte. La simulation affiche la règle retenue et sa capacité disponible.",
    diagnose: "Si la cible reste identique, vérifiez l’article et l’espace disponible. La priorité s’applique uniquement aux destinations éligibles. Un travail déjà créé conserve sa destination.",
    question: "La directive 10 vise une zone pleine et la directive 20 propose une cellule compatible. Quelle règle peut retenir une destination ?",
    answer: "La directive 20 peut proposer une destination. La priorité de la règle 10 la fait évaluer en premier, mais aucune cellule de sa zone n’est éligible.",
    source: ["Séquences et actions des directives", "https://learn.microsoft.com/fr-fr/dynamics365/supply-chain/warehousing/create-location-directive"]
  },
  6: {
    rule: "La commande définit la demande client, l’expédition regroupe les lignes à livrer, et le chargement représente le transport. Le modèle de vague détermine les actions du traitement, par exemple l’allocation et la création du travail de prélèvement.",
    example: "WAV-001 contient l’expédition SHP-001 associée à SO-2001. Sur le stock initial, le traitement alloue 40 unités de CAF-1KG et 100 unités de GOB-12. Le passage au quai puis la confirmation d’expédition constituent les étapes suivantes.",
    observe: "Lancez WAV-001. Observez les réservations et le premier trajet Pick. Chaque Put amène les articles au quai EXPEDITION.",
    diagnose: "Si le travail porte sur une quantité inférieure à la commande, comparez le besoin avec le stock disponible après réservation. Recherchez les ruptures et les palettes bloquées.",
    question: "Une vague vient d’être traitée. Le camion a-t-il déjà quitté l’entrepôt ?",
    answer: "Le travail de préparation vient d’être généré. L’équipe doit encore exécuter les prélèvements et les déposes, puis confirmer le départ.",
    source: ["Création et traitement des vagues", "https://learn.microsoft.com/fr-fr/dynamics365/supply-chain/warehousing/wave-processing"]
  },
  7: {
    rule: "Le seuil Min déclenche le réapprovisionnement quand le stock évalué descend en dessous. Le seuil Max fixe le niveau cible. Dans D365, les seuils figurent dans un modèle de réapprovisionnement. Un emplacement de picking fixe permet de déterminer l’article à réapprovisionner même quand la case est vide.",
    example: "La règle Stockroom prévoit CAF-1KG en B-01-02, avec Min 20 et Max 80. À 15 unités disponibles, la cible demande 65 unités, sous réserve de la capacité physique et du stock disponible dans la réserve.",
    observe: "Comparez le niveau actuel au seuil Min, puis générez le travail. Suivez le trajet depuis la réserve et relevez le niveau de picking après le Put.",
    diagnose: "Si le travail n’est pas proposé, vérifiez le seuil, les réservations en réserve, la capacité de B-01-02 et l’existence d’un travail de réapprovisionnement déjà ouvert.",
    question: "À 20 unités, la règle de démonstration déclenche-t-elle un réapprovisionnement ?",
    answer: "Le niveau est exactement au seuil Min. La règle Stockroom déclenche un travail lorsqu’il descend en dessous de 20.",
    source: ["Paramétrer un réapprovisionnement Min/Max", "https://learn.microsoft.com/fr-fr/dynamics365/supply-chain/warehousing/tasks/set-up-min-max-replenishment-process"]
  },
  8: {
    rule: "L’inventaire tournant vérifie le stock physique par emplacement. L’écart correspond au stock compté moins le stock système. Dans D365, des écarts peuvent passer en revue selon les paramètres du comptage avant l’ajustement final.",
    example: "À l’état initial, A-01-01 contient 120 unités de CAF-1KG. Un comptage de 118 donne 118 − 120 = −2. Stockroom enregistre l’écart et affiche ensuite 118 unités physiques.",
    observe: "Sélectionnez A-01-01, choisissez CAF-1KG et saisissez 118 si le stock affiché est de 120. Le plan affiche « ÉCART −2 » et le journal conserve le détail.",
    diagnose: "Si le stock système a changé, utilisez sa valeur actuelle comme base. Vérifiez le SKU et l’emplacement avant de valider, et choisissez si possible un stock sans réservation pour le test.",
    question: "Le système indique 120 unités et vous en comptez 124. Quel écart enregistrer ?",
    answer: "Un écart de +4 unités. Le signe positif indique que le comptage dépasse le stock système.",
    source: ["Comptage tournant et revue des écarts", "https://learn.microsoft.com/fr-fr/dynamics365/supply-chain/warehousing/cycle-counting"]
  },
  9: {
    rule: "Les contrôles du terminal mobile dépendent de la configuration du flux. Ils peuvent vérifier que l’emplacement et la LP saisis correspondent à la ligne de travail. La confirmation d’expédition change le statut du chargement. La validation du bon de livraison est un traitement distinct dans D365.",
    example: "Si le Pick demande A-01-02 et LP-1002, saisissez d’abord A-01-01 avec la bonne LP pour voir le refus. Utilisez ensuite A-01-02 et la LP attendue. Stockroom n’avance à l’étape suivante qu’après une validation correcte.",
    observe: "Comparez le message « SCAN REFUSÉ » au résultat d’un scan correct. Après les Pick et Put requis, confirmez l’expédition et observez la sortie du stock de commande du quai.",
    diagnose: "Utilisez les codes affichés pour le travail en cours. Si « Confirmer l’expédition » manque, vérifiez les lignes Pick et Put de la commande et son statut de préparation.",
    question: "Ship Confirm valide le départ. Ce statut suffit-il à prouver que le bon de livraison a été validé ?",
    answer: "Vérifiez aussi le statut de validation du bon de livraison. Selon la configuration, le traitement peut être lancé automatiquement en arrière-plan après la confirmation du départ.",
    source: ["Confirmation d’expédition et validation du bon de livraison", "https://learn.microsoft.com/fr-fr/dynamics365/supply-chain/warehousing/outbound-load-handling"]
  }
};

function renderWarehouseTheory(lessonId, compact = false) {
  const lesson = getStockroomTheory(lessonId);
  if (!lesson) return "";
  const fields = [
    ["Règle WMS", lesson.rule],
    ["Exemple dans Stockroom", lesson.example],
    ...(compact ? [] : [["À observer dans le plan", lesson.observe]]),
    ["Si le résultat diffère", lesson.diagnose]
  ];
  const content = `<dl>${fields.map(([label, explanation]) =>
    `<div><dt>${warehouseHTML(label)}</dt><dd>${warehouseHTML(explanation)}</dd></div>`).join("")}</dl>
    ${compact ? "" : `<details class="warehouse-theory-check">
      <summary>${warehouseHTML(lesson.question)}</summary><p>${warehouseHTML(lesson.answer)}</p>
    </details>`}
    <p class="warehouse-theory-source"><a href="${warehouseHTML(lesson.source[1])}">Microsoft Learn · ${warehouseHTML(lesson.source[0])}</a></p>`;
  if (compact) return `<details class="warehouse-theory"><summary>Pourquoi et que vérifier ?</summary><div>${content}</div></details>`;
  return `<section class="warehouse-theory" aria-label="Théorie et exemple de la leçon">
    <h3>Comprendre la règle et ses effets</h3>${content}
  </section>`;
}
