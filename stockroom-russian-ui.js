"use strict";

const stockroomRussianPhrases = stockroomPhraseTable(`
Stockroom — Mini WMS & Formation || Stockroom — тренажёр склада
Langue || Язык интерфейса
Stockroom - Retour à la formation || Stockroom — вернуться к обучению
Retour à la formation || Вернуться к обучению
Hiérarchie organisationnelle Dynamics 365 || Организационная структура Dynamics 365
Entité || Юрлицо
Site || Площадка
Entrepôt || Склад
Entrepôt actif || Активный склад
Agrandir / réduire la taille du texte || Изменить размер текста
Texte || Текст
Grand || Крупный
Compact || Компактный
Auto || Авто
Menu de navigation || Меню навигации
Menu || Меню
Fermer || Закрыть
Navigation principale || Основная навигация
Formation || Обучение
Entrepôt 3D || 3D-склад
Tableau de bord || Обзор
Réception || Приёмка
Travaux (Work) || Задания (Work)
Configuration WMS || Настройки WMS
Expédition || Отгрузка
Stock || Остатки
Inventaire || Инвентаризация
Formation Dynamics 365 WMS || Обучение Dynamics 365 WMS
Réinitialiser || Сбросить
Recommencer la formation || Начать обучение заново
Architecture D365 || Структура D365
Flux d'Entrepôt || Складские процессы
Ouvrir l'entrepôt 3D → || Открыть 3D-склад →
Pratiquer en 3D → || Практика в 3D →
Terminée || выполнено
À réaliser || к выполнению
Quiz : || Тест:
Réussi || пройден
En attente || Ожидает
En cours || В работе
Validée || Пройден
Explorer || Открыть
Félicitations ! Toutes les leçons sont validées. || Все уроки пройдены.
Comprendre la règle et ses effets || Разберём на примере
Théorie et exemple de la leçon || Теория и пример урока
Règle WMS || Как это работает
Exemple dans Stockroom || Пример в Stockroom
À observer dans le plan || Что проверить на плане
Si le résultat diffère || Если вышло иначе
Pourquoi et que vérifier ? || Что происходит и почему?
FONDEMENTS THÉORIQUES D365 || ТЕОРИЯ D365
1. Comprendre le concept en profondeur || 1. Как это работает
Cliquer pour dérouler || Нажмите, чтобы развернуть
2. Mission pratique sur le système || 2. Попробуйте сами
Mission accomplie || Задание выполнено
En attente d'action || Выполните задание
3. Question de validation théorique || 3. Проверьте себя
Excellente réponse ! || Верно!
Réponse incorrecte. || Ответ неверный.
Réessayer la question || Ответить ещё раз
Référentiel Bilingue Officiel Dynamics 365 Supply Chain Management || Словарь Dynamics 365 Supply Chain Management
▼ Déplier le dictionnaire || ▼ Развернуть словарь
▲ Replier le dictionnaire || ▲ Свернуть словарь
Le lexique bilingue de || Словарь из
26 termes officiels || 26 терминов
est replié pour alléger l'écran. || свёрнут.
Afficher le lexique complet (26 termes) → || Открыть словарь (26 терминов) →
Unités en stock || Единиц на складе
Total physique dans l'entrepôt || Физический остаток на складе
Taux d'occupation || Заполняемость
Rangements en attente || Ждут размещения
Mises en stock à confirmer || Требуется подтвердить размещение
Prélèvements en cours || Отбор в работе
Tâches de picking ouvertes || Открытые задания на отбор
Prêtes à expédier || Готовы к отгрузке
Commandes au statut Prélevé || Заказы, по которым завершён отбор
Plan de l'entrepôt & Taux de remplissage || План склада и заполняемость
Alerte visuelle dès 85% d'occupation || Подсветка от 85% заполнения
Quai || Док
Illimité || Без ограничения
Stock actuel sur le quai : || Остаток на доке:
unités || ед.
Emplacement vide. || Ячейка пуста.
Emplacement vide || Ячейка пуста
Occ.: || Занято:
Libre: || Свободно:
Derniers mouvements de stock || Последние операции с запасами
Historique en temps réel (8 derniers) || Последние восемь событий
Heure || Время
Événement || Событие
Commandes d'achat fournisseurs (Purchase Orders) || Заказы поставщикам (Purchase Orders)
Réceptionnez les livraisons des fournisseurs. La marchandise est d'abord déposée sur le quai de RÉCEPTION, puis le WMS génère automatiquement des tâches de rangement (putaway). || Примите поставку на доке RECEPTION. Затем WMS создаст задания на размещение.
Article || Товар
Commandé || Заказано
Reçu || Принято
Restant || Осталось
Action || Действие
Réceptionner || Принять
Tâches de rangement à exécuter (Putaway Tasks) || Задания на размещение (Putaway)
Déplacez les marchandises depuis le quai de RÉCEPTION vers leur emplacement de stockage cible. || Переместите товар с дока RECEPTION в указанную ячейку хранения.
ID Tâche || ID задания
Réf. PO || Заказ поставщику
SKU & Désignation || SKU и наименование
Quantité || Количество
Origine || Откуда
Emplacement Destination Cible || Куда
Ranger → || Разместить →
Vagues (Waves) || Волны (Waves)
créées || создано
Expéditions (Shipments) || Отгрузки (Shipments)
enregistrées || зарегистрировано
Chargements (Loads) || Грузы к перевозке
transporteurs || перевозчики
Prélèvements ouverts || Ждут отбора
en attente || в ожидании
+ Créer une nouvelle Vague (Wave) || + Создать волну
Dans Dynamics 365, le flux sortant suit un ordonnancement précis : || Исходящий процесс в Dynamics 365:
Commande client → Chargement (Load) → Expédition (Shipment) → Vague (Wave) → Travail de prélèvement (Pick Work) → Expédition (Ship Confirm) || Заказ клиента → загрузка (Load) → отправка (Shipment) → волна → задание на отбор → подтверждение отгрузки
Vagues de préparation (Waves) || Волны комплектации
Modèle : || Шаблон:
Entrepôt : || Склад:
Vague exécutée || Волна обработана
Expéditions incluses dans la vague : || Отправки в волне:
Tâches de prélèvement (Picking Tasks) || Задания на отбор (Pick)
Prélevez les articles dans les emplacements recommandés par le WMS et acheminez-les sur le quai d'EXPÉDITION. || Отберите товар из предложенных WMS ячеек и доставьте его на док EXPEDITION.
Commande (Ref) || Заказ
Emplacement Source || Ячейка отбора
Destination || Назначение
Confirmer le prélèvement → || Подтвердить отбор →
Lancé (En prép.) || На комплектации
Quantité demandée || Заказано
Disponibilité totale en rayon || Доступно в ячейках
État de la ligne || Статус строки
Alloué || Выделено
Ouvert || Открыт
Lancer la commande (Release) || Передать заказ на склад
En attente de lancement || Ожидает запуска
ID Expédition || ID отправки
Commande Ref || Заказ
Client Destinataire || Получатель
Chargement (Load) || Груз (Load)
Vague (Wave) || Волна (Wave)
Statut || Статус
ID Chargement || Номер груза
Transporteur (Carrier) || Перевозчик
Expéditions rattachées || Связанные отправки
Travaux Ouverts (Open) || Открытые задания
En cours (In progress) || В работе
prélèvement fait || отбор подтверждён
Clôturés (Closed) || Закрытые
terminés || завершено
Dans Dynamics 365, chaque mouvement physique est encadré par un || В Dynamics 365 физическое перемещение оформляется через
En-tête de travail (Work Header) || заголовок задания (Work Header)
associé à un modèle (Work Template). Les lignes fonctionnent toujours par paires ordonnées : le || связанный с шаблоном (Work Template). Сначала выполняется
Prélèvement (Pick) || Отбор (Pick)
doit impérativement être validé avant d'autoriser la || и только затем
Dépose (Put) || Размещение (Put)
Type de commande : || Тип заказа:
Tous les types || Все типы
Rangement PO (Achat) || Размещение по закупке (PO)
Prélèvement SO (Vente) || Отбор по заказу клиента (SO)
Réapprovisionnement || Пополнение
Statut du travail : || Статус задания:
Tous les statuts || Все статусы
Open (Ouvert) || Открыт (Open)
In progress (En cours) || В работе (In progress)
Closed (Clôturé) || Закрыт (Closed)
Vente (SO) || Продажа (SO)
Achat (PO) || Закупка (PO)
Réf : || Ссылка:
Ligne || Строка
Article (SKU) || Товар (SKU)
Qté || Кол-во
Plaque (LP) || Идентификатор LP
Emplacement || Ячейка
Action opérateur || Действие оператора
Prendre (Pick) → || Отобрать (Pick) →
Déposer (Put) → || Разместить (Put) →
En attente du Pick || Ожидает отбора
Terminé || Завершено
Validé || Подтверждено
Stock Physique Total || Физический остаток
Disponible à la vente || Доступно для продажи
Réservé (Commandes) || Отложено под заказы
Bloqué / Contrôle || Блокировка / контроль
Plaques (LP) Actives || Активные LP
palettes || палет
Réinitialiser les données de démo || Сбросить демонстрационные данные
Réinitialiser les données de l'entrepôt à l'état initial || Восстановить исходные данные склада
Stock disponible par dimensions D365 || Остатки с разбивкой по ячейкам и партиям
Dans Dynamics 365, le stock disponible (On-hand) est suivi selon 7 dimensions clés : || В Dynamics 365 остатки (On-hand) можно анализировать по следующим полям:
Article × Site × Entrepôt × Emplacement × License Plate (LP) × Lot × Statut d'inventaire || Товар × площадка × склад × ячейка × LP × партия × статус запаса
Tous les entrepôts || Все склады
WH-MAIN (Principal) || WH-MAIN (основной)
WH-RETAIL (Magasin) || WH-RETAIL (розница)
Statut d'inventaire : || Статус товара:
Disponible (Réservable) || Доступно (резервируется)
Bloqué (Qualité) || Заблокировано (контроль качества)
Quarantaine || Карантин
Lignes affichées : || Показано строк:
Plaque (License Plate) || Идентификатор LP
Lot & DLUO (FEFO) || Партия и срок годности (FEFO)
Physique || Физически
Réservé || В резерве
Disponible || Доступно
Bloqué || Заблокировано
Action Statut || Изменить статус
Bloquer || Заблокировать
Débloquer || Разблокировать
Sans lot || Без партии
Basculer le statut d'inventaire de cette plaque || Изменить статус запасов этой LP
Inventaire tournant (Cycle Counting) || Циклическая инвентаризация (Cycle Counting)
L'inventaire tournant consiste à compter un emplacement ciblé pour corriger les écarts éventuels sans interrompre l'activité de l'entrepôt. || Циклическая инвентаризация сверяет физический остаток в выбранной ячейке с учётным без остановки работы склада.
Sélectionner un emplacement à compter : || Выберите ячейку для пересчёта:
Désignation article || Название товара
Stock système || Остаток по системе
Comptage physique réel || Фактическое количество
Valider l'ajustement || Подтвердить корректировку
Déclarer un autre article dans cet emplacement || Добавить найденный в ячейке товар
Enregistrer découverte || Добавить найденный товар
Choisir un SKU || Выберите SKU
Quantité comptée || Пересчитано
Configuration Entrepôt WMS (D365 SCM Setup) || Настройки склада
Configurez le paramétrage logistique de Dynamics 365 : les || Настройки складской логистики Dynamics 365:
Directives d'emplacement (Location Directives) || Директивы ячеек (Location Directives)
dictent où ranger ou prélever la marchandise, tandis que les || определяют места размещения и отбора.
Profils || Профили
et || и
Zones || Зоны
encadrent les capacités et contraintes physiques. || задают физические ограничения и ёмкость.
Règles exécutées par ordre de séquence croissante. Vous pouvez modifier la priorité (Monter/Descendre) pour changer où va le rangement ! || Правила проверяются по возрастанию номера. Измените приоритет, чтобы проверить новое место размещения.
Séquence || Порядок
Nom de la directive || Название директивы
Type || Тип
Flux || Поток
Zone cible || Целевая зона
Stratégie || Стратегия
Explication générée || Объяснение
Priorité || Приоритет
Rangement Palettes Masse (BULK) || Размещение палет в резерве (BULK)
Rangement Picking Dynamique (PICK) || Размещение в зоне отбора (PICK)
Prélèvement Vente Zone Stockage (FEFO) || Отбор для продажи из зоны хранения (FEFO)
ConsolidateEmpty || Консолидация, затем свободная ячейка
▲ Haut || ▲ Выше
▼ Bas || ▼ Ниже
Augmenter la priorité || Повысить приоритет
Diminuer la priorité || Понизить приоритет
Modèles de travail (Work Templates) || Шаблоны заданий (Work Templates)
ID Modèle || ID шаблона
Nom du modèle || Название шаблона
Type d'ordre || Тип заказа
Étapes configurées || Настроенные шаги
Rangement Réception Achat || Размещение после приёмки
Prélèvement Expédition Vente || Отбор под отгрузку
Réapprovisionnement Picking || Пополнение зоны отбора
Profils d'emplacement (Location Profiles) || Профили ячеек (Location Profiles)
ID Profil || ID профиля
Désignation || Название
Articles mélangés || Разные товары в ячейке
Plaque LP requise || LP обязательна
Méthode de capacité || Метод расчёта ёмкости
Capacité max || Максимальная ёмкость
Quai Réception Docks || Док приёмки
Oui || Да
Oui (LP) || Да (LP)
Non || Нет
unlimited || Без ограничения
Rack Masse Palette || Палетный стеллаж резерва
quantity || По количеству
Alvéole Picking Dynamique || Ячейка динамического отбора
Quai Expédition Docks || Док отгрузки
Zones et Groupes de zones || Зоны и группы зон
Code Zone || Код зоны
Nom de la zone || Название зоны
Groupe de zones || Группа зон
Zone Réception Quai || Зона приёмки
Zone Réserve Palettes A || Палетный резерв A
Zone Picking Dynamique B || Зона отбора B
Zone Expédition Quai || Зона отгрузки
Café en grains 1 kg || Кофе в зёрнах, 1 кг
Chocolat en poudre 500 g || Шоколадный порошок, 500 г
Sirop Vanille 1 L || Ванильный сироп, 1 л
Lait d'Avoine 1 L || Овсяное молоко, 1 л
Gobelets Carton 12 oz || Картонные стаканы, 12 унций
Couvercles Gobelets 12 oz || Крышки для стаканов, 12 унций
Executed || Обработана
Released || Передана на склад
Open || Открыт
Created || Создана
Processing || Обрабатывается
Picked || Отобрано
Shipped || Отгружено
Closed || Закрыто
In progress || В работе
Cancelled || Отменено
open || Открыт
released || Передан на склад
picked || Отобрано
shipped || Отгружено
Exercice du cours || Упражнение
Plan et stock || План и остатки
Hiérarchie D365 || Структура D365
Statuts d'inventaire || Статусы запасов
Réception fournisseur || Приёмка от поставщика
Travaux Pick / Put || Забрать и поставить палету
Directives d'emplacement || Как WMS выбирает ячейку
Vagues et expédition || Собрать и отправить заказ
Réapprovisionnement Min/Max || Пополнение полки по Min/Max
Inventaire tournant || Циклическая инвентаризация
Terminal mobile et clôture || Проверка кодов и выезд
Plan interactif || Интерактивный план
Caméra || Камера
Tourner à gauche || Повернуть влево
Tourner à droite || Повернуть вправо
Vue initiale || Исходный вид
Dessus || Сверху
Vue du dessus || Вид сверху
Réduire le zoom || Уменьшить план
Agrandir le plan || Увеличить план
Chargement du plan 3D… || Загружается 3D-план…
Zones du plan || Зоны на плане
Réserve palettes || Палетный резерв
Picking || Отбор
Transit || Транзит
Zone || Зона
Profil || Профиль
Stock physique || На складе
Stock réservable || Можно зарезервировать
Plaques LP et stock || Палеты и остатки
Bloquer la LP || Заблокировать палету
Débloquer la LP || Разблокировать палету
Mettre en quarantaine || Поместить в карантин
Comparer le stock physique et réservable || Сколько лежит на складе и сколько можно взять
Bloquez une LP. La palette reste en place et change de couleur. || Заблокируйте палету и сравните остатки. На плане она сменит цвет.
Une nouvelle palette apparaît au quai || Новая палета появляется на доке
Validez une ligne de réception pour générer sa plaque LP. || Подтвердите строку приёмки, чтобы создать LP.
Prendre la palette || Отберите палету
Déposer la palette || Разместите палету
Le quai, le transit, puis le rangement || С дока на полку через транзит
Réceptionnez une palette pour tracer son trajet réel. || Примите палету и проследите, где она окажется после каждого шага.
La directive choisit le rangement || Куда предлагается поставить товар
Aucun emplacement proposé. || Подходящих ячеек нет.
Lancer une vague de préparation || Запустите волну комплектации
Préparer une commande à scanner || Подготовьте заказ для сканирования
La vague crée les prélèvements qui alimentent le quai d'expédition. || Волна создаёт задания на отбор с доставкой на док отгрузки.
Remplir le picking depuis la réserve || Пополните зону отбора из резерва
Sélectionnez WH-MAIN pour utiliser la règle Min/Max. || Выберите WH-MAIN, чтобы использовать правило Min/Max.
Compter le stock à un emplacement || Пересчитайте запас в ячейке
Emplacement à choisir || Выберите ячейку
Le comptage affiche l'écart et met le stock à jour. || Пересчёт покажет расхождение и обновит остаток.
PRENDRE || ОТОБРАТЬ
TRANSIT || ТРАНЗИТ
DÉPOSER || РАЗМЕСТИТЬ
PUIS DÉPOSER || ЗАТЕМ РАЗМЕСТИТЬ
RÉCEPTION || ПРИЁМКА
EXPÉDITION || ОТГРУЗКА
RÉSERVE || РЕЗЕРВ
PICKING || ОТБОР
PALETTES À CONTRÔLER || ПАЛЕТЫ НА ПРОВЕРКУ
QUAI DE RÉCEPTION || ДОК ПРИЁМКИ
1 / PRENDRE || 1 / ОТОБРАТЬ
2 / TRANSIT || 2 / ТРАНЗИТ
DÉPART || ИСТОЧНИК
EMPLACEMENT PROPOSÉ || ПРЕДЛОЖЕННАЯ ЯЧЕЙКА
QUAI D'EXPÉDITION || ДОК ОТГРУЗКИ
PICKING À REMPLIR || ПОПОЛНИТЬ ОТБОР
EMPLACEMENT À COMPTER || ЯЧЕЙКА ДЛЯ ПЕРЕСЧЁТА
CAMION EXPÉDIÉ || ГРУЗ ОТПРАВЛЕН
PICK VALIDÉ || ОТБОР ПОДТВЕРЖДЁН
PUT VALIDÉ || РАЗМЕЩЕНИЕ ПОДТВЕРЖДЕНО
SCAN REFUSÉ || СКАН НЕ ПРИНЯТ
DISPONIBLE || ДОСТУПНО
BLOQUÉ || ЗАБЛОКИРОВАНО
QUARANTAINE || КАРАНТИН
Dans le bandeau, basculez entre WH-MAIN et WH-RETAIL, puis choisissez un emplacement sur le plan. || Переключитесь между WH-MAIN и WH-RETAIL в шапке, затем выберите ячейку на плане.
Ranger la palette → || Разместить палету →
Aucun déplacement ouvert. || Открытых перемещений нет.
Réceptionner une palette → || Принять палету →
Article à simuler || Товар для примера
Descendre || Ниже
Monter || Выше
Commande et article || Заказ и товар
Aucune ligne de réception ouverte pour cet entrepôt. || Для этого склада нет открытых строк приёмки.
Travail ouvert || Открытое задание
Prendre (Pick) || Отобрать (Pick)
Déposer (Put) || Разместить (Put)
Confirmer le Pick || Подтвердить отбор
Confirmer le Put || Подтвердить размещение
Créer une vague || Создать волну
Lancer la vague || Запустить волну
Lancer la préparation || Начать сборку заказа
Ajouter à la vague || Добавить в волну
Sans chargement || Груз на рейс ещё не собран
Sans vague || Без волны
Confirmer l'expédition || Подтвердить отгрузку
Confirmer expédition (Ship Confirm) || Подтвердить отгрузку (Ship Confirm)
Aucun prélèvement ouvert. Lancez une vague ou une préparation client. || Нет открытых заданий на отбор. Запустите волну или комплектацию заказа.
Aucune expédition de démonstration pour cet entrepôt. || Для этого склада нет демонстрационных отправок.
Aucun seuil de réapprovisionnement pour cet entrepôt. Sélectionnez WH-MAIN. || Для этого склада нет порога пополнения. Выберите WH-MAIN.
Le seuil de déclenchement n'est pas atteint. || Запас ещё не опустился ниже минимума.
Générez le travail, puis déplacez le stock de la réserve au picking. || Создайте задание и перенесите товар из резерва в зону отбора.
Vérifiez la réserve et la capacité physique du picking. || Проверьте, остался ли товар в резерве и есть ли место на полке отбора.
Stock disponible pour le picking || Сколько товара можно взять с полки
Sélectionnez un emplacement de l'entrepôt à compter. || Выберите ячейку для пересчёта.
Comptage physique en || Пересчёт в ячейке
Valider le comptage || Подтвердить пересчёт
Code d'emplacement || Код ячейки
Code de la plaque LP || Код на палете (LP)
Valider le scan || Подтвердить сканирование
Opération confirmée. || Операция подтверждена.
Réception confirmée. Retrouvez la nouvelle LP sur le quai. || Приёмка подтверждена. Новая LP появилась на доке.
Priorité modifiée. Le plan affiche la nouvelle proposition. || Приоритет изменён. На плане показана новая ячейка.
Vague traitée. Les prélèvements sont disponibles. || Волна обработана. Задания на отбор доступны.
Expédition ajoutée à la vague. || Отправка добавлена в волну.
Commande lancée en préparation. || Заказ передан на комплектацию.
Travail de réapprovisionnement créé. || Создано задание на пополнение.
L'affichage du plan a échoué. Le sélecteur d'emplacements et les exercices restent disponibles. || Не удалось отрисовать план. Можно выбирать ячейки и выполнять упражнения в панели.
Ligne de travail introuvable. || Строка задания не найдена.
Le code d'emplacement scanné ne correspond pas à la ligne. || Код ячейки не совпадает с заданием.
La plaque LP scannée ne correspond pas à la ligne. || Код LP не совпадает с заданием.
Validez d'abord le prélèvement (Pick) correspondant. || Сначала подтвердите соответствующий отбор (Pick).
Quai de réception introuvable. || Док приёмки не найден.
Quai d'expédition introuvable. || Док отгрузки не найден.
Commande ou ligne introuvable. || Заказ или строка не найдены.
Quantité à réceptionner invalide ou commande déjà soldée. || Неверное количество для приёмки или заказ уже принят.
La commande doit être entièrement prélevée avant expédition. || Завершите отбор по заказу перед отгрузкой.
Le stock disponible est au-dessus du seuil de déclenchement. || Остаток ещё не опустился ниже порога пополнения.
Aucun seuil Min/Max pour cet entrepôt. || Для этого склада нет правила Min/Max.
Pas de réserve disponible ou de capacité pour ce réapprovisionnement. || Для пополнения не хватает запаса в резерве или места в ячейке.
Aucun écart constaté (le stock correspond exactement au comptage). || Расхождений нет. Остаток по системе совпадает с пересчётом.
Veuillez saisir un comptage valide (supérieur ou égal à 0). || Введите фактическое количество не меньше нуля.
Emplacement introuvable. || Ячейка не найдена.
Directive introuvable. || Директива не найдена.
La directive est déjà en bout de liste. || Директива уже стоит в конце списка.
Expédition introuvable. || Отправка не найдена.
Vague introuvable. || Волна не найдена.
Cette expédition n'est pas disponible pour cette vague. || Эту отправку нельзя добавить в выбранную волну.
Aucun modèle de vague pour cet entrepôt. || Для этого склада нет шаблона волны.
Voulez-vous vraiment réinitialiser votre progression pédagogique ? || Сбросить прогресс обучения?
Réinitialiser les données de l'entrepôt ? Votre progression de formation sera conservée. || Сбросить данные склада? Прогресс обучения сохранится.
La formation a été réinitialisée. Bon apprentissage ! || Прогресс обучения сброшен.
Les données de démonstration de l'entrepôt ont été réinitialisées. || Демонстрационные данные склада сброшены.
Mission pratique : || Практика:
Mission pratique : À réaliser • Quiz : || Практика: к выполнению · Тест:
Mission pratique : Terminée • Quiz : || Практика: выполнено · Тест:
• Quiz : || • Тест:
Aucune tâche de rangement en attente. Réceptionnez une commande d'achat ci-dessus pour générer des tâches. || Заданий на размещение нет. Примите товар по заказу поставщику, чтобы создать задание.
Aucun travail ne correspond aux filtres. Réceptionnez une commande d'achat ou lancez une commande client pour générer des travaux. || По этим фильтрам заданий нет. Примите поставку или запустите заказ клиента, чтобы создать задание.
Aucun prélèvement en attente. Lancez la préparation d'une commande client ou d'une vague ci-dessus pour générer des tâches. || Открытых отборов нет. Запустите комплектацию заказа или обработку волны.
Lancer la vague (Release & Create Work) || Запустить волну и создать задания
+ Ajouter expédition || + Добавить отправку
Expédié || Отгружено
Exploration || Просмотр
▲ Réduire || ▲ Свернуть
Voici le lexique technique exhaustif utilisé par les architectes de solutions, consultants et chefs d'exploitation Dynamics 365. Chaque concept est présenté avec sa terminologie officielle en français et son équivalent technique Microsoft en anglais : || В словаре приведены русские названия, определения и английские обозначения из Dynamics 365.
Architecture Pyramidale & Objets Métier Dynamics 365 || Организационная структура и объекты Dynamics 365
Dans Microsoft Dynamics 365 Supply Chain Management, la gestion d'entrepôt n'est pas un système isolé : elle est || Управление складом в Dynamics 365 Supply Chain Management
entièrement unifiée avec les modules de comptabilité générale, de vente, d'approvisionnement et de planification || связано с бухгалтерским учётом, продажами, закупками и планированием
. Voici comment s'organise l'arborescence des objets : || . Ниже показана структура складских объектов:
NIVEAU 1 : Entité juridique (Legal Entity / DataAreaId = 'FR01') || УРОВЕНЬ 1. Юридическое лицо (Legal Entity / DataAreaId = FR01)
Société mère détentrice des comptes comptables, déclarations fiscales et référentiel clients/fournisseurs. || Компания, от имени которой учитывают операции с клиентами и поставщиками.
└── NIVEAU 2 : Site logistique (InventSite = 'SITE-01' Ivry-sur-Seine) || └── УРОВЕНЬ 2. Площадка (InventSite = SITE-01, Ivry-sur-Seine)
Campus régional fédérant un ensemble d'installations physiques. || Площадка, объединяющая склады и другие объекты.
└── NIVEAU 3 : Entrepôt WMS (InventLocation = 'WH-MAIN') || └── УРОВЕНЬ 3. Склад WMS (InventLocation = WH-MAIN)
Bâtiment couvert activé pour les processus avancés WMS (directives, vagues, terminaux RF). || Склад с директивами, волнами и мобильным выполнением операций.
└── NIVEAU 4 : Emplacement (WMSLocation = 'A-01-01', Profil: PROF-BULK) || └── УРОВЕНЬ 4. Ячейка (WMSLocation = A-01-01, профиль PROF-BULK)
Alvéole tridimensionnelle physique (Allée A, Rack 01, Hauteur 01). Contrôlé par volume et poids. || Физический адрес: проход A, стеллаж 01, ярус 01. Ёмкость проверяется по настроенным правилам.
└── NIVEAU 5 : Plaque d'immatriculation (License Plate = 'LP-1001') || └── УРОВЕНЬ 5. Идентификатор грузовой единицы (License Plate = LP-1001)
Identifiant unitaire de contenant (palette/bac) hébergeant les articles, lots et quantités. || Идентификатор контейнера или палеты с товарами, партиями и количеством.
Les 7 Dimensions Clés du Stock On-hand || Семь ключевых разрезов учёта запасов
Dans la base SQL sous-jacente de D365 (tables || Таблицы складского учёта Dynamics 365, такие как
), il est rigoureusement impossible d'avoir une quantité orpheline. Chaque unité stockée est l'intersection exacte de 7 dimensions obligatoires : || , связывают количество с аналитиками. В учебной модели используются следующие поля:
Catégorie de dimension || Категория аналитики
Nom de la dimension || Аналитика
Code D365 || Поле D365
Rôle logistique & Impact || Назначение
Identification Produit || Идентификация товара
Numéro d'article (SKU) || Код товара (SKU)
Désigne le produit standardisé (ex: CAF-1KG, THE-VERT, CHO-500). || Идентифицирует товар, например CAF-1KG или CHO-500.
Dimensions de Stockage || Аналитики хранения
Centre géographique où se trouve le stock. || Географическая площадка, где находится запас.
Bâtiment logistique abritant le stock. || Склад, на котором учитывается товар.
Alvéole de stockage physique. || Физическая ячейка хранения.
Numéro unitaire de palette ou contenant pour les déplacements par lot. || Код палеты или контейнера для учёта перемещений.
Dimension de Suivi || Аналитика прослеживаемости
Numéro de lot & DLUO || Партия и срок годности
Traçabilité sanitaire garantissant la sortie chronologique par péremption (FEFO). || Позволяет отследить партию и учитывать ближайший срок годности по FEFO.
Dimension Qualité || Аналитика качества
Statut d'inventaire || Статус запаса
Gouverne l'allouabilité : Disponible (réservable), Bloqué ou Quarantaine. || Показывает доступность для операций: доступно, заблокировано или карантин.
Flux Entrant D365 (Inbound Flow : Commande Fournisseur → Rangement) || Приходный процесс D365: от заказа поставщику до размещения
1. PO Fournisseur || 1. Заказ поставщику (PO)
Purchase Order émis || Заказ оформлен
2. Enregistrement Quai || 2. Регистрация на доке
Quai RECEPTION + Génération LP || Док RECEPTION и создание LP
Résolution séquentielle (10, 20) || Проверка по порядку (10, 20)
4. Travail WT-PO-PUT || 4. Задание WT-PO-PUT
Pick quai → Put en réserve || Отбор на доке → размещение в резерве
Détail des transactions internes || Последовательность операций
: Lorsqu'un cariste valide la décharge, le stock passe d'abord au statut physique 'Arrivé' sur l'emplacement quai. Le modèle de travail || : после разгрузки поступившее количество регистрируется на доке. Шаблон задания
bloque la palette jusqu'à ce que la ligne || задаёт последовательность: сначала строка
(prise au quai) et la ligne || (отбор на доке), затем строка
(dépose en alvéole finale de réserve || (размещение в целевой ячейке резерва
) soient intégralement clôturées. || ). После подтверждения обеих строк работа завершена.
Flux Sortant D365 (Outbound Flow : Commande Client → Ship Confirm) || Исходящий процесс D365: от заказа клиента до отгрузки
1. Sales Order || 1. Заказ клиента (Sales Order)
Commande client || Заказ клиента
2. Vague (Wave) || 2. Волна (Wave)
Regroupement d'expéditions || Объединение отправок
3. Wave Execution || 3. Обработка волны
Allocation FEFO & Travaux || Выделение запаса по FEFO и создание заданий
4. Ship Confirm || 4. Подтверждение отгрузки
Sortie On-hand & Packing Slip || Отгрузка и оформление накладной
Traitement par lots et optimisation des tournées || Группировка заявок и маршрутов отбора
: L'intérêt d'une vague est d'agréger les besoins de dizaines de commandes clients. Plutôt que de visiter 5 fois l'allée A pour 5 clients différents, le WMS alloue les stocks au plus tôt (FEFO), consolide les prélèvements et guide le préparateur sur le chemin le plus court vers le quai d'expédition || : волна объединяет потребности нескольких заказов. WMS выделяет подходящие остатки и создаёт задания на отбор с последующей доставкой товаров на док
Gestion des Travaux WMS (D365 Work Management) || Складские задания
Gestion des flux de sortie (D365 Outbound Management) || Подготовка заказов и отгрузка
Sélectionner l'emplacement || Выберите ячейку
Priorités de rangement || Порядок правил размещения
Vagues || Волны
Commandes, expéditions et chargements || Заказы, отправки и загрузки
Gobelets carton 12 oz || Картонные стаканы, 12 унций
Couvercles gobelets 12 oz || Крышки для стаканов, 12 унций
Lait d'avoine 1 L || Овсяное молоко, 1 л
Sirop de vanille 1 L || Ванильный сироп, 1 л
Ligne de dépose introuvable. || Строка размещения не найдена.
Tâche introuvable ou déjà terminée. || Задание не найдено или уже выполнено.
Veuillez choisir un emplacement de destination pour ranger cet article. || Выберите ячейку, чтобы разместить товар.
Commande client introuvable. || Заказ клиента не найден.
Cette commande a déjà été lancée. || Заказ уже передан на склад.
Impossible d'ajouter à une vague déjà exécutée. || Нельзя добавить отправку в обработанную волну.
Tâche de prélèvement introuvable ou déjà terminée. || Задание на отбор не найдено или уже выполнено.
Nouvelle vague créée. || Новая волна создана.
Auto-tests : TOUS RÉUSSIS || Автотесты пройдены
Auto-tests : ÉCHEC || Есть ошибки в автотестах
`);

const stockroomRussianPatterns = [
  [/^(\d+ \/ \d+) validées \((\d+%)\)$/, "Пройдено $1 ($2)"],
  [/^Leçons & Pratique \((\d+)\)$/, "Уроки и практика ($1)"],
  [/^Dictionnaire \((\d+)\)$/, "Словарь ($1)"],
  [/^(\d+) termes$/, "$1 терминов"],
  [/^Lexique des termes clés \((\d+)\)$/, "Ключевые термины ($1)"],
  [/^Mission pratique :$/, "Практика:"],
  [/^• Quiz :$/, "• Тест:"],
  [/^Mission pratique : (À réaliser|Terminée) • Quiz : (En attente|Réussi)$/, (_, work, quiz) => `Практика: ${stockroomText(work)} · Тест: ${stockroomText(quiz).toLowerCase()}`],
  [/^Pratiquer en 3D · Leçon (\d+)$/, "Практика в 3D · Урок $1"],
  [/^Aller sur l'écran « (.+) » →$/, (_, tab) => `Открыть «${stockroomText(tab)}» →`],
  [/^(\d+)\. (.+)$/, (value, n, label) => {
    const translated = stockroomRussianPhrases.get(label);
    return translated ? `${n}. ${translated}` : value;
  }],
  [/^· (\d+) emplacements$/, "· Ячеек: $1"],
  [/^(\d+) emplacements · Changez d'entrepôt dans le bandeau\.$/, "Ячеек: $1. Переключите склад в шапке."],
  [/^Scanner (.+)$/, "Отсканируйте $1"],
  [/^(\d+) disponibles · Min (\d+) \/ Max (\d+)$/, "Доступно: $1 · Мин. $2 / макс. $3"],
  [/^(\d+) unités libres\.?$/, "Свободная ёмкость: $1 ед."],
  [/^proposé par (.+) · (\d+) unités libres\.$/, "Предложен по $1 · Свободно: $2 ед."],
  [/^(\d+) à recevoir$/, "к приёмке: $1 ед."],
  [/^(\d+) unités$/, "$1 ед."],
  [/^(\d+) réservées$/, "$1 в резерве"],
  [/^Générer le travail \((\d+) unités\)$/, "Создать задание ($1 ед.)"],
  [/^ÉCART ([+−-]?\d+(?:[.,]\d+)?)$/, "РАСХОЖДЕНИЕ $1"],
  [/^\((\d+)\)$/, "($1)"],
  [/^Vagues d'expédition \((\d+)\)$/, "Волны отгрузки ($1)"],
  [/^Expéditions \((\d+)\)$/, "Отправки ($1)"],
  [/^Commandes clients \((\d+)\)$/, "Заказы клиентов ($1)"],
  [/^Chargements \((\d+)\)$/, "Загрузки ($1)"],
  [/^Chargements \/ Transport \((\d+)\)$/, "Загрузки / перевозки ($1)"],
  [/^Modèles de travail \((\d+)\)$/, "Шаблоны заданий ($1)"],
  [/^Directives d'emplacement \((\d+)\)$/, "Директивы ячеек ($1)"],
  [/^Profils d'emplacement \((\d+)\)$/, "Профили ячеек ($1)"],
  [/^Zones & Groupes \((\d+)\)$/, "Зоны и группы ($1)"],
  [/^(\d+) expédition\(s\)$/, "Отправки: $1"],
  [/^(\d+) travail\(aux\)$/, "Задания: $1"],
  [/^(\d+) affichés$/, "Показано: $1"],
  [/^(\d+) en attente$/, "Ожидают: $1"],
  [/^(\d+) en stock$/, "В наличии: $1"],
  [/^Disponible (\d+)$/, "Доступно: $1"],
  [/^(\d+ \/ \d+) unités en rayon$/, "$1 ед. в ячейках"],
  [/^Stock actuel sur le quai :$/, "Остаток на доке:"],
  [/^Fournisseur : (.+)$/, "Поставщик: $1"],
  [/^Client : (.+)$/, "Клиент: $1"],
  [/^Expédition : (.+)$/, "Отправка: $1"],
  [/^Zone (ZONE-\w+)$/, "Зона $1"],
  [/^([A-Z0-9-]+) \(Zone (.+) - Capacité : (.+)\)$/, "$1 (зона $2, ёмкость: $3)"],
  [/^([A-Z0-9-]+) \(Espace libre : (.+)\)$/, "$1 (свободная ёмкость: $2)"],
  [/^DLUO: (.+)$/, "Срок годности: $1"],
  [/^Quantité à réceptionner pour (.+)$/, "Количество к приёмке: $1"],
  [/^Destination pour la tâche (.+)$/, "Назначение для задания $1"],
  [/^Comptage pour (.+)$/, "Пересчёт $1"],
  [/^· (.+)$/, (value, label) => {
    const translated = stockroomRussianPhrases.get(label);
    return translated ? `· ${translated}` : value;
  }],
  [/^Articles présents dans (.+) selon le système$/, "Товары в $1 по данным системы"],
  [/^Entrepôt actif sélectionné : (.+)$/, "Выбран склад: $1"],
  [/^Statut de (.+) mis à jour\.$/, "Статус $1 обновлён."],
  [/^Statut d'inventaire mis à jour pour (.+) : (.+)\.$/, (_, lp, status) => `Статус ${lp} обновлён: ${stockroomText(status.replace(/["“”]/g, ""))}.`],
  [/^Commande (.+) expédiée\.$/, "Заказ $1 отгружен."],
  [/^Vague (.+) créée\.$/, "Волна $1 создана."],
  [/^Comptage validé\. Écart (.+)\.$/, "Пересчёт подтверждён. Расхождение: $1."],
  [/^Inventaire validé pour (.+) sur (.+)\.$/, "Пересчёт $1 в $2 подтверждён."],
  [/^Nouvel article (.+) ajouté par inventaire dans (.+)\.$/, "Товар $1 добавлен по пересчёту в $2."],
  [/^Plaque d'immatriculation (.+) passée au statut "(.+)"\.$/, (_, lp, status) => `Статус ${lp}: ${stockroomText(status)}.`],
  [/^Ordre de la directive (.+) modifié\.$/, "Приоритет директивы $1 изменён."],
  [/^(Pick|Put) confirmé pour (.+) en (.+)\.$/, (_, step, lp, code) => `${step === "Pick" ? "Отбор" : "Размещение"} ${lp} подтверждено. Ячейка: ${code}.`],
  [/^Le comptage ne peut pas retirer les (\d+) unités déjà réservées\.$/, "Нельзя уменьшить остаток ниже $1 зарезервированных единиц."],
  [/^Impossible de bloquer (.+) : du stock est réservé pour une commande\.$/, "Нельзя заблокировать $1: часть запаса зарезервирована под заказ."],
  [/^Plaque (.+) introuvable\.$/, "LP $1 не найдена."],
  [/^Capacité insuffisante pour (.+) \((\d+) unités requises\)\.$/, "В $1 недостаточно места. Требуется $2 ед."],
  [/^Le travail (.+) est déjà en cours\.$/, "Задание $1 уже выполняется."],
  [/^Travail (.+) indisponible\.$/, "Задание $1 недоступно."],
  [/^Ligne de travail #(.+) indisponible\.$/, "Строка задания №$1 недоступна."],
  [/^Stock physique insuffisant pour (.+) en (.+)\.$/, "Недостаточно физического остатка LP $1 в $2."],
  [/^Stock physique insuffisant en (.+) pour (.+)\.$/, "Недостаточно физического остатка в $1 для $2."],
  [/^Stock insuffisant sur le quai (.+) pour (.+)\.$/, "На доке $1 недостаточно товара $2."],
  [/^Stock manquant sur le quai pour (.+) \((.+)\)\.$/, "На доке не найдено нужное количество LP $1 ($2)."],
  [/^Ajustement impossible : dépasse la capacité de (.+) de (.+) unités\.$/, "Корректировка превышает ёмкость $1 на $2 ед."],
  [/^Emplacement de rangement "(.+)" invalide\.$/, "Некорректная ячейка размещения: $1."],
  [/^Capacité dépassée pour (.+) : espace libre restant (.+), requis (.+)\.$/, "Недостаточно места в $1. Свободно: $2, требуется: $3."],
  [/^Vague (.+) introuvable\.$/, "Волна $1 не найдена."],
  [/^La vague (.+) est déjà exécutée\.$/, "Волна $1 уже обработана."],
  [/^Emplacement de destination (.+) invalide\.$/, "Некорректная ячейка назначения: $1."],
  [/^Réception de (\d+)x (.+) \(Plaque LP: (.+)\) sur (.+) \(PO: (.+)\)\.$/, "Принято $1 ед. $2, LP $3, док $4, заказ $5."],
  [/^Traitement de la vague (.+) en cours \(.+\)\.\.\.$/, "Обрабатывается волна $1. Создаются задания."],
  [/^Vague (.+) exécutée avec succès \((\d+) travaux de prélèvement créés\)\.$/, "Волна $1 обработана. Заданий на отбор: $2."],
  [/^Préparation lancée pour commande (.+) \(Tâches de prélèvement créées\)\.$/, "Заказ $1 передан на комплектацию. Созданы задания на отбор."],
  [/^Initialisation du stock de démonstration D365 WMS \((.+)\)\.$/, "Загружены демонстрационные остатки D365 WMS ($1)."],
  [/^Travail (.+) entièrement clôturé \(Closed\)\.$/, "Задание $1 полностью закрыто."],
  [/^Travail (.+) créé pour réapprovisionner (.+) \((.+)\)\.$/, "Создано задание $1: пополнение $2 товаром $3."],
  [/^(Prélèvement \(Pick\)|Dépose \(Put\)) validé : (\d+)x (.+) \((.+)\) de (.+) vers (.+) \((.+)\)\.$/, (_, step, amount, sku, lp, from, to, work) => `${stockroomText(step)} подтверждён: ${amount} ед. ${sku}, LP ${lp}, ${from} → ${to} (${work}).`],
  [/^Commande client (.+) prête pour expédition \(statut: picked\)\.$/, "Заказ $1 готов к отгрузке."],
  [/^Commande (.+) expédiée avec succès vers le client (.+) \(Bon de livraison généré\)\.$/, "Заказ $1 отгружен клиенту $2."],
  [/^Commande (.+) expédiée avec succès vers le client (.+)\.$/, "Заказ $1 отгружен клиенту $2."],
  [/^Rangement terminé : (\d+)x (.+) \(LP: (.+)\) rangés dans (.+) \(Tâche: (.+)\)\.$/, "Размещено $1 ед. $2 (LP $3) в $4. Задание $5."],
  [/^Préparation lancée pour SO (.+) AVEC RUPTURE sur (.+)\.$/, "Запущена комплектация $1. Нехватка по позициям: $2."],
  [/^Nouvelle vague créée : (.+) \(Modèle: (.+)\)\.$/, "Создана волна $1 по шаблону $2."],
  [/^Prélèvement terminé pour la commande (.+) \(Prête pour expédition\)\.$/, "Отбор по заказу $1 завершён. Можно отгружать."],
  [/^Prélèvement confirmé : (\d+)x (.+) \(LP: (.+)\) depuis (.+) vers (.+)\.$/, "Отобрано $1 ед. $2 (LP $3) из $4 на $5."],
  [/^Ajustement d'inventaire sur (.+) : (.+) corrigé de (.+) à (.+) \(Écart: (.+)\)\.$/, "Инвентаризация $1: остаток $2 изменён с $3 до $4 (расхождение $5)."],
  [/^Directive (\d+), ligne (\d+) : Prélèvement zone STORAGE selon règle FEFO$/, "Директива $1, строка $2: отбор из зоны STORAGE по FEFO"],
  [/^Directive (\d+), ligne (\d+) : Rangement en zone (.+)$/, "Директива $1, строка $2: размещение в зоне $3"],
  [/^Directive (\d+)$/, "Директива $1"],
  [/^No (\d+)$/, "№ $1"]
];
