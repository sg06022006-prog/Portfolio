type GameText = { description: string; overview: string[] };

export const gameTranslations: Record<string, Record<'ru' | 'fi', GameText>> = {
  'cold-echo': {
    ru: {
      description: "Двухмерное приключение о заснеженной базе, исследовании, добыче ресурсов и ремонте оборудования.",
      overview: [
        "Cold Echo начинается на улице возле заснеженной базы. Игрок добывает кристаллы, знакомится с торговцем и ищет способ вернуться внутрь. Первый уровень я построил вокруг добычи ресурсов, обмена, диалогов и коротких катсцен.",
        "Второй уровень переносит игрока на базу. Я спроектировал комнаты с разным назначением, нарисовал новые спрайты и тайлы, сделал задания по устранению поломок. Для помещений я настроил границы камеры, а характер каждой зоны подчеркнул деталями окружения и диалогами.",
        "Я настроил сохранение инвентаря, позиции игрока, катсцен, диалогов и добытой руды между сценами. Также работал над мини-играми ремонта и финальной последовательностью. Версия к Хэллоуину вышла в октябре 2025 года, а полный релиз состоялся в апреле 2026 года.",
      ],
    },
    fi: {
      description: "2D-seikkailu lumisella tutkimusasemalla, jossa tutkitaan ympäristöä, kerätään resursseja ja korjataan laitteita.",
      overview: [
        "Cold Echo alkaa lumisen tukikohdan ulkopuolelta. Pelaaja kerää kristalleja, tapaa kauppiaan ja etsii reitin takaisin tukikohtaan. Rakensin ensimmäisen kentän resurssien keräämisen, kaupankäynnin, keskustelujen ja lyhyiden välianimaatioiden ympärille.",
        "Toinen kenttä sijoittuu tukikohdan sisälle. Suunnittelin eri tarkoituksiin käytettäviä huoneita, piirsin uusia spritejä ja ruutuja sekä toteutin korjaustehtäviä. Rajasin kameran liikkeen huoneittain ja käytin ympäristön yksityiskohtia ja keskusteluja antamaan tiloille oman luonteensa.",
        "Toteutin tallennuksen esineille, pelaajan sijainnille, välianimaatioille, keskusteluille ja louhitulle malmille. Työskentelin myös korjausminipelien ja pelin loppujakson parissa. Halloween-versio julkaistiin lokakuussa 2025 ja koko peli huhtikuussa 2026.",
      ],
    },
  },
  'exocore': {
    ru: {
      description: "Двухмерный шутер на выживание с волнами врагов, сбором опыта, улучшениями и боссами.",
      overview: [
        "Я начал ExoCore с передвижения, прицеливания мышью, стрельбы и простого появления врагов. Затем добавил здоровье, предметы с опытом и улучшения, чтобы игрок мог подготовиться к следующей волне.",
        "Я переработал темп появления врагов, настроил пул для их повторного использования и собрал пустошь с машинами и разрушаемыми бочками. Добавил магнит для сбора предметов, анимации, мини-боссов и боссов, паузу и локальную статистику через PlayerPrefs. Версию 1.0.0 выпустил в августе 2025 года.",
      ],
    },
    fi: {
      description: "2D-selviytymisräiskintä, jossa on vihollisaaltoja, kerättävää kokemusta, parannuksia ja pomotaisteluita.",
      overview: [
        "Aloitin ExoCoren liikkumisesta, hiirellä tähtäämisestä, ampumisesta ja vihollisten ilmestymisestä. Lisäsin elinvoiman, kerättävän kokemuksen ja parannukset, jotta pelaaja voi valmistautua seuraavaan aaltoon.",
        "Säädin vihollisten ilmestymistahtia, otin käyttöön vihollisobjektien uudelleenkäytön ja rakensin joutomaan ajoneuvoineen ja hajoavine tynnyreineen. Lisäsin keräysmagneetin, animaatiot, väli- ja loppupomot, taukovalikon sekä PlayerPrefsillä tallennetut tilastot. Versio 1.0.0 julkaistiin elokuussa 2025.",
      ],
    },
  },
  'thelight': {
    ru: {
      description: "Короткая двухмерная игра про исследование тёмной карты с фонариком, кострами и фрагментами воспоминаний.",
      overview: [
        "TheLight начиналась с идеи для 3D, затем я перенёс её в 2D. Сначала сделал движение персонажа, фонарик и туман. Потом добавил костры, которые освещают небольшой участок и помогают ориентироваться в темноте.",
        "Я расширил карту и добавил звуковое сопровождение, реплики из воспоминаний, артефакты памяти и концовку. Игра вышла в августе 2025 года.",
      ],
    },
    fi: {
      description: "Lyhyt 2D-tutkimuspeli, jossa taskulamppu ja nuotiot auttavat löytämään reitin ja menneisyyden jälkiä.",
      overview: [
        "Suunnittelin TheLightin aluksi 3D-peliksi ja siirryin sitten 2D:hen. Toteutin ensin hahmon liikkumisen, taskulampun ja sumun, sitten nuotiot, jotka valaisevat pienen alueen ja auttavat suunnistamaan.",
        "Laajensin karttaa ja lisäsin äänet, muistoihin liittyviä repliikkejä, kerättäviä muistoesineitä ja lopun. Peli julkaistiin elokuussa 2025.",
      ],
    },
  },
  'clicker': {
    ru: {
      description: "Моя первая законченная игра с магазином, автоматическими кликами и локальным сохранением в JSON.",
      overview: [
        "Игрок зарабатывает очки кликами и тратит их в магазине. Улучшения дают больше очков за нажатие, критические клики умножают награду на пять, а боты кликают автоматически.",
        "Для сохранения прогресса я записывал данные в локальный JSON-файл средствами C#. В августе 2025 года я объединил управление, магазин, улучшения и сохранение в одной сборке.",
      ],
    },
    fi: {
      description: "Ensimmäinen valmis pelini, jossa on kauppa, automaattiset klikkaukset ja paikallinen JSON-tallennus.",
      overview: [
        "Pelaaja ansaitsee pisteitä klikkaamalla ja käyttää ne kaupassa. Parannukset kasvattavat klikkauskohtaista pistemäärää, kriittiset klikkaukset viisinkertaistavat palkinnon ja botit klikkaavat automaattisesti.",
        "Tallensin edistymisen paikalliseen JSON-tiedostoon C#:lla. Yhdistin ohjauksen, kaupan, parannukset ja tallennuksen valmiiseen peliversioon elokuussa 2025.",
      ],
    },
  },
  'threads-of-time': {
    ru: {
      description: "Прототип двухмерного платформера с перемоткой движения персонажа на пять секунд.",
      overview: [
        "Я проверял, как перемотка меняет прохождение платформенных головоломок. На первом уровне нужно собрать артефакты на двух платформах и с помощью перемотки добраться до выхода. Индикатор показывает оставшееся время перемотки.",
        "Я сделал прототипы трёх уровней, переходы между ними, контрольные точки, опасные зоны, возрождение и движение камеры между секциями. На третьем уровне испытывал препятствия, которые продолжают двигаться во время перемотки. На этапе прототипа я завершил работу над проектом.",
      ],
    },
    fi: {
      description: "2D-tasohyppelyprototyyppi, jossa pelaajan liikettä voi kelata takaisin enintään viisi sekuntia.",
      overview: [
        "Testasin, miten takaisinkelaus muuttaa tasohyppelypulmia. Ensimmäisessä kentässä pelaaja kerää esineitä kahdelta tasolta ja käyttää kelausta päästäkseen ulos. Mittari näyttää jäljellä olevan kelausajan.",
        "Tein kolme prototyyppikenttää, kenttäsiirtymät, tarkistuspisteet, vaarat, uudelleensyntymisen ja kameran liikkeen osioiden välillä. Kolmannessa kentässä testasin esteitä, jotka liikkuvat pelaajan kelatessa aikaa. Lopetin kehityksen prototyyppivaiheeseen.",
      ],
    },
  },
  'new-years-game': {
    ru: {
      description: "Концепция новогоднего кликера про украшение ёлок и развитие команды эльфов.",
      overview: [
        "Игрок начинает с пустой ёлки. По клику на ней появляются игрушки, а разные эльфы делают разные украшения. Готовую ёлку можно продать и потратить выручку на улучшение эльфов для следующего цикла.",
        "В основе идеи простой цикл: украсить ёлку, продать её и улучшить помощников.",
      ],
    },
    fi: {
      description: "Juhlava klikkauspelikonsepti kuusien koristelusta ja tonttutiimin kehittämisestä.",
      overview: [
        "Pelaaja aloittaa tyhjästä kuusesta. Klikkaukset lisäävät koristeita, ja eri tontut valmistavat erilaisia koristeita. Valmiin kuusen myynnistä saadut tulot voi käyttää tonttujen parantamiseen.",
        "Idean ytimessä on yksinkertainen kierto: koristele kuusi, myy se ja kehitä apulaisiasi.",
      ],
    },
  },
};
